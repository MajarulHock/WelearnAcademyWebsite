import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { listMediaAssets, createBackup, isImageFile } from '@/lib/fileManager';

const ROOT_DIR = process.cwd();

function resolveMediaPath(relPath) {
  const normalized = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalized || normalized.includes('..') || path.isAbsolute(normalized)) {
    throw new Error('Invalid media path.');
  }
  const abs = path.resolve(/*turbopackIgnore: true*/ ROOT_DIR, normalized);
  const publicImages = path.join(ROOT_DIR, 'public', 'images');
  const uploadsDir = path.join(ROOT_DIR, 'uploads');

  const inImages = abs.startsWith(publicImages + path.sep);
  const inUploads = abs.startsWith(uploadsDir + path.sep);
  if (!inImages && !inUploads) {
    throw new Error('Media path must be inside public/images/ or uploads/.');
  }
  if (!isImageFile(normalized)) {
    throw new Error('Only image files are supported.');
  }
  return { abs, rel: normalized };
}

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const assets = listMediaAssets();
    return NextResponse.json({ success: true, data: assets });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const replacePath = formData.get('replacePath');
    const folder = formData.get('folder') === 'uploads' ? 'uploads' : 'public/images';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, error: 'Please select an image file.' }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: 'Maximum allowed image size is 10 MB.' }, { status: 400 });
    }
    const uploadExt = path.extname(file.name || '').toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.ico'].includes(uploadExt)) {
      return NextResponse.json({ success: false, error: 'Only PNG, JPG, WEBP, GIF, AVIF, and ICO images are allowed.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let targetAbs;
    let targetRel;
    let publicUrl;
    let actionLabel;

    if (replacePath) {
      // In-place overwrite (instant logo/banner replacement across the entire website!)
      const resolved = resolveMediaPath(replacePath);
      targetAbs = resolved.abs;
      targetRel = resolved.rel;
      if (fs.existsSync(/*turbopackIgnore: true*/ targetAbs)) createBackup(targetRel);
      fs.mkdirSync(path.dirname(targetAbs), { recursive: true });
      fs.writeFileSync(targetAbs, buffer);
      publicUrl = targetRel.startsWith('public/') ? `/${targetRel.slice('public/'.length)}` : `/${targetRel}`;
      actionLabel = `Replaced media asset "${targetRel}" (backup saved)`;
    } else {
      const sanitized = (file.name || 'image.png').replace(/[^a-zA-Z0-9._-]/g, '_');
      if (!isImageFile(sanitized)) {
        return NextResponse.json({ success: false, error: 'Unsupported image format.' }, { status: 400 });
      }
      const targetDir = path.join(/*turbopackIgnore: true*/ ROOT_DIR, folder);
      fs.mkdirSync(targetDir, { recursive: true });
      targetAbs = path.join(/*turbopackIgnore: true*/ targetDir, sanitized);
      if (fs.existsSync(/*turbopackIgnore: true*/ targetAbs)) {
        const ext = path.extname(sanitized);
        const base = path.basename(sanitized, ext);
        targetAbs = path.join(targetDir, `${base}_${Date.now()}${ext}`);
      }
      fs.writeFileSync(targetAbs, buffer);
      targetRel = path.relative(ROOT_DIR, targetAbs).replace(/\\/g, '/');
      publicUrl = targetRel.startsWith('public/') ? `/${targetRel.slice('public/'.length)}` : `/${targetRel}`;
      actionLabel = `Uploaded media asset "${targetRel}"`;
    }

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: replacePath ? 'UPDATE' : 'UPLOAD',
      entity_type: 'media',
      entity_id: targetRel,
      summary: actionLabel,
    });

    return NextResponse.json({
      success: true,
      message: replacePath ? `Replaced "${path.basename(targetRel)}" live!` : `Uploaded "${path.basename(targetRel)}".`,
      url: publicUrl,
      path: targetRel,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const { abs, rel } = resolveMediaPath(searchParams.get('path'));
    if (!fs.existsSync(/*turbopackIgnore: true*/ abs)) {
      return NextResponse.json({ success: false, error: 'Asset not found.' }, { status: 404 });
    }

    createBackup(rel);
    fs.unlinkSync(abs);

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'media',
      entity_id: rel,
      summary: `Deleted media asset "${rel}" (backup saved)`,
    });

    return NextResponse.json({ success: true, message: `Deleted "${path.basename(rel)}" (backup saved).` });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
