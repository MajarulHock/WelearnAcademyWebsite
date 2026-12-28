import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';

function csvEscape(val) {
  let s = String(val ?? '');
  // Neutralize CSV formula injection (Excel/Sheets)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.STUDENTS_VIEW);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let query = 'SELECT id, name, email, phone, course_enrolled, progress_percentage, status, registration_date FROM students WHERE 1=1';
    const params = [];
    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }
    query += ' ORDER BY id DESC';

    const [rows] = await db.query(query, params);
    const header = ['ID', 'Name', 'Email', 'Phone', 'Course Enrolled', 'Progress %', 'Status', 'Registration Date'];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push(
        [r.id, r.name, r.email, r.phone, r.course_enrolled, r.progress_percentage, r.status, r.registration_date]
          .map(csvEscape)
          .join(',')
      );
    }
    const csv = '\uFEFF' + lines.join('\r\n'); // UTF-8 BOM for clean Excel open

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="WeLearn-Students-${new Date().toISOString().split('T')[0]}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
