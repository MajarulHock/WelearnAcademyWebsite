import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

// PUBLIC GET: used by the public website
export async function GET() {
  try {
    const db = await createConnection();
    await initDatabase();

    const [rows] = await db.query("SELECT * FROM about_info WHERE section_key = 'main' LIMIT 1");
    if (rows.length === 0) {
      return NextResponse.json({ success: true, data: null }, { status: 200 });
    }
    return NextResponse.json({ success: true, data: rows[0] }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.ABOUT_EDIT);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { title, subtitle, content, mission, vision, stats_json, banner_url } = body;

    const db = await createConnection();
    const [result] = await db.query(
      `UPDATE about_info 
       SET title = ?, subtitle = ?, content = ?, mission = ?, vision = ?, stats_json = ?, banner_url = ?
       WHERE section_key = 'main'`,
      [
        title || '',
        subtitle || '',
        content || '',
        mission || '',
        vision || '',
        stats_json || '[]',
        banner_url || '/images/award_hero.png',
      ]
    );

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'about',
      entity_id: 'main',
      summary: `Updated About page ("${title || 'main'}")`,
    });

    return NextResponse.json({
      success: true,
      message: 'About information updated successfully',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
