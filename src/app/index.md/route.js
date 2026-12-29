import fs from 'fs';
import path from 'path';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';

export const dynamic = 'force-dynamic';

function getSiteUrl(request) {
  const fwdHost = request?.headers?.get('x-forwarded-host') || request?.headers?.get('host') || '';
  if (fwdHost && !fwdHost.includes('localhost') && !fwdHost.startsWith('127.')) {
    const proto = request?.headers?.get('x-forwarded-proto') || 'https';
    return `${proto}://${fwdHost.split(',')[0].trim()}`.replace(/\/+$/, '');
  }
  try {
    const p = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'data', 'seoSettings.json');
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      const seo = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ p, 'utf8'));
      if (seo.siteUrl) return String(seo.siteUrl).replace(/\/+$/, '');
    }
  } catch {}
  return String(process.env.NEXT_PUBLIC_APP_URL || 'https://welearnacademy.net').replace(/\/+$/, '');
}

export async function GET(request) {
  const baseUrl = getSiteUrl(request);
  let courses = [];
  let bootcamps = [];
  let about = null;

  try {
    const db = await createConnection();
    await initDatabase();
    const [courseRows] = await db.query(
      "SELECT id, title, category, duration, mode, price, description, salary_range FROM courses WHERE status IN ('Published','Active') ORDER BY id ASC"
    );
    const [bootcampRows] = await db.query(
      "SELECT title, duration, seats, price, description FROM bootcamps WHERE status = 'Active' ORDER BY id ASC"
    );
    const [aboutRows] = await db.query(
      "SELECT title, subtitle, content, mission, vision FROM about_info WHERE section_key = 'main' LIMIT 1"
    );
    courses = courseRows;
    bootcamps = bootcampRows;
    about = aboutRows[0] || null;
  } catch {
    // Fallback cleanly to public/llms.txt if database is temporarily unavailable
    try {
      const llmsPath = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'llms.txt');
      const fallback = fs.readFileSync(/*turbopackIgnore: true*/ llmsPath, 'utf8');
      return new Response(fallback, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept',
          'Cache-Control': 'public, max-age=300',
          'Content-Signal': 'search=yes, ai-input=yes, ai-train=no',
        },
      });
    } catch {}
  }

  const lines = [
    '# WeLearn Academy',
    '',
    `> ${about?.subtitle || 'Awarded Best Academy of the Year 2025 by E-MAX INDIA (Branch Code: EMAX/EK91131) — ISO 9001:2015 certified IT, computer education, and AI institute in Amtala, West Bengal, India.'}`,
    '',
    about?.content ||
      'WeLearn Academy delivers hands-on diplomas, AI automation training, data analytics, web development, financial accounting, and career counseling with 1:1 dedicated PC labs and lifetime placement support.',
    '',
    '## Navigation',
    '',
    `- [Home](${baseUrl}/)`,
    `- [About Us](${baseUrl}/about)`,
    `- [Courses & Diplomas](${baseUrl}/courses.html)`,
    `- [Contact & Admissions](${baseUrl}/contact.html)`,
    `- [Verify Certificate](${baseUrl}/verify.html)`,
    `- [Photo Gallery](${baseUrl}/gallery.html)`,
    `- [Social Media Feeds](${baseUrl}/social.html)`,
    `- [Privacy Policy](${baseUrl}/privacy)`,
    `- [Terms of Service](${baseUrl}/terms)`,
    `- [llms.txt](${baseUrl}/llms.txt)`,
    `- [MCP Server Card](${baseUrl}/.well-known/mcp/server-card.json)`,
    '',
  ];

  if (courses.length > 0) {
    lines.push('## Courses & Diplomas', '');
    for (const c of courses) {
      lines.push(
        `- **${c.title}** (${c.category}, ${c.duration}, ${c.mode}${c.salary_range ? `, ${c.salary_range}` : ''}) — ${c.description || ''}`
      );
    }
    lines.push('');
  }

  if (bootcamps.length > 0) {
    lines.push('## Active Bootcamps', '');
    for (const b of bootcamps) {
      lines.push(`- **${b.title}** (${b.duration}, ${b.seats} seats) — ${b.description || ''}`);
    }
    lines.push('');
  }

  if (about?.mission || about?.vision) {
    lines.push('## Mission & Vision', '');
    if (about.mission) lines.push(`- **Mission:** ${about.mission}`);
    if (about.vision) lines.push(`- **Vision:** ${about.vision}`);
    lines.push('');
  }

  lines.push(
    '## Contact',
    '',
    '- **Address:** Top Floor, Mitra Market, Amtala, Bishnupur, South 24 Parganas, West Bengal 743503, India',
    '- **Phone:** +91 6291124527',
    '- **WhatsApp:** +91 8100492454',
    '- **Email:** welearnacademyofficial@gmail.com',
    '- **Branch Code:** EMAX/EK91131 (ISO 9001:2015 Certified)',
    ''
  );

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Cache-Control': 'public, max-age=300',
      'Content-Signal': 'search=yes, ai-input=yes, ai-train=no',
    },
  });
}
