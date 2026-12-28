import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const SOCIAL_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'socialFeed.json');
const ALLOWED_PLATFORMS = new Set(['facebook', 'instagram', 'youtube', 'linkedin', 'twitter', 'other']);

function sanitizeUrl(raw, allowEmpty = true) {
  const val = String(raw || '').trim();
  if (!val) return allowEmpty ? '' : '';
  if (
    (val.startsWith('/') && !val.startsWith('//')) ||
    /^https?:\/\//i.test(val)
  ) {
    return val;
  }
  return '';
}

function readConfig() {
  if (!fs.existsSync(SOCIAL_JSON_PATH)) {
    return {
      enabled: true,
      heading: 'Social Media & Community Feed',
      subtitle: 'Latest posts, reels, videos, and student milestones directly from our official channels.',
      items: [],
      updatedAt: '',
    };
  }
  try {
    return JSON.parse(fs.readFileSync(SOCIAL_JSON_PATH, 'utf8'));
  } catch {
    return { enabled: true, heading: 'Social Media Feed', subtitle: '', items: [], updatedAt: '' };
  }
}

export async function GET() {
  try {
    const data = readConfig();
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
    const existing = readConfig();

    const items = (Array.isArray(body.items) ? body.items : existing.items || [])
      .slice(0, 100)
      .map((item, idx) => ({
        id: String(item?.id || `soc-${Date.now()}-${idx}`).slice(0, 60),
        platform: ALLOWED_PLATFORMS.has(item?.platform) ? item.platform : 'other',
        title: String(item?.title || '').trim().slice(0, 160),
        description: String(item?.description || '').trim().slice(0, 500),
        url: sanitizeUrl(item?.url),
        imageUrl: sanitizeUrl(item?.imageUrl),
        embedUrl: sanitizeUrl(item?.embedUrl),
        author: String(item?.author || '').trim().slice(0, 80),
        postedAt: String(item?.postedAt || '').trim().slice(0, 30),
        enabled: item?.enabled !== false,
      }))
      .filter((item) => item.url || item.title);

    const updated = {
      enabled: Boolean(body.enabled ?? existing.enabled ?? true),
      heading: String(body.heading ?? existing.heading ?? 'Social Media & Community Feed').trim().slice(0, 120),
      subtitle: String(body.subtitle ?? existing.subtitle ?? '').trim().slice(0, 300),
      items,
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(SOCIAL_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(SOCIAL_JSON_PATH)) createBackup('public/data/socialFeed.json');
    fs.writeFileSync(SOCIAL_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'social_feed',
      entity_id: 'socialFeed',
      summary: `Updated Social Media Feed (${items.length} links across platforms)`,
    });

    return NextResponse.json({
      success: true,
      message: `Social Media Feed saved live (${items.filter((i) => i.enabled).length} visible posts)!`,
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
