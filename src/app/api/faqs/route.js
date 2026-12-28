import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const FAQ_PATH = path.join(process.cwd(), 'public', 'data', 'faqsData.json');

function readFaqs() {
  try { return fs.existsSync(FAQ_PATH) ? JSON.parse(fs.readFileSync(FAQ_PATH, 'utf8')) : { items: [] }; } catch { return { items: [] }; }
}

export async function GET() {
  return NextResponse.json({ success: true, data: readFaqs().items || [] }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;
  try {
    const body = await req.json();
    const items = (Array.isArray(body.items) ? body.items : [])
      .slice(0, 100)
      .map((f, i) => ({
        id: String(f?.id || `faq-${Date.now()}-${i}`).slice(0, 60),
        question: String(f?.question || '').trim().slice(0, 240),
        answer: String(f?.answer || '').trim().slice(0, 1000),
        category: String(f?.category || 'General').trim().slice(0, 40),
        enabled: f?.enabled !== false,
      }))
      .filter((f) => f.question && f.answer);

    const store = { items, updatedAt: new Date().toISOString() };
    if (fs.existsSync(FAQ_PATH)) createBackup('public/data/faqsData.json');
    fs.writeFileSync(FAQ_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');
    const db = await createConnection();
    await logAudit(db, { user, action: 'UPDATE', entity_type: 'faqs', entity_id: 'faqsData', summary: `Updated FAQs (${items.length} questions)` });
    return NextResponse.json({ success: true, message: `FAQs saved live (${items.filter((i) => i.enabled).length} visible)!`, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
