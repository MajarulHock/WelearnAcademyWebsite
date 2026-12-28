import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const CONTACT_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'contactPage.json');

function extractIframeSrc(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (raw.toLowerCase().includes('<iframe')) {
    const match = raw.match(/src=["']([^"']+)["']/i);
    return match ? match[1] : '';
  }
  return raw;
}

function buildEmbedUrl(data) {
  const custom = extractIframeSrc(data.mapEmbedUrl);
  if (custom && /^https:\/\//i.test(custom)) return custom;
  const q = encodeURIComponent(data.mapAddress || data.address || 'Amtala, West Bengal');
  const z = Math.min(20, Math.max(8, Number(data.mapZoom) || 16));
  return `https://maps.google.com/maps?q=${q}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`;
}

export async function GET() {
  try {
    if (!fs.existsSync(CONTACT_JSON_PATH)) {
      return NextResponse.json({ success: false, error: 'contactPage.json not found' }, { status: 404 });
    }
    const data = JSON.parse(fs.readFileSync(CONTACT_JSON_PATH, 'utf8'));
    return NextResponse.json({
      success: true,
      data: {
        ...data,
        computedMapEmbedUrl: buildEmbedUrl(data),
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const existing = fs.existsSync(CONTACT_JSON_PATH)
      ? JSON.parse(fs.readFileSync(CONTACT_JSON_PATH, 'utf8'))
      : {};

    const cleanedEmbed = extractIframeSrc(body.mapEmbedUrl ?? existing.mapEmbedUrl ?? '');
    const mapAddress = String(body.mapAddress ?? body.address ?? existing.mapAddress ?? '').trim();
    const openUrl =
      String(body.mapOpenUrl || '').trim() ||
      `https://maps.google.com/?q=${encodeURIComponent(mapAddress || 'WeLearn Academy')}`;

    const updated = {
      ...existing,
      campusName: String(body.campusName ?? existing.campusName ?? '').trim(),
      address: String(body.address ?? existing.address ?? '').trim(),
      cityRegion: String(body.cityRegion ?? existing.cityRegion ?? '').trim(),
      landmark: String(body.landmark ?? existing.landmark ?? '').trim(),
      branchCode: String(body.branchCode ?? existing.branchCode ?? '').trim(),
      phone: String(body.phone ?? existing.phone ?? '').trim(),
      whatsapp: String(body.whatsapp ?? existing.whatsapp ?? '').replace(/[^\d]/g, ''),
      whatsappDisplay: String(body.whatsappDisplay ?? existing.whatsappDisplay ?? '').trim(),
      email: String(body.email ?? existing.email ?? '').trim(),
      workingHours: String(body.workingHours ?? existing.workingHours ?? '').trim(),
      heroSubtitle: String(body.heroSubtitle ?? existing.heroSubtitle ?? '').trim(),
      directionsHeading: String(body.directionsHeading ?? existing.directionsHeading ?? '').trim(),
      directionsIntro: String(body.directionsIntro ?? existing.directionsIntro ?? '').trim(),
      direction1Title: String(body.direction1Title ?? existing.direction1Title ?? '').trim(),
      direction1Text: String(body.direction1Text ?? existing.direction1Text ?? '').trim(),
      direction2Title: String(body.direction2Title ?? existing.direction2Title ?? '').trim(),
      direction2Text: String(body.direction2Text ?? existing.direction2Text ?? '').trim(),
      mapAddress,
      mapEmbedUrl: cleanedEmbed,
      mapOpenUrl: openUrl,
      mapZoom: Math.min(20, Math.max(8, Number(body.mapZoom ?? existing.mapZoom ?? 16))),
      mapHeight: Math.min(620, Math.max(240, Number(body.mapHeight ?? existing.mapHeight ?? 380))),
      mapBadgeLabel: String(body.mapBadgeLabel ?? existing.mapBadgeLabel ?? '').trim(),
      mapStatusBadge: String(body.mapStatusBadge ?? existing.mapStatusBadge ?? '').trim(),
    };

    if (fs.existsSync(CONTACT_JSON_PATH)) createBackup('public/data/contactPage.json');
    fs.writeFileSync(CONTACT_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'contact_page',
      entity_id: 'contactPage',
      summary: `Updated contact info & Google Map ("${updated.mapAddress || updated.address}")`,
    });

    return NextResponse.json({
      success: true,
      message: 'Contact page & Google Map updated live!',
      data: {
        ...updated,
        computedMapEmbedUrl: buildEmbedUrl(updated),
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
