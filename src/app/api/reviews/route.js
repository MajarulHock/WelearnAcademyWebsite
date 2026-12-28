import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { getAuthUser, requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';
import { checkRateLimit } from '@/lib/rateLimit';

const REVIEWS_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'testimonialsReviews.json');
const ALLOWED_STATUS = new Set(['pending', 'approved', 'rejected']);
const AVATAR_BGS = ['bg-blue-900', 'bg-orange-600', 'bg-green-600', 'bg-indigo-700', 'bg-rose-600', 'bg-amber-600'];

function getInitials(name) {
  const parts = String(name || 'S').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function readStore() {
  if (!fs.existsSync(REVIEWS_JSON_PATH)) return { items: [], updatedAt: '' };
  try {
    const parsed = JSON.parse(fs.readFileSync(REVIEWS_JSON_PATH, 'utf8'));
    return { items: Array.isArray(parsed.items) ? parsed.items : [], updatedAt: parsed.updatedAt || '' };
  } catch {
    return { items: [], updatedAt: '' };
  }
}

function writeStore(store) {
  const dir = path.dirname(REVIEWS_JSON_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(REVIEWS_JSON_PATH)) createBackup('public/data/testimonialsReviews.json');
  fs.writeFileSync(REVIEWS_JSON_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const wantsAll = searchParams.get('all') === '1';
    const store = readStore();

    if (wantsAll) {
      const user = await getAuthUser(req);
      if (user && hasPermission(user.role, PERMISSIONS.FILES_FRONTEND_MANAGE)) {
        return NextResponse.json({ success: true, data: store.items }, { headers: { 'Cache-Control': 'no-store' } });
      }
    }

    // Public response: approved reviews only, never expose reviewer emails
    const approved = store.items
      .filter((item) => item.status === 'approved')
      .map(({ email, ...publicItem }) => publicItem);

    return NextResponse.json({ success: true, data: approved }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUBLIC POST: anyone can submit a review (always saved as "pending" for admin approval)
export async function POST(req) {
  const rl = checkRateLimit(req, 'reviews_post', { limit: 10, windowMs: 10 * 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many review submissions. Please wait ${rl.retryAfterSec} seconds.` },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }
  try {
    const body = await req.json();
    const name = String(body.name || '').trim().slice(0, 80);
    const role = String(body.role || '').trim().slice(0, 80) || 'WeLearn Student';
    const tag = String(body.tag || '').trim().slice(0, 50) || 'Verified Student Review';
    const email = String(body.email || '').trim().slice(0, 120);
    const quote = String(body.quote || '').trim().slice(0, 800);
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!name || quote.length < 10) {
      return NextResponse.json(
        { success: false, error: 'Please provide your name and a review of at least 10 characters.' },
        { status: 400 }
      );
    }

    const store = readStore();
    const newItem = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      initials: getInitials(name),
      avatarBg: AVATAR_BGS[store.items.length % AVATAR_BGS.length],
      role,
      email,
      rating,
      tag,
      quote,
      status: 'pending', // ALWAYS requires admin/super_admin approval
      createdAt: new Date().toISOString(),
    };

    store.items.unshift(newItem);
    store.updatedAt = new Date().toISOString();
    writeStore(store);

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you for your review! It has been submitted and will appear publicly after admin approval.',
        id: newItem.id,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PROTECTED PUT: Admin / Super Admin moderates, edits, approves, rejects, or deletes reviews
export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const sanitized = rawItems
      .slice(0, 200)
      .map((item, idx) => {
        const name = String(item?.name || 'Student').trim().slice(0, 80);
        return {
          id: String(item?.id || `rev-${Date.now()}-${idx}`).slice(0, 60),
          name,
          initials: getInitials(name),
          avatarBg: AVATAR_BGS.includes(item?.avatarBg) ? item.avatarBg : AVATAR_BGS[idx % AVATAR_BGS.length],
          role: String(item?.role || 'WeLearn Student').trim().slice(0, 80),
          email: String(item?.email || '').trim().slice(0, 120),
          rating: Math.min(5, Math.max(1, Math.round(Number(item?.rating) || 5))),
          tag: String(item?.tag || '').trim().slice(0, 50),
          quote: String(item?.quote || '').trim().slice(0, 800),
          status: ALLOWED_STATUS.has(item?.status) ? item.status : 'pending',
          createdAt: String(item?.createdAt || new Date().toISOString()).slice(0, 40),
        };
      })
      .filter((item) => item.name && item.quote);

    const store = { items: sanitized, updatedAt: new Date().toISOString() };
    writeStore(store);

    const db = await createConnection();
    const approvedCount = sanitized.filter((i) => i.status === 'approved').length;
    const pendingCount = sanitized.filter((i) => i.status === 'pending').length;
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'reviews',
      entity_id: 'testimonialsReviews',
      summary: `Updated Reviews & Testimonials (${approvedCount} approved, ${pendingCount} pending)`,
    });

    return NextResponse.json({
      success: true,
      message: `Reviews updated! (${approvedCount} live on website, ${pendingCount} pending approval)`,
      data: sanitized,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
