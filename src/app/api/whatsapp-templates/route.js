import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const WA_PATH = path.join(process.cwd(), 'public', 'data', 'whatsappTemplates.json');

function readWa() {
  try { return fs.existsSync(WA_PATH) ? JSON.parse(fs.readFileSync(WA_PATH, 'utf8')) : {}; } catch { return {}; }
}

export async function GET() {
  return NextResponse.json({ success: true, data: readWa() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const ex = readWa();
    const updated = {
      whatsappNumber: String(body.whatsappNumber ?? ex.whatsappNumber ?? '918100492454').replace(/[^\d]/g, '').slice(0, 16),
      floatingMessage: String(body.floatingMessage ?? ex.floatingMessage ?? '').trim().slice(0, 300),
      courseInquiryTemplate: String(body.courseInquiryTemplate ?? ex.courseInquiryTemplate ?? '').trim().slice(0, 300),
      contactPageMessage: String(body.contactPageMessage ?? ex.contactPageMessage ?? '').trim().slice(0, 300),
      headerMessage: String(body.headerMessage ?? ex.headerMessage ?? '').trim().slice(0, 300),
      footerMessage: String(body.footerMessage ?? ex.footerMessage ?? '').trim().slice(0, 300),
      updatedAt: new Date().toISOString(),
    };
    if (fs.existsSync(WA_PATH)) createBackup('public/data/whatsappTemplates.json');
    fs.writeFileSync(WA_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');
    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'whatsapp', entity_id: 'whatsappTemplates', summary: 'Updated WhatsApp Quick Message Templates' });
    return NextResponse.json({ success: true, message: 'WhatsApp templates updated live!', data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
