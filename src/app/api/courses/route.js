import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

// PUBLIC GET: used by the public website catalog
export async function GET(req) {
  try {
    const db = await createConnection();
    await initDatabase();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    let query = 'SELECT * FROM courses WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR topics LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY id DESC';

    const [rows] = await db.query(query, params);
    return NextResponse.json({ success: true, data: rows }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.COURSES_CREATE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { title, category, duration, mode, price, badge, badge_color, salary_range, rating, enrolled_count, description, topics, status, image_url } = body;

    if (!title || !category) {
      return NextResponse.json({ success: false, error: 'Title and category are required fields.' }, { status: 400 });
    }

    const db = await createConnection();
    const [result] = await db.query(
      `INSERT INTO courses (title, category, duration, mode, price, badge, badge_color, salary_range, rating, enrolled_count, description, topics, status, image_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        category,
        duration || '6 Weeks',
        mode || 'Online Live',
        price !== undefined && price !== '' ? parseFloat(price) : 499.0,
        badge || 'JOB READY',
        badge_color || 'orange',
        salary_range || '₹4 - 10 LPA',
        rating ? parseFloat(rating) : 4.5,
        enrolled_count ? parseInt(enrolled_count, 10) : 0,
        description || '',
        topics || '',
        status || 'Published',
        image_url || '/images/hero_banner2.png',
      ]
    );

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: 'course',
      entity_id: result.insertId,
      summary: `Created course "${title}" (${category})`,
    });

    return NextResponse.json({
      success: true,
      message: 'Course created successfully',
      insertedId: result.insertId,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [
    PERMISSIONS.COURSES_EDIT,
    PERMISSIONS.COURSES_EDIT_CONTENT,
  ]);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, title, category, duration, mode, price, badge, badge_color, salary_range, rating, enrolled_count, description, topics, status, image_url } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Course ID is required for update.' }, { status: 400 });
    }

    const db = await createConnection();
    const canFullEdit = hasPermission(user.role, PERMISSIONS.COURSES_EDIT);

    let result;
    if (canFullEdit) {
      [result] = await db.query(
        `UPDATE courses 
         SET title = ?, category = ?, duration = ?, mode = ?, price = ?, badge = ?, badge_color = ?, salary_range = ?, rating = ?, enrolled_count = ?, description = ?, topics = ?, status = ?, image_url = ?
         WHERE id = ?`,
        [
          title,
          category,
          duration,
          mode,
          price !== undefined && price !== '' ? parseFloat(price) : 499.0,
          badge || 'JOB READY',
          badge_color || 'orange',
          salary_range || '₹4 - 10 LPA',
          rating ? parseFloat(rating) : 4.5,
          enrolled_count ? parseInt(enrolled_count, 10) : 0,
          description,
          topics,
          status,
          image_url || '/images/hero_banner2.png',
          id,
        ]
      );
    } else {
      // Content Editor: allowed to edit description, topics, title, and image only
      [result] = await db.query(
        `UPDATE courses SET title = ?, description = ?, topics = ?, image_url = ? WHERE id = ?`,
        [title, description, topics, image_url || '/images/hero_banner2.png', id]
      );
    }

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'course',
      entity_id: id,
      summary: canFullEdit
        ? `Updated course "${title}"`
        : `Updated content/image for course "${title}"`,
    });

    return NextResponse.json({
      success: true,
      message: canFullEdit ? 'Course updated successfully' : 'Course content & image updated',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.COURSES_DELETE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Course ID is required for deletion.' }, { status: 400 });
    }

    const db = await createConnection();
    const [existing] = await db.query('SELECT title FROM courses WHERE id = ?', [id]);
    const [result] = await db.query('DELETE FROM courses WHERE id = ?', [id]);

    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'course',
      entity_id: id,
      summary: `Deleted course "${existing?.[0]?.title || '#' + id}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Course deleted successfully',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
