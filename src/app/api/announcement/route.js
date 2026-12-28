import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const ANNOUNCEMENT_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'announcement.json');

const ALLOWED_TYPES = new Set(['both', 'image', 'text']);
const ALLOWED_TRIGGERS = new Set(['on_enter', 'interval', 'both']);
const ALLOWED_UNITS = new Set(['seconds', 'minutes', 'hours']);
const ALLOWED_FREQUENCIES = new Set(['always', 'once_per_session', 'once_per_day']);
const ALLOWED_PAGES = new Set(['all', 'home', 'courses', 'course', 'contact']);

const DEFAULT_ANNOUNCEMENT = {
  enabled: false,
  type: 'both',
  badge: 'NEW ANNOUNCEMENT',
  title: 'Admissions Open for 2026 Batches!',
  message:
    'Book a free 1:1 career counselling session and explore our ISO & E-MAX certified Diploma, AI, and Bootcamp programs.',
  imageUrl: '/images/hero_banner2.png',
  imageAlt: 'WeLearn Academy Announcement',
  linkUrl: '/courses.html',
  linkLabel: 'Explore Programs',
  openInNewTab: false,
  triggerMode: 'on_enter',
  delaySeconds: 2,
  intervalValue: 5,
  intervalUnit: 'minutes',
  frequency: 'once_per_session',
  pages: ['all'],
  version: 1,
  updatedAt: '',
};

function sanitizeUrl(raw, allowEmpty = true) {
  const val = String(raw || '').trim();
  if (!val) return allowEmpty ? '' : '';
  // Allow relative paths (starting with / or #), http(s), mailto, tel
  if (
    (val.startsWith('/') && !val.startsWith('//')) ||
    val.startsWith('#') ||
    /^https?:\/\//i.test(val) ||
    /^mailto:/i.test(val) ||
    /^tel:/i.test(val)
  ) {
    return val;
  }
  return '';
}

function readAnnouncement() {
  if (!fs.existsSync(ANNOUNCEMENT_JSON_PATH)) {
    return { ...DEFAULT_ANNOUNCEMENT };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(ANNOUNCEMENT_JSON_PATH, 'utf8'));
    return { ...DEFAULT_ANNOUNCEMENT, ...parsed };
  } catch {
    return { ...DEFAULT_ANNOUNCEMENT };
  }
}

function sanitizePages(rawPages) {
  if (!Array.isArray(rawPages)) return ['all'];
  const cleaned = rawPages
    .map((p) => String(p || '').trim().toLowerCase())
    .filter((p) => ALLOWED_PAGES.has(p));
  if (cleaned.length === 0 || cleaned.includes('all')) return ['all'];
  return Array.from(new Set(cleaned));
}

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export async function GET() {
  try {
    const data = readAnnouncement();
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
    const existing = readAnnouncement();

    const type = ALLOWED_TYPES.has(body.type) ? body.type : existing.type;
    const triggerMode = ALLOWED_TRIGGERS.has(body.triggerMode)
      ? body.triggerMode
      : existing.triggerMode;
    const intervalUnit = ALLOWED_UNITS.has(body.intervalUnit)
      ? body.intervalUnit
      : existing.intervalUnit;
    const frequency = ALLOWED_FREQUENCIES.has(body.frequency)
      ? body.frequency
      : existing.frequency;

    const rawImage = body.imageUrl ?? existing.imageUrl ?? '';
    const imageUrl = sanitizeUrl(rawImage);
    if (String(rawImage).trim() && !imageUrl) {
      return NextResponse.json(
        { success: false, error: 'Image URL must start with /, https://, or http://.' },
        { status: 400 }
      );
    }

    const rawLink = body.linkUrl ?? existing.linkUrl ?? '';
    const linkUrl = sanitizeUrl(rawLink);
    if (String(rawLink).trim() && !linkUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'Link URL must start with /, #, https://, http://, mailto:, or tel:.',
        },
        { status: 400 }
      );
    }

    const minInterval = intervalUnit === 'seconds' ? 5 : 1;
    const maxInterval = intervalUnit === 'seconds' ? 3600 : intervalUnit === 'minutes' ? 1440 : 168;

    const updated = {
      enabled: Boolean(body.enabled ?? existing.enabled),
      type,
      badge: String(body.badge ?? existing.badge ?? '').trim().slice(0, 60),
      title: String(body.title ?? existing.title ?? '').trim().slice(0, 140),
      message: String(body.message ?? existing.message ?? '').trim().slice(0, 1000),
      imageUrl,
      imageAlt: String(body.imageAlt ?? existing.imageAlt ?? 'WeLearn Academy Announcement')
        .trim()
        .slice(0, 140),
      linkUrl,
      linkLabel: String(body.linkLabel ?? existing.linkLabel ?? 'Learn More').trim().slice(0, 50),
      openInNewTab: Boolean(body.openInNewTab ?? existing.openInNewTab),
      triggerMode,
      delaySeconds: clampNumber(body.delaySeconds ?? existing.delaySeconds, 0, 120, 2),
      intervalValue: clampNumber(
        body.intervalValue ?? existing.intervalValue,
        minInterval,
        maxInterval,
        5
      ),
      intervalUnit,
      frequency,
      pages: sanitizePages(body.pages ?? existing.pages),
      version: (Number(existing.version) || 1) + 1,
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(ANNOUNCEMENT_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(ANNOUNCEMENT_JSON_PATH)) createBackup('public/data/announcement.json');
    fs.writeFileSync(ANNOUNCEMENT_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'announcement',
      entity_id: 'global_announcement',
      summary: `${updated.enabled ? 'Enabled' : 'Disabled'} global announcement (${updated.type}, ${updated.triggerMode}): "${updated.title || updated.badge || 'Image popup'}"`,
    });

    return NextResponse.json({
      success: true,
      message: updated.enabled
        ? 'Global announcement published & LIVE on the website!'
        : 'Announcement saved (currently turned OFF).',
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
