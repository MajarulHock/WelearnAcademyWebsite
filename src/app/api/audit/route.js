import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DASHBOARD_VIEW);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    await initDatabase();

    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    const entity = searchParams.get('entity');
    const search = searchParams.get('search');
    const limit = Math.min(200, Math.max(10, parseInt(searchParams.get('limit') || '100', 10)));

    const canViewAll = hasPermission(user.role, PERMISSIONS.AUDIT_VIEW_ALL);

    let query = 'SELECT * FROM admin_audit_logs WHERE 1=1';
    const params = [];

    if (!canViewAll) {
      query += ' AND user_id = ?';
      params.push(user.id);
    }

    if (action && action !== 'All') {
      query += ' AND action = ?';
      params.push(action);
    }

    if (entity && entity !== 'All') {
      query += ' AND entity_type = ?';
      params.push(entity);
    }

    if (search) {
      query += ' AND (summary LIKE ? OR username LIKE ? OR entity_id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY id DESC LIMIT ?';
    params.push(limit);

    const [rows] = await db.query(query, params);
    return NextResponse.json({
      success: true,
      scope: canViewAll ? 'all' : 'own',
      data: rows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
