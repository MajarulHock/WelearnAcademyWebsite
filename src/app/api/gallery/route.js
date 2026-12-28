import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const GALLERY_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'galleryEvents.json');

function sanitizeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if ((val.startsWith('/') && !val.startsWith('//')) || /^https?:\/\//i.test(val)) {
    return val;
  }
  return '';
}

function readGallery() {
  if (!fs.existsSync(GALLERY_JSON_PATH)) {
    return {
      heading: 'Event & Campus Photo Gallery',
      subtitle: 'Moments from our awards, workshops, dedicated 1:1 labs, placements, and student celebrations.',
      categories: ['Events', 'Campus Labs', 'Awards', 'Workshops', 'Placements', 'Student Life'],
      items: [],
      updatedAt: '',
    };
  }
  try {
    return JSON.parse(fs.readFileSync(GALLERY_JSON_PATH, 'utf8'));
  } catch {
    return { heading: 'Event Gallery', subtitle: '', categories: ['Events'], items: [], updatedAt: '' };
  }
}

export async function GET() {
  try {
    const data = readGallery();
    return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const existing = readGallery();

    const categories = Array.from(
      new Set(
        (Array.isArray(body.categories) ? body.categories : existing.categories || [])
          .map((c) => String(c || '').trim().slice(0, 40))
          .filter(Boolean)
      )
    );

    const items = (Array.isArray(body.items) ? body.items : existing.items || [])
      .slice(0, 300)
      .map((item, idx) => ({
        id: String(item?.id || `gal-${Date.now()}-${idx}`).slice(0, 60),
        title: String(item?.title || 'Event Photo').trim().slice(0, 120),
        caption: String(item?.caption || '').trim().slice(0, 300),
        category: String(item?.category || categories[0] || 'Events').trim().slice(0, 40),
        imageUrl: sanitizeUrl(item?.imageUrl),
        eventDate: String(item?.eventDate || '').trim().slice(0, 30),
        orientation: ['portrait', 'landscape', 'square'].includes(item?.orientation) ? item.orientation : 'landscape',
        sizeBytes: Math.max(0, Number(item?.sizeBytes) || 0),
        width: Math.max(0, Number(item?.width) || 0),
        height: Math.max(0, Number(item?.height) || 0),
        enabled: item?.enabled !== false,
      }))
      .filter((item) => item.imageUrl);

    const updated = {
      heading: String(body.heading ?? existing.heading ?? 'Event & Campus Photo Gallery').trim().slice(0, 120),
      subtitle: String(body.subtitle ?? existing.subtitle ?? '').trim().slice(0, 300),
      categories: categories.length ? categories : ['Events'],
      items,
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(GALLERY_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(GALLERY_JSON_PATH)) createBackup('public/data/galleryEvents.json');
    fs.writeFileSync(GALLERY_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'gallery',
      entity_id: 'galleryEvents',
      summary: `Updated Event Gallery (${items.length} photos)`,
    });

    return NextResponse.json({
      success: true,
      message: `Event Gallery saved live (${items.filter((i) => i.enabled).length} visible photos)!`,
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
