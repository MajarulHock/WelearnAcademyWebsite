import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { getAuthUser, requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { checkRateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.STUDENTS_VIEW);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    await initDatabase();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR course_enrolled LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY id DESC';

    const [rows] = await db.query(query, params);
    return NextResponse.json({ success: true, data: rows }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUBLIC POST: accepts both admin form and public admission/demo/contact forms
export async function POST(req) {
  const rl = checkRateLimit(req, 'students_post', { limit: 20, windowMs: 10 * 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many submissions. Please wait ${rl.retryAfterSec} seconds and try again.` },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }
  try {
    const body = await req.json();
    const user = await getAuthUser(req);

    const name = (body.name || body.fullName || body.full_name || '').trim();
    const email = (body.email || '').trim();
    const phone = (body.phone || body.whatsapp || '').trim();
    const course_enrolled = (body.course_enrolled || body.courseTitle || body.programInterest || body.course || 'Career Counseling').trim();
    const progress_percentage = body.progress_percentage ? parseInt(body.progress_percentage, 10) : 0;
    const status = (body.status || 'Active').trim();
    const registration_date = body.registration_date || new Date().toISOString().split('T')[0];

    // If an authenticated admin user lacks students.create, enforce RBAC
    if (user && !hasPermission(user.role, PERMISSIONS.STUDENTS_CREATE)) {
      return NextResponse.json(
        {
          success: false,
          error: `Access denied. Your role (${user.roleMeta.label}) cannot create student records.`,
        },
        { status: 403 }
      );
    }

    if (!name || !email) {
      return NextResponse.json({ success: false, error: 'Student name and email are required fields.' }, { status: 400 });
    }

    const db = await createConnection();
    const [result] = await db.query(
      `INSERT INTO students (name, email, phone, course_enrolled, progress_percentage, status, registration_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        email,
        phone,
        course_enrolled,
        Number.isNaN(progress_percentage) ? 0 : progress_percentage,
        status,
        registration_date,
      ]
    );

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: 'student',
      entity_id: result.insertId,
      summary: user
        ? `Added student "${name}" (${status})`
        : `Public form submission: "${name}" (${status})`,
    });

    return NextResponse.json({
      success: true,
      message: 'Student created successfully',
      insertedId: result.insertId,
      registrationId: `WL-${100000 + result.insertId}`,
    }, { status: 201 });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, error: 'A student with this email is already registered.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [
    PERMISSIONS.STUDENTS_EDIT,
    PERMISSIONS.STUDENTS_EDIT_PROGRESS,
  ]);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, name, email, phone, course_enrolled, progress_percentage, status, registration_date } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Student ID is required for update.' }, { status: 400 });
    }

    const db = await createConnection();
    const canFullEdit = hasPermission(user.role, PERMISSIONS.STUDENTS_EDIT);
    const safeProgress = Math.min(100, Math.max(0, parseInt(progress_percentage, 10) || 0));

    let result;
    if (canFullEdit) {
      [result] = await db.query(
        `UPDATE students
         SET name = ?, email = ?, phone = ?, course_enrolled = ?, progress_percentage = ?, status = ?, registration_date = ?
         WHERE id = ?`,
        [name, email, phone, course_enrolled, safeProgress, status, registration_date, id]
      );
    } else {
      // Instructor / Mentor: update progress & status only
      [result] = await db.query(
        `UPDATE students SET progress_percentage = ?, status = ? WHERE id = ?`,
        [safeProgress, status || 'Active', id]
      );
    }

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'student',
      entity_id: id,
      summary: canFullEdit
        ? `Updated student "${name || '#' + id}" (${status}, ${safeProgress}%)`
        : `Updated progress for student #${id} → ${safeProgress}% (${status})`,
    });

    return NextResponse.json({
      success: true,
      message: canFullEdit ? 'Student details updated' : 'Student progress updated',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.STUDENTS_DELETE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Student ID is required for deletion.' }, { status: 400 });
    }

    const db = await createConnection();
    const [existing] = await db.query('SELECT name FROM students WHERE id = ?', [id]);
    const [result] = await db.query('DELETE FROM students WHERE id = ?', [id]);

    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'student',
      entity_id: id,
      summary: `Deleted student "${existing?.[0]?.name || '#' + id}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Student deleted successfully',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
