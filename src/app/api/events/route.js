import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const EVENTS_PATH = path.join(process.cwd(), 'public', 'data', 'eventsNews.json');

function readEvents() {
  try { return fs.existsSync(EVENTS_PATH) ? JSON.parse(fs.readFileSync(EVENTS_PATH, 'utf8')) : { items: [] }; } catch { return { items: [] }; }
}

export async function GET() {
  return NextResponse.json({ success: true, data: readEvents().items || [] }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [PERMISSIONS.COURSES_EDIT, PERMISSIONS.FILES_FRONTEND_MANAGE]);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const items = (Array.isArray(body.items) ? body.items : [])
      .slice(0, 100)
      .map((ev, i) => ({
        id: String(ev?.id || `evt-${Date.now()}-${i}`).slice(0, 60),
        title: String(ev?.title || '').trim().slice(0, 140),
        date: String(ev?.date || '').trim().slice(0, 30),
        time: String(ev?.time || '').trim().slice(0, 50),
        venue: String(ev?.venue || '').trim().slice(0, 140),
        category: String(ev?.category || 'Workshop').trim().slice(0, 40),
        seats: Math.max(0, Math.min(1000, Math.round(Number(ev?.seats) || 0))),
        description: String(ev?.description || '').trim().slice(0, 400),
        imageUrl: String(ev?.imageUrl || '/images/hero_banner2.png').trim().slice(0, 240),
        status: ['Upcoming', 'Completed', 'Draft'].includes(ev?.status) ? ev.status : 'Upcoming',
      }))
      .filter((ev) => ev.title);

    const store = { items, updatedAt: new Date().toISOString() };
    if (fs.existsSync(EVENTS_PATH)) createBackup('public/data/eventsNews.json');
    fs.writeFileSync(EVENTS_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'events', entity_id: 'eventsNews', summary: `Updated Events & Workshops (${items.length} events)` });
    return NextResponse.json({ success: true, message: `Saved ${items.length} event(s) live!`, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
