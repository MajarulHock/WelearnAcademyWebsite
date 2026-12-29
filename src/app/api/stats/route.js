import { NextResponse } from 'next/server';
import { createConnection, getDatabaseName } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS, hasPermission } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.DASHBOARD_VIEW);
  if (errorResponse) return errorResponse;

  try {
    const db = await createConnection();
    await initDatabase();

    const [[{ courseCount }]] = await db.query('SELECT COUNT(*) as courseCount FROM courses');
    const [[{ studentCount }]] = await db.query('SELECT COUNT(*) as studentCount FROM students');
    const [[{ activeStudentCount }]] = await db.query("SELECT COUNT(*) as activeStudentCount FROM students WHERE status = 'Active'");
    const [[{ bootcampCount }]] = await db.query('SELECT COUNT(*) as bootcampCount FROM bootcamps');
    const [[{ userCount }]] = await db.query('SELECT COUNT(*) as userCount FROM admin_users WHERE is_active = 1');

    const [statusRows] = await db.query(
      'SELECT status, COUNT(*) as count FROM students GROUP BY status ORDER BY count DESC'
    );
    const [categoryRows] = await db.query(
      'SELECT category, COUNT(*) as count FROM courses GROUP BY category ORDER BY count DESC'
    );

    let recentStudents = [];
    if (hasPermission(user.role, PERMISSIONS.STUDENTS_VIEW)) {
      const [rows] = await db.query(
        'SELECT id, name, email, course_enrolled, progress_percentage, status, registration_date FROM students ORDER BY id DESC LIMIT 5'
      );
      recentStudents = rows;
    }

    let recentLogs = [];
    if (hasPermission(user.role, PERMISSIONS.AUDIT_VIEW_ALL)) {
      const [rows] = await db.query(
        'SELECT id, username, user_role, action, entity_type, summary, created_at FROM admin_audit_logs ORDER BY id DESC LIMIT 6'
      );
      recentLogs = rows;
    } else {
      const [rows] = await db.query(
        'SELECT id, username, user_role, action, entity_type, summary, created_at FROM admin_audit_logs WHERE user_id = ? ORDER BY id DESC LIMIT 6',
        [user.id]
      );
      recentLogs = rows;
    }

    return NextResponse.json({
      success: true,
      data: {
        totalCourses: courseCount,
        totalStudents: studentCount,
        activeStudents: activeStudentCount,
        totalBootcamps: bootcampCount,
        totalUsers: userCount,
        studentsByStatus: statusRows,
        coursesByCategory: categoryRows,
        recentStudents,
        recentLogs,
        dbConnected: true,
        dbName: getDatabaseName(),
      },
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message,
      data: {
        totalCourses: 0,
        totalStudents: 0,
        activeStudents: 0,
        totalBootcamps: 0,
        totalUsers: 0,
        dbConnected: false,
      },
    }, { status: 500 });
  }
}
