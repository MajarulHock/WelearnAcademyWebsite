import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { createConnection } from './dbConnect.js';
import { normalizeRole, hasPermission, getRoleMeta, getRolePermissions } from './rbac.js';

export function getJwtSecret() {
  return process.env.JWT_TOKEN_SECRET || process.env.JWT_SECRET || 'welearn_secret_key_2026_admin_auth';
}

export function signAuthToken(user) {
  const role = normalizeRole(user.role);
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      role,
      name: user.name,
    },
    getJwtSecret(),
    { expiresIn: '24h' }
  );
}

/**
 * Resolve the authenticated user from the `admin_token` cookie and verify
 * against the live `admin_users` table (ensuring disabled accounts or role
 * changes take effect immediately).
 */
export async function getAuthUser(req) {
  try {
    const token = req.cookies.get('admin_token')?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.id) return null;

    const db = await createConnection();
    const [rows] = await db.query(
      'SELECT id, username, email, name, role, is_active, last_login, created_at FROM admin_users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (!rows || rows.length === 0) return null;
    const row = rows[0];

    // Respect deactivated users
    if (row.is_active === 0 || row.is_active === false) {
      return null;
    }

    const role = normalizeRole(row.role);
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      name: row.name,
      role,
      roleMeta: getRoleMeta(role),
      permissions: getRolePermissions(role),
      is_active: row.is_active !== 0,
      last_login: row.last_login,
      created_at: row.created_at,
    };
  } catch (err) {
    return null;
  }
}

/**
 * Enforce authentication and optional RBAC permission(s) inside API route handlers.
 * Pass a single permission string or an array of permissions (any match grants access).
 */
export async function requireAuth(req, requiredPermission = null) {
  const user = await getAuthUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, authenticated: false, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      ),
    };
  }

  if (requiredPermission && !hasPermission(user.role, requiredPermission)) {
    return {
      user,
      errorResponse: NextResponse.json(
        {
          success: false,
          error: `Access denied. Your role (${user.roleMeta.label}) does not have permission for this action.`,
        },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}
