import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const SEO_PATH = path.join(process.cwd(), 'public', 'data', 'seoSettings.json');

function readSeo() {
  try {
    if (!fs.existsSync(SEO_PATH)) return {};
    return JSON.parse(fs.readFileSync(SEO_PATH, 'utf8'));
  } catch {
    return {};
  }
}

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: readSeo() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const ex = readSeo();
    const pageKeys = ['home', 'courses', 'contact', 'gallery', 'social', 'verify'];
    const pages = {};
    for (const k of pageKeys) {
      const src = body.pages?.[k] || ex.pages?.[k] || {};
      pages[k] = {
        title: String(src.title || '').trim().slice(0, 120),
        description: String(src.description || '').trim().slice(0, 320),
        keywords: String(src.keywords || '').trim().slice(0, 300),
        ogImage: String(src.ogImage || '/images/hero_banner2.png').trim().slice(0, 240),
      };
    }

    const updated = {
      siteUrl: String(body.siteUrl ?? ex.siteUrl ?? 'https://welearnacademy.in').trim().replace(/\/+$/, ''),
      siteName: String(body.siteName ?? ex.siteName ?? 'WeLearn Academy').trim().slice(0, 80),
      defaultOgImage: String(body.defaultOgImage ?? ex.defaultOgImage ?? '/images/hero_banner2.png').trim().slice(0, 240),
      googleAnalyticsId: String(body.googleAnalyticsId ?? ex.googleAnalyticsId ?? '').trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40),
      metaPixelId: String(body.metaPixelId ?? ex.metaPixelId ?? '').trim().replace(/[^0-9]/g, '').slice(0, 30),
      googleVerification: String(body.googleVerification ?? ex.googleVerification ?? '').trim().slice(0, 120),
      allowIndexing: Boolean(body.allowIndexing ?? ex.allowIndexing ?? true),
      pages,
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(SEO_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(SEO_PATH)) createBackup('public/data/seoSettings.json');
    fs.writeFileSync(SEO_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'seo', entity_id: 'seoSettings', summary: `Updated SEO & Meta Settings (${updated.siteUrl})` });

    return NextResponse.json({ success: true, message: 'SEO & Sitemap settings saved live!', data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
