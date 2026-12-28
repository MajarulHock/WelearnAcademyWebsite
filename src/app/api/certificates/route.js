import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { getAuthUser, requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';
import { checkRateLimit } from '@/lib/rateLimit';

const CERT_PATH = path.join(process.cwd(), 'public', 'data', 'certificates.json');

function readCerts() {
  try { return fs.existsSync(CERT_PATH) ? JSON.parse(fs.readFileSync(CERT_PATH, 'utf8')) : { items: [] }; } catch { return { items: [] }; }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get('code') || '').trim().toUpperCase();
    const wantsAll = searchParams.get('all') === '1';
    const store = readCerts();

    if (wantsAll) {
      const user = await getAuthUser(req);
      if (!user || !hasPermission(user.role, [PERMISSIONS.COURSES_EDIT, PERMISSIONS.FILES_FRONTEND_MANAGE])) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.json({ success: true, data: store.items || [] }, { headers: { 'Cache-Control': 'no-store' } });
    }

    const rl = checkRateLimit(req, 'cert_verify', { limit: 30, windowMs: 60_000 });
    if (!rl.allowed) {
      return NextResponse.json({ success: false, error: 'Too many verification checks. Please wait a moment.' }, { status: 429 });
    }

    if (!code) {
      return NextResponse.json({ success: false, error: 'Certificate number is required.' }, { status: 400 });
    }

    const found = (store.items || []).find((c) => String(c.certificateCode || '').toUpperCase() === code);
    if (!found) {
      return NextResponse.json({ success: true, found: false, message: 'No certificate found with that ID.' });
    }

    return NextResponse.json({ success: true, found: true, data: found });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [PERMISSIONS.COURSES_EDIT, PERMISSIONS.FILES_FRONTEND_MANAGE]);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const items = (Array.isArray(body.items) ? body.items : [])
      .slice(0, 5000)
      .map((c, i) => ({
        id: String(c?.id || `cert-${Date.now()}-${i}`).slice(0, 60),
        certificateCode: String(c?.certificateCode || '').trim().toUpperCase().slice(0, 50),
        studentName: String(c?.studentName || '').trim().slice(0, 100),
        courseTitle: String(c?.courseTitle || '').trim().slice(0, 160),
        issueDate: String(c?.issueDate || '').trim().slice(0, 30),
        grade: String(c?.grade || 'A (Pass)').trim().slice(0, 40),
        branchCode: String(c?.branchCode || 'EMAX/EK91131').trim().slice(0, 40),
        status: c?.status === 'revoked' ? 'revoked' : 'valid',
      }))
      .filter((c) => c.certificateCode && c.studentName);

    const store = { items, updatedAt: new Date().toISOString() };
    if (fs.existsSync(CERT_PATH)) createBackup('public/data/certificates.json');
    fs.writeFileSync(CERT_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'certificates', entity_id: 'certificates', summary: `Updated certificate registry (${items.length} records)` });
    return NextResponse.json({ success: true, message: `Saved ${items.length} certificate record(s)!`, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
