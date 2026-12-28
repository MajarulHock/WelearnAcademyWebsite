import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const HERO_PATH = path.join(process.cwd(), 'public', 'data', 'heroSlides.json');

function readHero() {
  try { return fs.existsSync(HERO_PATH) ? JSON.parse(fs.readFileSync(HERO_PATH, 'utf8')) : { slides: [] }; } catch { return { slides: [] }; }
}

export async function GET() {
  return NextResponse.json({ success: true, data: readHero().slides || [] }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const slides = (Array.isArray(body.slides) ? body.slides : [])
      .slice(0, 12)
      .map((s, i) => ({
        id: String(s?.id || `hero-${Date.now()}-${i}`).slice(0, 60),
        badge: String(s?.badge || '').trim().slice(0, 80),
        headline: String(s?.headline || '').trim().slice(0, 140),
        subtitle: String(s?.subtitle || '').trim().slice(0, 320),
        imageUrl: String(s?.imageUrl || '/images/hero_banner2.png').trim().slice(0, 240),
        ctaLabel: String(s?.ctaLabel || 'Explore Programs').trim().slice(0, 50),
        ctaUrl: String(s?.ctaUrl || '/courses.html').trim().slice(0, 200),
        secondaryLabel: String(s?.secondaryLabel || 'Book Free Demo').trim().slice(0, 50),
        enabled: s?.enabled !== false,
      }))
      .filter((s) => s.headline || s.imageUrl);

    const store = { slides, updatedAt: new Date().toISOString() };
    if (fs.existsSync(HERO_PATH)) createBackup('public/data/heroSlides.json');
    fs.writeFileSync(HERO_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'hero', entity_id: 'heroSlides', summary: `Updated Hero Slides (${slides.length} slides)` });
    return NextResponse.json({ success: true, message: `Hero slides saved (${slides.filter((s) => s.enabled).length} active)!`, data: slides });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
