import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const ROOT_DIR = process.cwd();
const THEME_PATH = path.join(ROOT_DIR, 'public', 'data', 'siteTheme.json');
const OVERRIDES_PATH = path.join(ROOT_DIR, 'public', 'data', 'visualOverrides.json');
const STYLES_PATH = path.join(ROOT_DIR, 'public', 'styles.css');

const BLOCK_START = '/* WELEARN-VISUAL-THEME:START */';
const BLOCK_END = '/* WELEARN-VISUAL-THEME:END */';

const DEFAULT_THEME = {
  colors: {
    primaryNavy: '#001f54',
    darkNavy: '#0a1128',
    deepBlue: '#034078',
    electricAzure: '#1282a2',
    vibrantOrange: '#f95738',
    orangeHover: '#e04829',
    goldAccent: '#fca311',
    goldLight: '#ffb703',
    whatsappGreen: '#25d366',
    bgLight: '#f8fafc',
    surfaceWhite: '#ffffff',
    textMain: '#0f172a',
    textMuted: '#64748b',
    borderLight: '#e2e8f0',
  },
  typography: {
    headingFont: 'Outfit',
    bodyFont: 'Inter',
    baseFontSize: '16',
    lineHeight: '1.6',
    headingTracking: '-0.02',
  },
  layout: {
    containerMaxWidth: '1280',
    radiusSm: '8',
    radiusMd: '14',
    radiusLg: '20',
    buttonStyle: 'rounded',
    shadowLevel: 'medium',
    showScrollProgress: true,
    showBackToTop: true,
    showWhatsApp: true,
    backToTopColor: '#0a1128',
    backToTopRingColor: '#f95738',
    whatsappColor: '#25d366',
  },
  customCss: '',
};

function buildThemeCss(theme) {
  const c = { ...DEFAULT_THEME.colors, ...(theme.colors || {}) };
  const t = { ...DEFAULT_THEME.typography, ...(theme.typography || {}) };
  const l = { ...DEFAULT_THEME.layout, ...(theme.layout || {}) };

  const fontsToImport = [...new Set([t.headingFont, t.bodyFont].filter(Boolean))];
  const importLine = fontsToImport.length
    ? `@import url('https://fonts.googleapis.com/css2?${fontsToImport
        .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@300;400;500;600;700;800;900`)
        .join('&')}&display=swap');\n`
    : '';

  const hideRules = [
    l.showScrollProgress === false ? '#scroll-progress { display: none !important; }' : '',
    l.showBackToTop === false ? '#back-to-top { display: none !important; }' : '',
    l.showWhatsApp === false ? '.wa-float-btn { display: none !important; }' : '',
  ]
    .filter(Boolean)
    .join('\n');

  const btnRadius = l.buttonStyle === 'pill' ? '9999px' : l.buttonStyle === 'sharp' ? '4px' : '12px';
  const shadowValue =
    l.shadowLevel === 'soft'
      ? '0 4px 12px rgba(0, 31, 84, 0.05)'
      : l.shadowLevel === 'bold'
        ? '0 18px 40px rgba(0, 31, 84, 0.2)'
        : '0 8px 24px rgba(0, 31, 84, 0.1)';

  return `${BLOCK_START}
${importLine}:root {
  --primary-navy: ${c.primaryNavy};
  --dark-navy: ${c.darkNavy};
  --deep-blue: ${c.deepBlue};
  --electric-azure: ${c.electricAzure};
  --vibrant-orange: ${c.vibrantOrange};
  --orange-hover: ${c.orangeHover};
  --gold-accent: ${c.goldAccent};
  --gold-light: ${c.goldLight};
  --whatsapp-green: ${l.whatsappColor || c.whatsappGreen};
  --bg-light: ${c.bgLight};
  --surface-white: ${c.surfaceWhite};
  --text-main: ${c.textMain};
  --text-muted: ${c.textMuted};
  --border-light: ${c.borderLight};
  --radius-sm: ${Number(l.radiusSm) || 8}px;
  --radius-md: ${Number(l.radiusMd) || 14}px;
  --radius-lg: ${Number(l.radiusLg) || 20}px;
  --shadow-md: ${shadowValue};
}
html {
  font-family: '${t.bodyFont}', sans-serif !important;
  font-size: ${Math.min(22, Math.max(12, Number(t.baseFontSize) || 16))}px;
  background-color: var(--bg-light);
  color: var(--text-main);
}
body {
  line-height: ${Number(t.lineHeight) || 1.6};
}
h1, h2, h3, h4, h5, h6 {
  font-family: '${t.headingFont}', sans-serif !important;
  letter-spacing: ${Number(t.headingTracking) || -0.02}em;
}
.container-custom {
  max-width: ${Math.min(1680, Math.max(960, Number(l.containerMaxWidth) || 1280))}px !important;
}
.btn-primary, .btn-secondary, .btn-whatsapp {
  border-radius: ${btnRadius} !important;
}
#back-to-top {
  background-color: ${l.backToTopColor || '#0a1128'} !important;
}
#back-to-top circle.progress-ring__circle {
  stroke: ${l.backToTopRingColor || '#f95738'} !important;
}
.wa-float-btn {
  background: ${l.whatsappColor || '#25d366'} !important;
}
${hideRules}
${BLOCK_END}`;
}

function writeThemeBlockToStyles(cssBlock) {
  if (!fs.existsSync(STYLES_PATH)) return;
  createBackup('public/styles.css');
  let raw = fs.readFileSync(STYLES_PATH, 'utf8');
  const startIdx = raw.indexOf(BLOCK_START);
  const endIdx = raw.indexOf(BLOCK_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    raw = raw.slice(0, startIdx) + cssBlock + raw.slice(endIdx + BLOCK_END.length);
  } else {
    raw = raw.trimEnd() + '\n\n' + cssBlock + '\n';
  }
  fs.writeFileSync(STYLES_PATH, raw, 'utf8');
}

function removeThemeBlockFromStyles() {
  if (!fs.existsSync(STYLES_PATH)) return;
  createBackup('public/styles.css');
  let raw = fs.readFileSync(STYLES_PATH, 'utf8');
  const startIdx = raw.indexOf(BLOCK_START);
  const endIdx = raw.indexOf(BLOCK_END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    raw = (raw.slice(0, startIdx) + raw.slice(endIdx + BLOCK_END.length)).trimEnd() + '\n';
    fs.writeFileSync(STYLES_PATH, raw, 'utf8');
  }
}

export async function GET(req) {
  const { errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const theme = fs.existsSync(THEME_PATH)
      ? { ...DEFAULT_THEME, ...JSON.parse(fs.readFileSync(THEME_PATH, 'utf8')) }
      : DEFAULT_THEME;
    const overridesData = fs.existsSync(OVERRIDES_PATH)
      ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
      : { overrides: {} };

    return NextResponse.json({
      success: true,
      theme,
      overrides: overridesData.overrides || {},
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const action = body.action || 'save_theme';
    const db = await createConnection();

    if (action === 'save_theme') {
      const merged = {
        colors: { ...DEFAULT_THEME.colors, ...(body.theme?.colors || {}) },
        typography: { ...DEFAULT_THEME.typography, ...(body.theme?.typography || {}) },
        layout: { ...DEFAULT_THEME.layout, ...(body.theme?.layout || {}) },
        customCss: String(body.theme?.customCss ?? ''),
      };
      fs.mkdirSync(path.dirname(THEME_PATH), { recursive: true });
      if (fs.existsSync(THEME_PATH)) createBackup('public/data/siteTheme.json');
      fs.writeFileSync(THEME_PATH, JSON.stringify(merged, null, 2), 'utf8');
      writeThemeBlockToStyles(buildThemeCss(merged));

      await logAudit(db, {
        user,
        action: 'UPDATE',
        entity_type: 'frontend_design',
        entity_id: 'siteTheme',
        summary: `Updated global theme & CSS (${merged.typography.headingFont}/${merged.typography.bodyFont}, primary ${merged.colors.vibrantOrange})`,
      });

      return NextResponse.json({
        success: true,
        message: 'Theme & design published live to all frontend pages!',
        theme: merged,
      });
    }

    if (action === 'save_override') {
      const page = String(body.page || '/');
      const selector = String(body.selector || '').trim();
      const patch = body.patch || {};
      if (!selector) {
        return NextResponse.json({ success: false, error: 'Element selector is required.' }, { status: 400 });
      }

      const data = fs.existsSync(OVERRIDES_PATH)
        ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
        : { overrides: {} };
      if (!data.overrides) data.overrides = {};
      if (!data.overrides[page]) data.overrides[page] = {};

      if (fs.existsSync(OVERRIDES_PATH)) createBackup('public/data/visualOverrides.json');
      data.overrides[page][selector] = patch;
      fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2), 'utf8');

      await logAudit(db, {
        user,
        action: 'UPDATE',
        entity_type: 'frontend_design',
        entity_id: `${page}`,
        summary: `Updated visual element "${selector}" on ${page}`,
      });

      return NextResponse.json({
        success: true,
        message: `Element override saved live for ${page}!`,
        overrides: data.overrides,
      });
    }

    if (action === 'save_section_batch') {
      const page = String(body.page || '/');
      const sectionSelector = String(body.sectionSelector || '').trim();
      const entries = body.entries && typeof body.entries === 'object' ? body.entries : {};
      if (!sectionSelector && Object.keys(entries).length === 0) {
        return NextResponse.json({ success: false, error: 'Nothing to save.' }, { status: 400 });
      }

      const data = fs.existsSync(OVERRIDES_PATH)
        ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
        : { overrides: {} };
      if (!data.overrides) data.overrides = {};
      if (!data.overrides[page]) data.overrides[page] = {};

      if (fs.existsSync(OVERRIDES_PATH)) createBackup('public/data/visualOverrides.json');
      for (const [sel, patch] of Object.entries(entries)) {
        if (sel && patch && typeof patch === 'object') {
          data.overrides[page][sel] = patch;
        }
      }
      fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2), 'utf8');

      await logAudit(db, {
        user,
        action: 'UPDATE',
        entity_type: 'frontend_design',
        entity_id: page,
        summary: `Saved graphical section "${sectionSelector || 'batch'}" (${Object.keys(entries).length} override(s)) on ${page}`,
      });

      return NextResponse.json({
        success: true,
        message: `Section saved live on ${page}! (${Object.keys(entries).length} update(s) applied)`,
        overrides: data.overrides,
      });
    }

    if (action === 'reset_section') {
      const page = String(body.page || '/');
      const selectors = Array.isArray(body.selectors) ? body.selectors : [];
      const data = fs.existsSync(OVERRIDES_PATH)
        ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
        : { overrides: {} };

      if (data.overrides?.[page]) {
        createBackup('public/data/visualOverrides.json');
        for (const sel of selectors) {
          delete data.overrides[page][sel];
        }
        fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2), 'utf8');
      }

      return NextResponse.json({
        success: true,
        message: 'Section reset to original design.',
        overrides: data.overrides || {},
      });
    }

    if (action === 'remove_override') {
      const page = String(body.page || '/');
      const selector = String(body.selector || '');
      const data = fs.existsSync(OVERRIDES_PATH)
        ? JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'))
        : { overrides: {} };
      if (data.overrides?.[page]?.[selector]) {
        createBackup('public/data/visualOverrides.json');
        delete data.overrides[page][selector];
        fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2), 'utf8');
      }
      return NextResponse.json({
        success: true,
        message: 'Element reset to original.',
        overrides: data.overrides || {},
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const target = searchParams.get('target') || 'theme';
    const db = await createConnection();

    if (target === 'theme') {
      removeThemeBlockFromStyles();
      fs.writeFileSync(THEME_PATH, JSON.stringify(DEFAULT_THEME, null, 2), 'utf8');
      await logAudit(db, {
        user,
        action: 'DELETE',
        entity_type: 'frontend_design',
        entity_id: 'siteTheme',
        summary: 'Reset frontend theme to defaults',
      });
      return NextResponse.json({ success: true, message: 'Theme reset to default WeLearn styles.', theme: DEFAULT_THEME });
    }

    if (target === 'overrides') {
      const page = searchParams.get('page');
      if (page && fs.existsSync(OVERRIDES_PATH)) {
        const data = JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
        createBackup('public/data/visualOverrides.json');
        if (data.overrides) delete data.overrides[page];
        fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(data, null, 2), 'utf8');
        return NextResponse.json({ success: true, message: `Cleared visual overrides for ${page}.`, overrides: data.overrides || {} });
      }
      if (fs.existsSync(OVERRIDES_PATH)) createBackup('public/data/visualOverrides.json');
      fs.writeFileSync(OVERRIDES_PATH, JSON.stringify({ overrides: {} }, null, 2), 'utf8');
      return NextResponse.json({ success: true, message: 'Cleared all visual overrides.', overrides: {} });
    }

    return NextResponse.json({ success: false, error: 'Invalid target.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
