import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const LIVE_ACTIVITY_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'liveActivity.json');
const ALLOWED_PAGES = new Set(['all', 'home', 'courses', 'course', 'contact']);

const DEFAULT_CONFIG = {
  enabled: true,
  initialDelaySeconds: 3,
  intervalSeconds: 14,
  durationSeconds: 5,
  accentColor: '#f95738',
  highlightColor: '#fbbf24',
  pages: ['all'],
  items: [],
  updatedAt: '',
};

function sanitizeColor(raw, fallback) {
  const val = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;
}

function sanitizeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (
    (val.startsWith('/') && !val.startsWith('//')) ||
    val.startsWith('#') ||
    /^https?:\/\//i.test(val)
  ) {
    return val;
  }
  return '';
}

function sanitizePages(rawPages) {
  if (!Array.isArray(rawPages)) return ['all'];
  const cleaned = rawPages
    .map((p) => String(p || '').trim().toLowerCase())
    .filter((p) => ALLOWED_PAGES.has(p));
  if (cleaned.length === 0 || cleaned.includes('all')) return ['all'];
  return Array.from(new Set(cleaned));
}

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function readConfig() {
  if (!fs.existsSync(LIVE_ACTIVITY_JSON_PATH)) return { ...DEFAULT_CONFIG };
  try {
    const parsed = JSON.parse(fs.readFileSync(LIVE_ACTIVITY_JSON_PATH, 'utf8'));
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export async function GET() {
  try {
    const data = readConfig();
    return NextResponse.json(
      { success: true, data },
      { headers: { 'Cache-Control': 'no-store' } }
    );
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

    const rawItems = Array.isArray(body.items) ? body.items : existing.items;
    const items = rawItems
      .slice(0, 50)
      .map((item, idx) => ({
        id: String(item?.id || `act-${Date.now()}-${idx}`).slice(0, 60),
        enabled: item?.enabled !== false,
        icon: String(item?.icon || '⚡').trim().slice(0, 8),
        title: String(item?.title || '').trim().slice(0, 80),
        action: String(item?.action || '').trim().slice(0, 60),
        course: String(item?.course || '').trim().slice(0, 120),
        linkUrl: sanitizeUrl(item?.linkUrl),
      }))
      .filter((item) => item.title || item.course);

    const updated = {
      enabled: Boolean(body.enabled ?? existing.enabled),
      initialDelaySeconds: clamp(body.initialDelaySeconds ?? existing.initialDelaySeconds, 0, 60, 3),
      intervalSeconds: clamp(body.intervalSeconds ?? existing.intervalSeconds, 3, 180, 14),
      durationSeconds: clamp(body.durationSeconds ?? existing.durationSeconds, 2, 30, 5),
      accentColor: sanitizeColor(body.accentColor, existing.accentColor || '#f95738'),
      highlightColor: sanitizeColor(body.highlightColor, existing.highlightColor || '#fbbf24'),
      pages: sanitizePages(body.pages ?? existing.pages),
      items,
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(LIVE_ACTIVITY_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(LIVE_ACTIVITY_JSON_PATH)) createBackup('public/data/liveActivity.json');
    fs.writeFileSync(LIVE_ACTIVITY_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'live_activity',
      entity_id: 'liveActivity',
      summary: `${updated.enabled ? 'Enabled' : 'Disabled'} live activity cards (${items.length} items, every ${updated.intervalSeconds}s)`,
    });

    return NextResponse.json({
      success: true,
      message: updated.enabled
        ? `Live Activity Cards saved & LIVE (${items.filter((i) => i.enabled).length} active cards)!`
        : 'Live Activity Cards saved (currently turned OFF).',
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
