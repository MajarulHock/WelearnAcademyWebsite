import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const LOGIN_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'loginPage.json');

function sanitizeColor(raw, fallback) {
  const v = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}

function sanitizeUrl(raw, fallback) {
  const v = String(raw || '').trim();
  if (!v) return fallback;
  if ((v.startsWith('/') && !v.startsWith('//')) || /^https?:\/\//i.test(v)) return v;
  return fallback;
}

function str(raw, max, fallback = '') {
  if (raw === undefined || raw === null) return fallback;
  return String(raw).trim().slice(0, max);
}

function readConfig() {
  if (!fs.existsSync(LOGIN_JSON_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(LOGIN_JSON_PATH, 'utf8'));
  } catch {
    return {};
  }
}

export async function GET() {
  try {
    const data = readConfig();
    return NextResponse.json({ success: true, data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const ex = readConfig();

    const updated = {
      showLeftPanel: Boolean(body.showLeftPanel ?? ex.showLeftPanel ?? true),
      showLogo: Boolean(body.showLogo ?? ex.showLogo ?? true),
      logoUrl: sanitizeUrl(body.logoUrl ?? ex.logoUrl, '/images/We_learn_symbol.png'),
      logoSize: Math.min(96, Math.max(28, Math.round(Number(body.logoSize ?? ex.logoSize ?? 48) || 48))),
      brandName: str(body.brandName ?? ex.brandName, 60, 'WeLearn Academy'),
      brandSubtitle: str(body.brandSubtitle ?? ex.brandSubtitle, 60, 'Management Portal'),
      showHeadline: Boolean(body.showHeadline ?? ex.showHeadline ?? true),
      headlinePrefix: str(body.headlinePrefix ?? ex.headlinePrefix, 120, 'Manage courses, cohorts & admissions with'),
      headlineHighlight: str(body.headlineHighlight ?? ex.headlineHighlight, 40, 'ease.'),
      showLeftSubtext: Boolean(body.showLeftSubtext ?? ex.showLeftSubtext ?? false),
      leftSubtext: str(body.leftSubtext ?? ex.leftSubtext, 240, ''),
      showLeftFooter: Boolean(body.showLeftFooter ?? ex.showLeftFooter ?? true),
      leftFooterLeft: str(body.leftFooterLeft ?? ex.leftFooterLeft, 80, '© 2026 WeLearn Academy'),
      leftFooterRight: str(body.leftFooterRight ?? ex.leftFooterRight, 80, 'ISO 9001:2015 • EMAX/EK91131'),
      leftBgColor: sanitizeColor(body.leftBgColor, ex.leftBgColor || '#0a1128'),
      rightBgColor: sanitizeColor(body.rightBgColor, ex.rightBgColor || '#f4f6fb'),
      accentColor: sanitizeColor(body.accentColor, ex.accentColor || '#f95738'),
      buttonColor: sanitizeColor(body.buttonColor, ex.buttonColor || '#f95738'),
      buttonTextColor: sanitizeColor(body.buttonTextColor, ex.buttonTextColor || '#ffffff'),
      showBadge: Boolean(body.showBadge ?? ex.showBadge ?? true),
      badgeText: str(body.badgeText ?? ex.badgeText, 60, 'Authorized Staff Sign In'),
      cardTitle: str(body.cardTitle ?? ex.cardTitle, 60, 'Welcome back'),
      cardSubtitle: str(body.cardSubtitle ?? ex.cardSubtitle, 180, 'Enter your assigned username or email and password to continue.'),
      usernameLabel: str(body.usernameLabel ?? ex.usernameLabel, 50, 'Username or Email'),
      usernamePlaceholder: str(body.usernamePlaceholder ?? ex.usernamePlaceholder, 60, 'you@welearn.com'),
      passwordLabel: str(body.passwordLabel ?? ex.passwordLabel, 50, 'Password'),
      passwordPlaceholder: str(body.passwordPlaceholder ?? ex.passwordPlaceholder, 60, 'Enter your password'),
      submitLabel: str(body.submitLabel ?? ex.submitLabel, 50, 'Sign In to Dashboard'),
      showHelpNote: Boolean(body.showHelpNote ?? ex.showHelpNote ?? true),
      helpNote: str(body.helpNote ?? ex.helpNote, 180, ''),
      showBackLink: Boolean(body.showBackLink ?? ex.showBackLink ?? true),
      backLinkText: str(body.backLinkText ?? ex.backLinkText, 80, 'Back to WeLearn Public Website'),
      backLinkUrl: sanitizeUrl(body.backLinkUrl ?? ex.backLinkUrl, '/'),
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(LOGIN_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(LOGIN_JSON_PATH)) createBackup('public/data/loginPage.json');
    fs.writeFileSync(LOGIN_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'login_page',
      entity_id: 'loginPage',
      summary: `Updated Admin Login Page ("${updated.cardTitle}")`,
    });

    return NextResponse.json({
      success: true,
      message: 'Login Panel updated LIVE!',
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
