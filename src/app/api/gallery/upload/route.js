import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.heic', '.heif', '.bmp', '.tiff']);
const MAX_INPUT_BYTES = 25 * 1024 * 1024; // 25 MB raw upload accepted, compressed strictly under 1 MB
const TARGET_SOFT_BYTES = 500 * 1024; // 500 KB ideal
const TARGET_HARD_BYTES = 980 * 1024; // ~0.95 MB hard cap (guaranteed under 1 MB)

/**
 * Lossless-first smart compression preserving exact portrait / landscape / square aspect ratio.
 * Never crops. Targets <= 500 KB when possible, strictly <= 980 KB (~1 MB).
 */
async function optimizeEventImage(inputBuffer) {
  const base = sharp(inputBuffer, { failOn: 'none' }).rotate(); // auto-orient EXIF
  const meta = await base.metadata();
  const origW = meta.width || 0;
  const origH = meta.height || 0;

  let output = null;
  let mode = 'lossless-webp';
  let finalMeta = { width: origW, height: origH };

  // Pass 1: True lossless WebP (keeps exact pixels, ideal for graphics/clean event photos)
  const losslessBuf = await base.clone().webp({ lossless: true, effort: 5 }).toBuffer();
  if (losslessBuf.length <= TARGET_SOFT_BYTES) {
    output = losslessBuf;
    mode = 'lossless-webp';
  } else if (losslessBuf.length <= TARGET_HARD_BYTES) {
    output = losslessBuf;
    mode = 'lossless-webp';
  }

  // Pass 2: Near-lossless / visually lossless high-quality WebP (no resize)
  if (!output) {
    const qualities = [92, 86, 80, 74, 68];
    for (const q of qualities) {
      const candidate = await base.clone().webp({ quality: q, effort: 5, smartSubsample: true }).toBuffer();
      if (candidate.length <= TARGET_SOFT_BYTES || (q === 80 && candidate.length <= TARGET_HARD_BYTES)) {
        output = candidate;
        mode = `webp-q${q}`;
        break;
      }
      if (!output && candidate.length <= TARGET_HARD_BYTES) {
        output = candidate;
        mode = `webp-q${q}`;
      }
    }
  }

  // Pass 3: Gentle proportional downscale (preserves portrait/landscape ratio!) for huge DSLR/phone photos
  if (!output || output.length > TARGET_HARD_BYTES) {
    const maxDims = [2400, 1920, 1600, 1280, 1024];
    for (const dim of maxDims) {
      for (const q of [86, 80, 72]) {
        const candidate = await base
          .clone()
          .resize({ width: dim, height: dim, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: q, effort: 5, smartSubsample: true })
          .toBuffer();
        if (candidate.length <= TARGET_HARD_BYTES) {
          output = candidate;
          mode = `webp-${dim}px-q${q}`;
          if (candidate.length <= TARGET_SOFT_BYTES) break;
        }
      }
      if (output && output.length <= TARGET_HARD_BYTES) break;
    }
  }

  // Final safety fallback
  if (!output) {
    output = await base
      .clone()
      .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 65, effort: 5 })
      .toBuffer();
    mode = 'webp-960px-q65';
  }

  const outInfo = await sharp(output).metadata();
  finalMeta = { width: outInfo.width || origW, height: outInfo.height || origH };

  const orientation =
    finalMeta.width > finalMeta.height * 1.08
      ? 'landscape'
      : finalMeta.height > finalMeta.width * 1.08
        ? 'portrait'
        : 'square';

  return {
    buffer: output,
    mode,
    width: finalMeta.width,
    height: finalMeta.height,
    orientation,
  };
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.MEDIA_UPLOAD);
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const files = formData.getAll('files').length > 0 ? formData.getAll('files') : formData.getAll('file');

    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No image file provided.' }, { status: 400 });
    }

    const galleryDir = path.join(process.cwd(), 'uploads', 'gallery');
    if (!fs.existsSync(galleryDir)) {
      fs.mkdirSync(galleryDir, { recursive: true });
    }

    const uploaded = [];
    const errors = [];

    for (const file of files) {
      if (!file || typeof file === 'string') continue;

      if (file.size > MAX_INPUT_BYTES) {
        errors.push(`${file.name}: Exceeds 25 MB upload limit.`);
        continue;
      }

      const ext = path.extname(file.name || '').toLowerCase();
      if (!ALLOWED_EXTS.has(ext) && (!file.type || !file.type.startsWith('image/'))) {
        errors.push(`${file.name}: Unsupported image format.`);
        continue;
      }

      try {
        const inputBuffer = Buffer.from(await file.arrayBuffer());
        const optimized = await optimizeEventImage(inputBuffer);

        const baseName = path
          .basename(file.name || 'event', ext)
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 40) || 'event';
        const fileName = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${baseName}.webp`;
        const filePath = path.join(galleryDir, fileName);

        fs.writeFileSync(filePath, optimized.buffer);

        const savingsPercent =
          file.size > 0 ? Math.max(0, Math.round((1 - optimized.buffer.length / file.size) * 100)) : 0;

        uploaded.push({
          fileName,
          url: `/uploads/gallery/${fileName}`,
          title: path.basename(file.name || 'Event Photo', ext).replace(/[-_]+/g, ' ').trim(),
          originalSize: file.size,
          compressedSize: optimized.buffer.length,
          savingsPercent,
          mode: optimized.mode,
          width: optimized.width,
          height: optimized.height,
          orientation: optimized.orientation,
        });
      } catch (err) {
        errors.push(`${file.name}: ${err.message}`);
      }
    }

    if (uploaded.length === 0) {
      return NextResponse.json(
        { success: false, error: errors[0] || 'No images could be processed.' },
        { status: 400 }
      );
    }

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPLOAD',
      entity_type: 'gallery',
      entity_id: `${uploaded.length}_photos`,
      summary: `Uploaded & optimized ${uploaded.length} gallery photo(s) (WebP <= 1 MB)`,
    });

    return NextResponse.json({
      success: true,
      message: `Uploaded & optimized ${uploaded.length} photo(s)!`,
      data: uploaded,
      errors,
    });
  } catch (error) {
    console.error('Gallery upload error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Upload failed' }, { status: 500 });
  }
}
