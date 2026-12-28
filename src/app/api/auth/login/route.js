import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createConnection, getDatabaseName } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { signAuthToken } from '@/lib/auth';
import { normalizeRole, getRoleMeta, getRolePermissions } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(req) {
  const rl = checkRateLimit(req, 'login', { limit: 15, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many login attempts. Please try again in ${rl.retryAfterSec} seconds.` },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const db = await createConnection();
    await initDatabase();

    const identifier = username.trim();
    const [users] = await db.query(
      'SELECT * FROM admin_users WHERE username = ? OR email = ? LIMIT 1',
      [identifier, identifier]
    );

    if (!users || users.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const user = users[0];

    if (user.is_active === 0 || user.is_active === false) {
      return NextResponse.json(
        { success: false, error: 'This account has been deactivated. Contact a Super Admin.' },
        { status: 403 }
      );
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const role = normalizeRole(user.role);
    const token = signAuthToken({ ...user, role });

    // Update last login timestamp
    await db.query('UPDATE admin_users SET last_login = NOW() WHERE id = ?', [user.id]);

    await logAudit(db, {
      user: { id: user.id, username: user.username, role },
      action: 'LOGIN',
      entity_type: 'auth',
      entity_id: user.id,
      summary: `${user.name} (${getRoleMeta(role).label}) signed in`,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role,
        roleMeta: getRoleMeta(role),
        permissions: getRolePermissions(role),
      },
    });

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    const code = error?.code || error?.errors?.[0]?.code || '';
    let friendly = error?.message || '';
    if (
      code === 'ECONNREFUSED' ||
      error?.name === 'AggregateError'
    ) {
      friendly = 'Cannot connect to MySQL database. Please start MySQL in XAMPP and try again.';
    } else if (code === 'ER_ACCESS_DENIED_ERROR') {
      friendly = 'Database access denied. Check DATABASE_URL (or MYSQL_USER and MYSQL_PASSWORD in .env).';
    } else if (code === 'ER_BAD_DB_ERROR') {
      friendly = `Database "${getDatabaseName()}" does not exist yet. Create/import it in MySQL first.`;
    } else if (!friendly) {
      friendly = 'Authentication error. Please check that MySQL is running and try again.';
    }
    return NextResponse.json(
      { success: false, error: friendly },
      { status: 500 }
    );
  }
}
