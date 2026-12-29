import { NextResponse } from 'next/server';
import { createConnection, getDatabaseName } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DATABASE_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    const result = await initDatabase({ force: true });

    await logAudit(db, {
      user,
      action: 'DB_INIT',
      entity_type: 'database',
      entity_id: getDatabaseName(),
      summary: 'Executed database schema verification & seed',
    });

    return NextResponse.json(
      { success: true, message: result.message },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || 'Database initialization failed.' },
      { status: 500 }
    );
  }
}
