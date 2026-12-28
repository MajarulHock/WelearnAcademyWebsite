import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { buildCourseSyllabusPdf } from '@/lib/pdfGenerator';

const COURSES_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'courses.json');
const CONTACT_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'contactPage.json');

function loadJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function slugify(str) {
  return String(str || 'course-syllabus')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'course-syllabus';
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = (searchParams.get('id') || '').trim();
    const titleParam = (searchParams.get('title') || '').trim();

    const jsonCourses = loadJsonSafe(COURSES_JSON_PATH, []);
    const contact = loadJsonSafe(CONTACT_JSON_PATH, {});

    let course = null;

    // 1. Direct match inside public/data/courses.json (richest syllabus content)
    if (idParam) {
      const cleanId = idParam.toLowerCase();
      course = jsonCourses.find((c) => String(c.id || '').toLowerCase() === cleanId) || null;
    }

    // 2. Fallback match by title inside courses.json
    if (!course && titleParam) {
      const cleanTitle = titleParam.toLowerCase();
      course =
        jsonCourses.find((c) => String(c.title || '').toLowerCase() === cleanTitle) ||
        jsonCourses.find(
          (c) =>
            String(c.title || '').toLowerCase().includes(cleanTitle) ||
            cleanTitle.includes(String(c.shortTitle || c.title || '').toLowerCase())
        ) ||
        null;
    }

    // 3. Query MySQL courses table (for courses added/edited in Admin Panel)
    let dbCourse = null;
    if (idParam && /^\d+$/.test(idParam)) {
      try {
        const db = await createConnection();
        const [rows] = await db.query('SELECT * FROM courses WHERE id = ? LIMIT 1', [Number(idParam)]);
        if (rows && rows.length > 0) dbCourse = rows[0];
      } catch {
        dbCourse = null;
      }
    }

    // If DB course found, try enriching it with matching JSON curriculum by title
    if (dbCourse && !course) {
      const dbTitle = String(dbCourse.title || '').toLowerCase();
      const matchedJson =
        jsonCourses.find((c) => String(c.title || '').toLowerCase() === dbTitle) ||
        jsonCourses.find(
          (c) =>
            dbTitle &&
            (String(c.title || '').toLowerCase().includes(dbTitle) ||
              dbTitle.includes(String(c.shortTitle || '').toLowerCase()))
        ) ||
        null;

      course = matchedJson
        ? { ...matchedJson, ...dbCourse, curriculum: matchedJson.curriculum, tools: matchedJson.tools, projects: matchedJson.projects, careerOutcomes: matchedJson.careerOutcomes, addOns: matchedJson.addOns, whyThisCourse: matchedJson.whyThisCourse }
        : dbCourse;
    } else if (dbCourse && course) {
      course = { ...course, ...dbCourse };
    }

    // 4. Last fallback: first available course
    if (!course) {
      course = jsonCourses[0] || {
        title: titleParam || 'WeLearn Academy Course Syllabus',
        category: 'Professional Program',
        duration: 'Flexible',
        description: 'Contact WeLearn Academy for the latest module syllabus.',
      };
    }

    const pdfBuffer = buildCourseSyllabusPdf(course, contact);
    const filename = `WeLearn-Syllabus-${slugify(course.shortTitle || course.title)}.pdf`;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(pdfBuffer.length),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Syllabus PDF generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate syllabus PDF' },
      { status: 500 }
    );
  }
}
