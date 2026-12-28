import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const DATA_DIR = path.join(process.cwd(), 'public', 'data');

export const CONTENT_STORES = [
  { key: 'siteConfig', file: 'siteConfig.js', label: 'Site Config & Contact', desc: 'Brand name, announcement, phones, email, address & nav links', icon: 'fluent-color:globe-24' },
  { key: 'stats', file: 'stats.js', label: 'Achievement Stats', desc: 'Homepage stat counters, labels & emojis', icon: 'fluent-color:data-area-24' },
  { key: 'testimonials', file: 'testimonials.js', label: 'Success Stories', desc: 'Student testimonials, quotes, roles & ratings', icon: 'fluent-color:star-24' },
  { key: 'faqs', file: 'faqs.js', label: 'FAQs', desc: 'Frequently asked questions & answers', icon: 'fluent-color:notebook-question-mark-24' },
  { key: 'gallery', file: 'gallery.js', label: 'Campus Gallery', desc: 'Gallery photos, titles, descriptions & categories', icon: 'fluent-color:image-24' },
  { key: 'blogs', file: 'blogs.js', label: 'Blog Articles', desc: 'Blog posts, excerpts, authors & categories', icon: 'fluent-color:document-text-24' },
  { key: 'events', file: 'events.js', label: 'Events & Hackathons', desc: 'Upcoming campus events, dates & seats', icon: 'fluent-color:calendar-24' },
  { key: 'programs', file: 'programs.js', label: 'Programs Catalog Data', desc: 'Program cards, highlights & categories', icon: 'fluent-color:book-open-24' },
  { key: 'coursesDetail', file: 'courses.json', label: 'Full Course Syllabi', desc: 'Detailed course pages, modules, tools & FAQs', icon: 'fluent-color:notebook-24', isJson: true },
  { key: 'bootcamps', file: 'bootcamps.js', label: 'Bootcamps Data', desc: 'Intensive bootcamp cards & metadata', icon: 'fluent-color:laptop-24' },
  { key: 'roadmap', file: 'roadmap.js', label: '8-Step Career Roadmap', desc: 'Career journey steps & descriptions', icon: 'fluent-color:flag-24' },
  { key: 'assist', file: 'assist.js', label: 'WE ASSIST Features', desc: 'Guarantee model highlights & benefits', icon: 'fluent-color:shield-checkmark-24' },
  { key: 'smartizen', file: 'smartizen.js', label: 'SmartIzen Program', desc: 'Kids 10-14 coding & AI program details', icon: 'fluent-color:lightbulb-filament-24' },
  { key: 'aiPlatforms', file: 'aiPlatforms.js', label: 'AI Tools & Pillars', desc: 'AI platforms list & curriculum pillars', icon: 'fluent-color:design-ideas-24' },
  { key: 'corporate', file: 'corporate.js', label: 'Corporate Leadership', desc: 'Executive frameworks & leadership skills', icon: 'fluent-color:briefcase-24' },
  { key: 'liveActivities', file: 'liveActivities.js', label: 'Live Activity Ticker', desc: 'Bottom-left enrollment & notification ticker', icon: 'fluent-color:alert-24' },
];

const STORE_BY_KEY = Object.fromEntries(CONTENT_STORES.map((s) => [s.key, s]));

function parseJsModuleExports(source) {
  const exportNames = [...source.matchAll(/export\s+const\s+(\w+)\s*=/g)].map((m) => m[1]);
  const defaultObjMatch = source.match(/export\s+default\s+(\{[\s\S]*?\})\s*;?/);
  const defaultVarMatch = !defaultObjMatch ? source.match(/export\s+default\s+(\w+)\s*;?/) : null;
  const defaultExport = defaultObjMatch
    ? defaultObjMatch[1].replace(/\s+/g, ' ').trim()
    : defaultVarMatch
      ? defaultVarMatch[1]
      : null;

  // Strip `export const` -> `const` and remove any `export default ...;` (identifier or object literal)
  const transformed = source
    .replace(/\bexport\s+const\s+/g, 'const ')
    .replace(/\bexport\s+default\s+\{[\s\S]*?\}\s*;?/g, '')
    .replace(/\bexport\s+default\s+\w+\s*;?/g, '');

  const returnObj = `{ ${exportNames.join(', ')} }`;
  const script = new vm.Script(`(function() {\n${transformed}\nreturn ${returnObj};\n})()`);
  const parsed = script.runInNewContext(Object.create(null), { timeout: 1000 });

  return {
    exportNames,
    defaultExport,
    exports: JSON.parse(JSON.stringify(parsed)),
  };
}

function serializeJsModule(label, exportNames, defaultExport, exportsObj) {
  const header = `/**\n * WeLearn Academy - ${label}\n * Updated via Admin All-Content Manager\n */\n`;
  const body = exportNames
    .map((name) => `export const ${name} = ${JSON.stringify(exportsObj[name], null, 2)};`)
    .join('\n\n');
  let footer = '\n';
  if (defaultExport) {
    if (defaultExport.startsWith('{') || exportNames.includes(defaultExport)) {
      footer = `\n\nexport default ${defaultExport};\n`;
    }
  }
  return header + body + footer;
}

function countItems(exportsObj) {
  let total = 0;
  for (const val of Object.values(exportsObj || {})) {
    if (Array.isArray(val)) total += val.length;
    else if (val && typeof val === 'object') total += Object.keys(val).length;
    else total += 1;
  }
  return total;
}

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');

    if (!key) {
      const list = CONTENT_STORES.map((store) => {
        const abs = path.join(DATA_DIR, store.file);
        if (!fs.existsSync(abs)) return { ...store, count: 0, exists: false };
        try {
          const raw = fs.readFileSync(abs, 'utf8');
          if (store.isJson) {
            const parsed = JSON.parse(raw);
            return { ...store, count: Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length, exists: true };
          }
          const { exports: ex } = parseJsModuleExports(raw);
          return { ...store, count: countItems(ex), exists: true };
        } catch {
          return { ...store, count: 0, exists: true };
        }
      });
      return NextResponse.json({ success: true, stores: list });
    }

    const store = STORE_BY_KEY[key];
    if (!store) {
      return NextResponse.json({ success: false, error: 'Content store not found.' }, { status: 404 });
    }

    const abs = path.join(DATA_DIR, store.file);
    if (!fs.existsSync(abs)) {
      return NextResponse.json({ success: false, error: `File "${store.file}" does not exist.` }, { status: 404 });
    }

    const raw = fs.readFileSync(abs, 'utf8');
    if (store.isJson) {
      const parsed = JSON.parse(raw);
      return NextResponse.json({
        success: true,
        store,
        isJson: true,
        exportNames: ['courses'],
        defaultExport: null,
        exports: { courses: parsed },
      });
    }

    const parsed = parseJsModuleExports(raw);
    return NextResponse.json({
      success: true,
      store,
      isJson: false,
      exportNames: parsed.exportNames,
      defaultExport: parsed.defaultExport,
      exports: parsed.exports,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const store = STORE_BY_KEY[body.key];
    if (!store) {
      return NextResponse.json({ success: false, error: 'Invalid content store.' }, { status: 400 });
    }

    const abs = path.join(DATA_DIR, store.file);
    const relPath = `public/data/${store.file}`;
    if (fs.existsSync(abs)) createBackup(relPath);

    if (store.isJson) {
      const dataToSave = body.exports?.courses ?? [];
      fs.writeFileSync(abs, JSON.stringify(dataToSave, null, 2) + '\n', 'utf8');
    } else {
      const raw = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
      const existing = parseJsModuleExports(raw);
      const output = serializeJsModule(store.label, existing.exportNames, existing.defaultExport, body.exports || {});
      fs.writeFileSync(abs, output, 'utf8');
    }

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'content',
      entity_id: store.key,
      summary: `Updated "${store.label}" (${store.file}) — backup saved`,
    });

    return NextResponse.json({
      success: true,
      message: `"${store.label}" saved live! Refresh your website to see updates.`,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
