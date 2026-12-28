import fs from 'fs';
import path from 'path';

function loadSiteUrl() {
  try {
    const p = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'data', 'seoSettings.json');
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      const seo = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ p, 'utf8'));
      if (seo.siteUrl) return String(seo.siteUrl).replace(/\/+$/, '');
    }
  } catch {}
  return String(process.env.NEXT_PUBLIC_APP_URL || 'https://welearnacademy.in').replace(/\/+$/, '');
}

export const dynamic = 'force-dynamic';

export default function robots() {
  const baseUrl = loadSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Applebot-Extended'],
        allow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
