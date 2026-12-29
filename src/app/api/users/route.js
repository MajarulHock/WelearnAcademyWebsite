import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS, ROLES, isValidRole, normalizeRole, getRoleMeta } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    await initDatabase();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const roleFilter = searchParams.get('role');

    let query = 'SELECT id, username, email, name, role, is_active, last_login, created_at FROM admin_users WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (username LIKE ? OR email LIKE ? OR name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (roleFilter && roleFilter !== 'All') {
      query += ' AND role = ?';
      params.push(roleFilter);
    }

    query += ' ORDER BY id ASC';
    const [rows] = await db.query(query, params);

    const data = rows.map((u) => {
      const role = normalizeRole(u.role);
      return {
        ...u,
        role,
        is_active: u.is_active !== 0,
        roleMeta: getRoleMeta(role),
      };
    });

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const username = (body.username || '').trim().toLowerCase();
    const email = (body.email || '').trim().toLowerCase();
    const name = (body.name || '').trim();
    const password = body.password || '';
    const role = normalizeRole(body.role || ROLES.VIEWER);
    const is_active = body.is_active === false || body.is_active === 0 ? 0 : 1;

    if (!username || !email || !name || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, username, email, and password are required.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    if (!isValidRole(role)) {
      return NextResponse.json({ success: false, error: 'Invalid role selected.' }, { status: 400 });
    }

    const db = await createConnection();
    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO admin_users (username, email, password, name, role, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [username, email, hashed, name, role, is_active]
    );

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: 'user',
      entity_id: result.insertId,
      summary: `Created user "${username}" with role ${getRoleMeta(role).label}`,
    });

    return NextResponse.json({
      success: true,
      message: `User "${username}" created successfully.`,
      insertedId: result.insertId,
    }, { status: 201 });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, error: 'A user with that username or email already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const id = parseInt(body.id, 10);
    if (!id) {
      return NextResponse.json({ success: false, error: 'User ID is required.' }, { status: 400 });
    }

    const db = await createConnection();
    const [existingRows] = await db.query('SELECT * FROM admin_users WHERE id = ? LIMIT 1', [id]);
    if (!existingRows.length) {
      return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
    }
    const existing = existingRows[0];
    const existingRole = normalizeRole(existing.role);

    const name = body.name !== undefined ? String(body.name).trim() : existing.name;
    const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : existing.email;
    const role = body.role !== undefined ? normalizeRole(body.role) : existingRole;
    const is_active = body.is_active === undefined ? (existing.is_active !== 0 ? 1 : 0) : (body.is_active ? 1 : 0);
    const newPassword = body.password ? String(body.password) : '';

    // Prevent locking yourself out
    if (id === user.id && is_active === 0) {
      return NextResponse.json({ success: false, error: 'You cannot deactivate your own account.' }, { status: 400 });
    }
    if (id === user.id && role !== ROLES.SUPER_ADMIN) {
      return NextResponse.json({ success: false, error: 'You cannot remove your own Super Admin role.' }, { status: 400 });
    }

    // Prevent removing the last active super admin
    if (existingRole === ROLES.SUPER_ADMIN && (role !== ROLES.SUPER_ADMIN || is_active === 0)) {
      const [[{ count }]] = await db.query(
        "SELECT COUNT(*) as count FROM admin_users WHERE role IN ('super_admin', 'Administrator') AND is_active = 1 AND id != ?",
        [id]
      );
      if (count === 0) {
        return NextResponse.json(
          { success: false, error: 'Cannot disable or demote the last active Super Admin.' },
          { status: 400 }
        );
      }
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json({ success: false, error: 'New password must be at least 6 characters.' }, { status: 400 });
      }
      const hashed = await bcrypt.hash(newPassword, 10);
      await db.query(
        'UPDATE admin_users SET name = ?, email = ?, role = ?, is_active = ?, password = ? WHERE id = ?',
        [name, email, role, is_active, hashed, id]
      );
    } else {
      await db.query(
        'UPDATE admin_users SET name = ?, email = ?, role = ?, is_active = ? WHERE id = ?',
        [name, email, role, is_active, id]
      );
    }

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'user',
      entity_id: id,
      summary: `Updated user "${existing.username}" → role: ${getRoleMeta(role).label}, active: ${is_active ? 'Yes' : 'No'}${newPassword ? ' (password reset)' : ''}`,
    });

    return NextResponse.json({
      success: true,
      message: `User "${existing.username}" updated successfully.`,
    }, { status: 200 });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ success: false, error: 'Email is already in use by another account.' }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = parseInt(searchParams.get('id'), 10);

    if (!id) {
      return NextResponse.json({ success: false, error: 'User ID is required.' }, { status: 400 });
    }
    if (id === user.id) {
      return NextResponse.json({ success: false, error: 'You cannot delete your own account.' }, { status: 400 });
    }

    const db = await createConnection();
    const [existingRows] = await db.query('SELECT id, username, role FROM admin_users WHERE id = ? LIMIT 1', [id]);
    if (!existingRows.length) {
      return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
    }
    const existing = existingRows[0];

    if (normalizeRole(existing.role) === ROLES.SUPER_ADMIN) {
      const [[{ count }]] = await db.query(
        "SELECT COUNT(*) as count FROM admin_users WHERE role IN ('super_admin', 'Administrator') AND is_active = 1 AND id != ?",
        [id]
      );
      if (count === 0) {
        return NextResponse.json(
          { success: false, error: 'Cannot delete the last active Super Admin.' },
          { status: 400 }
        );
      }
    }

    await db.query('DELETE FROM admin_users WHERE id = ?', [id]);

    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'user',
      entity_id: id,
      summary: `Deleted user "${existing.username}"`,
    });

    return NextResponse.json({
      success: true,
      message: `User "${existing.username}" deleted.`,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
