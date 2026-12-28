import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.MEDIA_UPLOAD);
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { success: false, error: 'No image file provided in upload request' },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: 'File too large. Maximum allowed size is 10 MB.' },
        { status: 400 }
      );
    }

    const rawFileName = file.name || 'image.png';
    const ext = path.extname(rawFileName).toLowerCase();
    if (!ALLOWED_EXTS.has(ext) || !file.type || !file.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, error: 'Only PNG, JPG, WEBP, GIF, and AVIF images are allowed.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const sanitizedName = path.basename(rawFileName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileName = `img_${Date.now()}_${sanitizedName}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${fileName}`;

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPLOAD',
      entity_type: 'media',
      entity_id: fileName,
      summary: `Uploaded image "${fileName}" (${Math.round(file.size / 1024)} KB)`,
    });

    return NextResponse.json({
      success: true,
      message: 'Image uploaded successfully',
      url: publicUrl,
      fileName,
      size: file.size,
    });
  } catch (error) {
    console.error('Image Upload Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
