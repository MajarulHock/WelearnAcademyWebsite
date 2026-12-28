import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { getAuthUser } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function POST(req) {
  const user = await getAuthUser(req);
  if (user) {
    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'LOGOUT',
      entity_type: 'auth',
      entity_id: user.id,
      summary: `${user.name} signed out`,
    });
  }

  const response = NextResponse.json({
    success: true,
    message: 'Logged out successfully',
  });

  response.cookies.delete('admin_token');
  return response;
}
