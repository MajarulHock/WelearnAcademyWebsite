import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

// PUBLIC GET: used by the public website
export async function GET() {
  try {
    const db = await createConnection();
    await initDatabase();

    const [rows] = await db.query('SELECT * FROM bootcamps ORDER BY id DESC');
    return NextResponse.json({ success: true, data: rows }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.BOOTCAMPS_CREATE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { title, duration, seats, price, description, status, image_url } = body;

    if (!title) {
      return NextResponse.json({ success: false, error: 'Bootcamp title is required.' }, { status: 400 });
    }

    const db = await createConnection();
    const [result] = await db.query(
      `INSERT INTO bootcamps (title, duration, seats, price, description, status, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        duration || '12 Weeks',
        seats ? parseInt(seats, 10) : 25,
        price ? parseFloat(price) : 0,
        description || '',
        status || 'Active',
        image_url || '/images/banner_2_ecommerce_analytics.png',
      ]
    );

    await logAudit(db, {
      user,
      action: 'CREATE',
      entity_type: 'bootcamp',
      entity_id: result.insertId,
      summary: `Created bootcamp "${title}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Bootcamp created successfully',
      insertedId: result.insertId,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, [
    PERMISSIONS.BOOTCAMPS_EDIT,
    PERMISSIONS.BOOTCAMPS_EDIT_CONTENT,
  ]);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { id, title, duration, seats, price, description, status, image_url } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Bootcamp ID is required for update.' }, { status: 400 });
    }

    const db = await createConnection();
    const canFullEdit = hasPermission(user.role, PERMISSIONS.BOOTCAMPS_EDIT);

    let result;
    if (canFullEdit) {
      [result] = await db.query(
        `UPDATE bootcamps
         SET title = ?, duration = ?, seats = ?, price = ?, description = ?, status = ?, image_url = ?
         WHERE id = ?`,
        [
          title,
          duration,
          seats ? parseInt(seats, 10) : 25,
          price ? parseFloat(price) : 0,
          description,
          status,
          image_url || '/images/banner_2_ecommerce_analytics.png',
          id,
        ]
      );
    } else {
      // Content Editor: allowed to update title, description, and image only
      [result] = await db.query(
        `UPDATE bootcamps SET title = ?, description = ?, image_url = ? WHERE id = ?`,
        [title, description, image_url || '/images/banner_2_ecommerce_analytics.png', id]
      );
    }

    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'bootcamp',
      entity_id: id,
      summary: canFullEdit
        ? `Updated bootcamp "${title}"`
        : `Updated content/image for bootcamp "${title}"`,
    });

    return NextResponse.json({
      success: true,
      message: canFullEdit ? 'Bootcamp updated successfully' : 'Bootcamp content & image updated',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.BOOTCAMPS_DELETE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Bootcamp ID is required for deletion.' }, { status: 400 });
    }

    const db = await createConnection();
    const [existing] = await db.query('SELECT title FROM bootcamps WHERE id = ?', [id]);
    const [result] = await db.query('DELETE FROM bootcamps WHERE id = ?', [id]);

    await logAudit(db, {
      user,
      action: 'DELETE',
      entity_type: 'bootcamp',
      entity_id: id,
      summary: `Deleted bootcamp "${existing?.[0]?.title || '#' + id}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Bootcamp deleted successfully',
      affectedRows: result.affectedRows,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
