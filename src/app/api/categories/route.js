import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const CATEGORIES_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'courseCategories.json');

function readStore() {
  if (!fs.existsSync(CATEGORIES_JSON_PATH)) return { items: [], updatedAt: '' };
  try {
    const parsed = JSON.parse(fs.readFileSync(CATEGORIES_JSON_PATH, 'utf8'));
    return { items: Array.isArray(parsed.items) ? parsed.items : [], updatedAt: parsed.updatedAt || '' };
  } catch {
    return { items: [], updatedAt: '' };
  }
}

export async function GET() {
  try {
    const data = readStore();
    return NextResponse.json({ success: true, data: data.items }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [PERMISSIONS.COURSES_CREATE, PERMISSIONS.FILES_FRONTEND_MANAGE]);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const seen = new Set();

    const items = rawItems
      .slice(0, 60)
      .map((item, idx) => ({
        id: String(item?.id || `cat-${Date.now()}-${idx}`).slice(0, 60),
        name: String(item?.name || '').trim().slice(0, 60),
        icon: String(item?.icon || '📘').trim().slice(0, 8),
        description: String(item?.description || '').trim().slice(0, 140),
        enabled: item?.enabled !== false,
      }))
      .filter((item) => {
        if (!item.name) return false;
        const key = item.name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    if (items.length === 0) {
      return NextResponse.json({ success: false, error: 'At least one category is required.' }, { status: 400 });
    }

    const store = { items, updatedAt: new Date().toISOString() };
    const dir = path.dirname(CATEGORIES_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(CATEGORIES_JSON_PATH)) createBackup('public/data/courseCategories.json');
    fs.writeFileSync(CATEGORIES_JSON_PATH, JSON.stringify(store, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'categories',
      entity_id: 'courseCategories',
      summary: `Updated Course Categories (${items.length} categories)`,
    });

    return NextResponse.json({
      success: true,
      message: `Categories saved live! (${items.filter((i) => i.enabled).length} visible on Courses page)`,
      data: items,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
