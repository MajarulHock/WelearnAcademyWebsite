import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { createConnection, getDatabaseName } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const ALLOWED_TABLES = new Set([
  'about_info',
  'admin_audit_logs',
  'admin_users',
  'bootcamps',
  'courses',
  'students',
]);

function quoteIdent(name) {
  return `\`${String(name).replace(/`/g, '``')}\``;
}

async function getValidTables(db) {
  const [rows] = await db.query('SHOW TABLES');
  const live = rows
    .map((r) => Object.values(r)[0])
    .filter((name) => ALLOWED_TABLES.has(name));
  return live;
}

async function getTableMeta(db, table) {
  const validTables = await getValidTables(db);
  if (!validTables.includes(table)) {
    return null;
  }

  const [colRows] = await db.query(`SHOW COLUMNS FROM ${quoteIdent(table)}`);
  const columns = colRows.map((c) => ({
    field: c.Field,
    type: String(c.Type || '').toLowerCase(),
    nullable: c.Null === 'YES',
    key: c.Key || '',
    defaultValue: c.Default,
    extra: String(c.Extra || '').toLowerCase(),
  }));

  const primaryCol =
    columns.find((c) => c.key === 'PRI') ||
    columns.find((c) => c.field === 'id') ||
    columns[0];

  return {
    columns,
    colMap: new Map(columns.map((c) => [c.field, c])),
    primaryKey: primaryCol?.field || 'id',
  };
}

function normalizeValue(raw, col) {
  if (raw === undefined || raw === null || raw === '') {
    return col.nullable ? null : undefined;
  }

  if (col.type.includes('tinyint(1)')) {
    if (raw === true || raw === 'true' || raw === 1 || raw === '1') return 1;
    if (raw === false || raw === 'false' || raw === 0 || raw === '0') return 0;
  }

  if (col.type.includes('int')) {
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? (col.nullable ? null : undefined) : n;
  }

  if (col.type.includes('decimal') || col.type.includes('float') || col.type.includes('double')) {
    const n = parseFloat(raw);
    return Number.isNaN(n) ? (col.nullable ? null : undefined) : n;
  }

  return String(raw);
}

// GET /api/db/query -> list tables with row counts
// GET /api/db/query?table=X&limit=100&search=Q -> browse/search table rows
export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.DATABASE_QUERY);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    const { searchParams } = new URL(req.url);
    const table = searchParams.get('table');

    if (!table) {
      const validTables = await getValidTables(db);
      const tables = [];
      for (const name of validTables) {
        const [[{ cnt }]] = await db.query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent(name)}`);
        tables.push({ name, rows: Number(cnt) || 0 });
      }
      return NextResponse.json(
        { success: true, database: getDatabaseName(), tables },
        { status: 200 }
      );
    }

    const meta = await getTableMeta(db, table);
    if (!meta) {
      return NextResponse.json(
        { success: false, error: `Table "${table}" is not available.` },
        { status: 400 }
      );
    }

    const limitParam = parseInt(searchParams.get('limit') || '100', 10);
    const limit = Number.isNaN(limitParam) ? 100 : Math.min(Math.max(limitParam, 1), 500);
    const search = (searchParams.get('search') || '').trim();

    let whereSql = '';
    const params = [];
    if (search) {
      const searchableCols = meta.columns.filter((c) => !(table === 'admin_users' && c.field === 'password'));
      if (searchableCols.length > 0) {
        const likeTerm = `%${search}%`;
        whereSql =
          ' WHERE ' +
          searchableCols
            .map((c) => `CAST(${quoteIdent(c.field)} AS CHAR) LIKE ?`)
            .join(' OR ');
        searchableCols.forEach(() => params.push(likeTerm));
      }
    }

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM ${quoteIdent(table)}${whereSql}`,
      params
    );

    const [rows] = await db.query(
      `SELECT * FROM ${quoteIdent(table)}${whereSql} ORDER BY ${quoteIdent(meta.primaryKey)} DESC LIMIT ?`,
      [...params, limit]
    );

    // Never leak bcrypt password hashes to the client UI
    const safeRows =
      table === 'admin_users'
        ? rows.map((r) => ({ ...r, password: '' }))
        : rows;

    return NextResponse.json(
      {
        success: true,
        table,
        primaryKey: meta.primaryKey,
        columns: meta.columns,
        rows: safeRows,
        total: Number(total) || 0,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/db/query -> insert record into allowed table
export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DATABASE_QUERY);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const table = String(body?.table || '').trim();
    const values = body?.values && typeof body.values === 'object' ? body.values : {};

    const db = await createConnection();
    const meta = await getTableMeta(db, table);
    if (!meta) {
      return NextResponse.json(
        { success: false, error: `Table "${table}" is not available.` },
        { status: 400 }
      );
    }

    const fields = [];
    const placeholders = [];
    const params = [];

    for (const [key, rawVal] of Object.entries(values)) {
      const col = meta.colMap.get(key);
      if (!col) continue;
      if (col.field === meta.primaryKey || col.extra.includes('auto_increment')) continue;
      if (col.field === 'created_at' || col.field === 'updated_at') continue;

      if (table === 'admin_users' && col.field === 'password') {
        const plain = String(rawVal || '');
        if (plain.length < 6) {
          return NextResponse.json(
            { success: false, error: 'Password must be at least 6 characters.' },
            { status: 400 }
          );
        }
        const hashed = await bcrypt.hash(plain, 10);
        fields.push(quoteIdent(col.field));
        placeholders.push('?');
        params.push(hashed);
        continue;
      }

      const normalized = normalizeValue(rawVal, col);
      if (normalized === undefined) continue;
      fields.push(quoteIdent(col.field));
      placeholders.push('?');
      params.push(normalized);
    }

    if (table === 'admin_users' && !fields.includes('`password`')) {
      return NextResponse.json(
        { success: false, error: 'Password is required when creating an admin user.' },
        { status: 400 }
      );
    }

    if (fields.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields provided to insert.' },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `INSERT INTO ${quoteIdent(table)} (${fields.join(', ')}) VALUES (${placeholders.join(', ')})`,
      params
    );

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: 'database',
      entity_id: `${table}:${result.insertId}`,
      summary: `Added row #${result.insertId} into table "${table}"`,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Added record #${result.insertId} into "${table}".`,
        insertedId: result.insertId,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, error: 'A record with that unique value already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT /api/db/query -> update record in allowed table
export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DATABASE_QUERY);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const table = String(body?.table || '').trim();
    const id = body?.id;
    const values = body?.values && typeof body.values === 'object' ? body.values : {};

    if (id === undefined || id === null || id === '') {
      return NextResponse.json(
        { success: false, error: 'Record ID is required for update.' },
        { status: 400 }
      );
    }

    const db = await createConnection();
    const meta = await getTableMeta(db, table);
    if (!meta) {
      return NextResponse.json(
        { success: false, error: `Table "${table}" is not available.` },
        { status: 400 }
      );
    }

    const assignments = [];
    const params = [];

    for (const [key, rawVal] of Object.entries(values)) {
      const col = meta.colMap.get(key);
      if (!col) continue;
      if (col.field === meta.primaryKey || col.extra.includes('auto_increment')) continue;
      if (col.field === 'created_at' || col.field === 'updated_at') continue;

      if (table === 'admin_users' && col.field === 'password') {
        const plain = String(rawVal || '');
        if (!plain) continue; // blank password leaves existing hash untouched
        if (plain.length < 6) {
          return NextResponse.json(
            { success: false, error: 'New password must be at least 6 characters.' },
            { status: 400 }
          );
        }
        const hashed = await bcrypt.hash(plain, 10);
        assignments.push(`${quoteIdent(col.field)} = ?`);
        params.push(hashed);
        continue;
      }

      if (
        table === 'admin_users' &&
        String(id) === String(user.id) &&
        col.field === 'is_active' &&
        (rawVal === 0 || rawVal === '0' || rawVal === false || rawVal === 'false')
      ) {
        return NextResponse.json(
          { success: false, error: 'You cannot deactivate your own account.' },
          { status: 400 }
        );
      }

      const normalized = normalizeValue(rawVal, col);
      if (normalized === undefined) continue;
      assignments.push(`${quoteIdent(col.field)} = ?`);
      params.push(normalized);
    }

    if (assignments.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields provided to update.' },
        { status: 400 }
      );
    }

    params.push(id);
    const [result] = await db.query(
      `UPDATE ${quoteIdent(table)} SET ${assignments.join(', ')} WHERE ${quoteIdent(meta.primaryKey)} = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: `Record #${id} not found in "${table}".` },
        { status: 404 }
      );
    }

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'database',
      entity_id: `${table}:${id}`,
      summary: `Updated record #${id} in table "${table}"`,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Updated record #${id} in "${table}".`,
        affectedRows: result.affectedRows,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, error: 'A record with that unique value already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE /api/db/query?table=X&id=ID -> delete record from allowed table
export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DATABASE_QUERY);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const table = String(searchParams.get('table') || '').trim();
    const id = searchParams.get('id');

    if (!table || id === null || id === '') {
      return NextResponse.json(
        { success: false, error: 'Table and record ID are required for deletion.' },
        { status: 400 }
      );
    }

    const db = await createConnection();
    const meta = await getTableMeta(db, table);
    if (!meta) {
      return NextResponse.json(
        { success: false, error: `Table "${table}" is not available.` },
        { status: 400 }
      );
    }

    if (table === 'admin_users' && String(id) === String(user.id)) {
      return NextResponse.json(
        { success: false, error: 'You cannot delete your own account.' },
        { status: 400 }
      );
    }

    const [result] = await db.query(
      `DELETE FROM ${quoteIdent(table)} WHERE ${quoteIdent(meta.primaryKey)} = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, error: `Record #${id} not found in "${table}".` },
        { status: 404 }
      );
    }

    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'database',
      entity_id: `${table}:${id}`,
      summary: `Deleted record #${id} from table "${table}"`,
    });

    return NextResponse.json(
      {
        success: true,
        message: `Deleted record #${id} from "${table}".`,
        affectedRows: result.affectedRows,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
