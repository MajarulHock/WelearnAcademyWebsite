import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  try {
    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password and new password are required.' },
        { status: 400 }
      );
    }
    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const db = await createConnection();
    const [rows] = await db.query('SELECT id, password FROM admin_users WHERE id = ? LIMIT 1', [user.id]);
    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
    }

    const match = await bcrypt.compare(String(currentPassword), rows[0].password);
    if (!match) {
      return NextResponse.json({ success: false, error: 'Current password is incorrect.' }, { status: 401 });
    }

    const hashed = await bcrypt.hash(String(newPassword), 10);
    await db.query('UPDATE admin_users SET password = ? WHERE id = ?', [hashed, user.id]);

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'auth',
      entity_id: user.id,
      summary: `${user.name} changed their own password`,
    });

    return NextResponse.json({ success: true, message: 'Password updated successfully!' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
