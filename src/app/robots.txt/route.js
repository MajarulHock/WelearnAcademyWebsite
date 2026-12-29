import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

function loadSiteUrl(request) {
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
  const baseUrl = loadSiteUrl(request);
  const body = [
    '# WeLearn Academy robots.txt with Content-Signal declarations',
    'User-agent: *',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Allow: /api/mcp',
    'Allow: /api/courses',
    'Allow: /api/bootcamps',
    'Allow: /api/about',
    '',
    'User-agent: GPTBot',
    'User-agent: ChatGPT-User',
    'User-agent: PerplexityBot',
    'User-agent: ClaudeBot',
    'User-agent: anthropic-ai',
    'User-agent: Google-Extended',
    'User-agent: Applebot-Extended',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    'Allow: /',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `# LLMs overview: ${baseUrl}/llms.txt`,
    `# MCP Server Card: ${baseUrl}/.well-known/mcp/server-card.json`,
    '',
  ].join('\n');

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Content-Signal': 'search=yes, ai-input=yes, ai-train=no',
    },
  });
}
