import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';

function detectPlatform(hostname) {
  const h = hostname.toLowerCase().replace(/^www\./, '');
  if (h.includes('facebook.com') || h === 'fb.watch' || h === 'fb.com') return 'facebook';
  if (h.includes('instagram.com') || h === 'instagr.am') return 'instagram';
  if (h.includes('youtube.com') || h === 'youtu.be') return 'youtube';
  if (h.includes('linkedin.com') || h === 'lnkd.in') return 'linkedin';
  if (h.includes('twitter.com') || h === 'x.com' || h === 't.co') return 'twitter';
  return 'other';
}

function isPrivateHost(hostname) {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h === '::1' || h === '0.0.0.0') return true;
  if (h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (/^(fc|fd|fe80)/i.test(h)) return true;
  return false;
}

function extractYouTubeId(urlObj) {
  const host = urlObj.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    const id = urlObj.pathname.split('/').filter(Boolean)[0];
    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
  }
  if (host.includes('youtube.com')) {
    const v = urlObj.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = urlObj.pathname.split('/').filter(Boolean);
    if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[1])) {
      return parts[1];
    }
  }
  return '';
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();
}

function extractMeta(html, names) {
  for (const name of names) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i');
    const m1 = html.match(re1);
    if (m1?.[1]) return decodeHtmlEntities(m1[1]);

    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["']`, 'i');
    const m2 = html.match(re2);
    if (m2?.[1]) return decodeHtmlEntities(m2[1]);
  }
  return '';
}

async function fetchWithTimeout(url, options = {}, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { url } = await req.json();
    const raw = String(url || '').trim();
    if (!raw) {
      return NextResponse.json({ success: false, error: 'Please paste a valid social media URL.' }, { status: 400 });
    }

    let parsed;
    try {
      parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid URL format.' }, { status: 400 });
    }

    if (!['http:', 'https:'].includes(parsed.protocol) || isPrivateHost(parsed.hostname)) {
      return NextResponse.json({ success: false, error: 'Only public http(s) URLs are allowed.' }, { status: 400 });
    }

    const finalUrl = parsed.toString();
    const platform = detectPlatform(parsed.hostname);
    let title = '';
    let description = '';
    let imageUrl = '';
    let author = '';
    let embedUrl = '';
    let note = '';

    // 1. YouTube direct oEmbed + guaranteed high-res thumbnail + embed URL
    if (platform === 'youtube') {
      const ytId = extractYouTubeId(parsed);
      if (ytId) {
        embedUrl = `https://www.youtube.com/embed/${ytId}`;
        imageUrl = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      }
      try {
        const oembed = await fetchWithTimeout(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(finalUrl)}&format=json`,
          { headers: { 'User-Agent': 'Mozilla/5.0' } },
          5000
        );
        if (oembed.ok) {
          const json = await oembed.json();
          title = json.title || title;
          author = json.author_name || author;
          imageUrl = json.thumbnail_url || imageUrl;
        }
      } catch {
        // fall through to OG fetch
      }
    }

    // 2. X / Twitter oEmbed
    if (platform === 'twitter') {
      try {
        const oembed = await fetchWithTimeout(
          `https://publish.twitter.com/oembed?url=${encodeURIComponent(finalUrl)}&omit_script=true`,
          { headers: { 'User-Agent': 'Mozilla/5.0' } },
          5000
        );
        if (oembed.ok) {
          const json = await oembed.json();
          author = json.author_name || author;
          const plain = decodeHtmlEntities(String(json.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
          if (plain) {
            title = author ? `Post by ${author}` : 'X / Twitter Post';
            description = plain.slice(0, 280);
          }
        }
      } catch {
        // fall through
      }
    }

    // 3. OpenGraph scrape fallback (works for many public pages, YouTube channels, LinkedIn, blogs, some FB/IG)
    if (!title || !imageUrl || !description) {
      try {
        const res = await fetchWithTimeout(
          finalUrl,
          {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              Accept: 'text/html,application/xhtml+xml',
              'Accept-Language': 'en-US,en;q=0.9',
            },
          },
          6000
        );
        if (res.ok) {
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('text/html')) {
            const html = (await res.text()).slice(0, 250000);
            if (!title) title = extractMeta(html, ['og:title', 'twitter:title']);
            if (!title) {
              const tMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
              if (tMatch?.[1]) title = decodeHtmlEntities(tMatch[1]);
            }
            if (!description) description = extractMeta(html, ['og:description', 'twitter:description', 'description']);
            if (!imageUrl) {
              const ogImg = extractMeta(html, ['og:image:secure_url', 'og:image', 'twitter:image']);
              if (ogImg && /^https?:\/\//i.test(ogImg)) imageUrl = ogImg;
            }
            if (!author) author = extractMeta(html, ['og:site_name', 'author']);
          }
        }
      } catch {
        // Network/timeout — graceful fallback below
      }
    }

    // Friendly defaults if a platform (e.g. Facebook/Instagram) blocks automated scraping
    const platformLabel =
      platform === 'facebook' ? 'Facebook' :
      platform === 'instagram' ? 'Instagram' :
      platform === 'youtube' ? 'YouTube' :
      platform === 'linkedin' ? 'LinkedIn' :
      platform === 'twitter' ? 'X / Twitter' :
      parsed.hostname.replace(/^www\./, '');

    if (!title || /^(log\s*in|instagram|facebook|error)/i.test(title.trim())) {
      title = `${platformLabel} Post`;
      if (platform === 'facebook' || platform === 'instagram') {
        note = `${platformLabel} limits automatic scraping for some posts without a Meta API token. Your link is ready — feel free to add a custom title, caption, or upload a cover image below.`;
      }
    }
    if (!author) author = platformLabel;

    return NextResponse.json({
      success: true,
      data: {
        url: finalUrl,
        platform,
        title: title.slice(0, 160),
        description: description.slice(0, 500),
        imageUrl,
        embedUrl,
        author: author.slice(0, 80),
        postedAt: new Date().toISOString().split('T')[0],
        enabled: true,
      },
      note,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
