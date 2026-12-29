import fs from 'fs';
import path from 'path';

function loadJson(relPath, fallback) {
  try {
    const p = path.join(/*turbopackIgnore: true*/ process.cwd(), relPath);
    if (!fs.existsSync(/*turbopackIgnore: true*/ p)) return fallback;
    return JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ p, 'utf8'));
  } catch {
    return fallback;
  }
}

export const dynamic = 'force-dynamic';

export default function sitemap() {
  const seo = loadJson('public/data/seoSettings.json', {});
  const courses = loadJson('public/data/courses.json', []);
  const baseUrl = String(seo.siteUrl || process.env.NEXT_PUBLIC_APP_URL || 'https://welearnacademy.in').replace(/\/+$/, '');
  const now = new Date();

  const staticPages = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/courses.html`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/contact.html`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/gallery.html`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/social.html`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/verify.html`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const coursePages = (Array.isArray(courses) ? courses : [])
    .filter((c) => c && c.id && (!c.status || c.status === 'Published' || c.status === 'Active'))
    .map((c) => ({
      url: `${baseUrl}/course.html?id=${encodeURIComponent(c.id)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  return [...staticPages, ...coursePages];
}
