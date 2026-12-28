import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { createConnection } from '@/lib/dbConnect';
import { requireAuth } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';
import { createBackup } from '@/lib/fileManager';

const HF_JSON_PATH = path.join(process.cwd(), 'public', 'data', 'headerFooter.json');
const ALLOWED_SOCIALS = new Set(['linkedin', 'instagram', 'youtube', 'facebook', 'twitter', 'whatsapp']);
const ALLOWED_CTA_ACTIONS = new Set(['apply_modal', 'demo_modal', 'link']);
const ALLOWED_SIGNIN_ACTIONS = new Set(['modal', 'link']);
const ALLOWED_ALIGN = new Set(['left', 'center', 'right']);
const ALLOWED_TOP_ALIGN = new Set(['between', 'left', 'center', 'right', 'around']);
const ALLOWED_TOP_ORDER = new Set(['message_first', 'whatsapp_first']);
const ALLOWED_VALIGN = new Set(['start', 'center', 'end']);
const ALLOWED_LAYOUT_PRESETS = new Set(['classic', 'left_all', 'centered_logo', 'right_menu', 'split_right', 'custom']);
const ALLOWED_ELEMENT_ORDERS = new Set([
  'logo_menu_cta',
  'menu_logo_cta',
  'cta_logo_menu',
  'logo_cta_menu',
  'menu_cta_logo',
  'cta_menu_logo',
]);

function sanitizeColor(raw, fallback) {
  const val = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;
}

function sanitizeUrl(raw, fallback = '') {
  const val = String(raw ?? '').trim();
  if (!val) return fallback;
  if (
    (val.startsWith('/') && !val.startsWith('//')) ||
    val.startsWith('#') ||
    /^https?:\/\//i.test(val) ||
    /^mailto:/i.test(val) ||
    /^tel:/i.test(val)
  ) {
    return val;
  }
  return fallback;
}

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeStr(raw, maxLen = 200, fallback = '') {
  if (raw === undefined || raw === null) return fallback;
  return String(raw).trim().slice(0, maxLen);
}

function readConfig() {
  if (!fs.existsSync(HF_JSON_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(HF_JSON_PATH, 'utf8'));
  } catch {
    return null;
  }
}

function sanitizeLink(link) {
  return {
    label: sanitizeStr(link?.label, 80, 'Link'),
    href: sanitizeUrl(link?.href, '/'),
    openInNewTab: Boolean(link?.openInNewTab),
  };
}

export async function GET() {
  try {
    const data = readConfig();
    if (!data) {
      return NextResponse.json({ success: false, error: 'headerFooter.json not found' }, { status: 404 });
    }
    return NextResponse.json(
      { success: true, data },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  const { user, errorResponse } = await requireAuth(req, PERMISSIONS.FILES_FRONTEND_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const existing = readConfig() || {};
    const exH = existing.header || {};
    const exF = existing.footer || {};
    const inH = body.header || {};
    const inF = body.footer || {};
    const exTop = exH.topBar || {};
    const inTop = inH.topBar || {};
    const exLayout = exH.layout || {};
    const inLayout = inH.layout || {};

    const navLinks = (Array.isArray(inH.navLinks) ? inH.navLinks : exH.navLinks || [])
      .slice(0, 12)
      .map((item, idx) => ({
        id: sanitizeStr(item?.id, 50, `nav-${idx + 1}`),
        label: sanitizeStr(item?.label, 50, 'Link'),
        href: sanitizeUrl(item?.href, '/'),
        homeHref: sanitizeUrl(item?.homeHref, sanitizeUrl(item?.href, '/')),
        spySection: sanitizeStr(item?.spySection, 50, ''),
        openInNewTab: Boolean(item?.openInNewTab),
        hasDropdown: Boolean(item?.hasDropdown),
        dropdownItems: (Array.isArray(item?.dropdownItems) ? item.dropdownItems : [])
          .slice(0, 12)
          .map((d) => ({
            label: sanitizeStr(d?.label, 80, 'Item'),
            subtitle: sanitizeStr(d?.subtitle, 100, ''),
            href: sanitizeUrl(d?.href, '/courses.html'),
            highlight: Boolean(d?.highlight),
          })),
      }))
      .filter((item) => item.label);

    const columns = (Array.isArray(inF.columns) ? inF.columns : exF.columns || [])
      .slice(0, 4)
      .map((col, idx) => ({
        id: sanitizeStr(col?.id, 50, `col-${idx + 1}`),
        title: sanitizeStr(col?.title, 60, `Links ${idx + 1}`),
        links: (Array.isArray(col?.links) ? col.links : []).slice(0, 12).map(sanitizeLink).filter((l) => l.label),
      }));

    const socials = (Array.isArray(inF.socials) ? inF.socials : exF.socials || [])
      .slice(0, 8)
      .map((s) => ({
        platform: ALLOWED_SOCIALS.has(s?.platform) ? s.platform : 'linkedin',
        url: sanitizeUrl(s?.url, '#'),
        enabled: s?.enabled !== false,
      }));

    const legalLinks = (Array.isArray(inF.legalLinks) ? inF.legalLinks : exF.legalLinks || [])
      .slice(0, 8)
      .map(sanitizeLink)
      .filter((l) => l.label);

    const exContact = exF.contact || {};
    const inContact = inF.contact || {};
    const exBtns = exF.buttons || {};
    const inBtns = inF.buttons || {};

    const updated = {
      header: {
        topBar: {
          enabled: Boolean(inTop.enabled ?? exTop.enabled ?? true),
          showBadge: Boolean(inTop.showBadge ?? exTop.showBadge ?? true),
          badgeText: sanitizeStr(inTop.badgeText ?? exTop.badgeText, 50, ''),
          badgePosition: inTop.badgePosition === 'after' ? 'after' : 'before',
          showFullText: Boolean(inTop.showFullText ?? exTop.showFullText ?? true),
          fullText: sanitizeStr(inTop.fullText ?? exTop.fullText, 240, ''),
          mobileText: sanitizeStr(inTop.mobileText ?? exTop.mobileText, 80, ''),
          showWhatsApp: Boolean(inTop.showWhatsApp ?? exTop.showWhatsApp ?? true),
          whatsappLabel: sanitizeStr(inTop.whatsappLabel ?? exTop.whatsappLabel, 60, ''),
          whatsappUrl: sanitizeUrl(inTop.whatsappUrl ?? exTop.whatsappUrl, 'https://wa.me/918100492454'),
          bgColor: sanitizeColor(inTop.bgColor, exTop.bgColor || '#030712'),
          textColor: sanitizeColor(inTop.textColor, exTop.textColor || '#cbd5e1'),
          alignment: ALLOWED_TOP_ALIGN.has(inTop.alignment) ? inTop.alignment : (exTop.alignment || 'between'),
          textAlign: ALLOWED_ALIGN.has(inTop.textAlign) ? inTop.textAlign : (exTop.textAlign || 'left'),
          order: ALLOWED_TOP_ORDER.has(inTop.order) ? inTop.order : (exTop.order || 'message_first'),
          gap: clamp(inTop.gap ?? exTop.gap, 4, 48, 12),
          paddingY: clamp(inTop.paddingY ?? exTop.paddingY, 4, 24, 8),
          textOffsetX: clamp(inTop.textOffsetX ?? exTop.textOffsetX, -200, 200, 0),
          whatsappOffsetX: clamp(inTop.whatsappOffsetX ?? exTop.whatsappOffsetX, -200, 200, 0),
        },
        bgColor: sanitizeColor(inH.bgColor, exH.bgColor || '#050a12'),
        sticky: Boolean(inH.sticky ?? exH.sticky ?? true),
        logoUrl: sanitizeUrl(inH.logoUrl ?? exH.logoUrl, '/images/logo_white.png'),
        logoAlt: sanitizeStr(inH.logoAlt ?? exH.logoAlt, 80, 'WeLearn Academy Logo'),
        logoHeight: clamp(inH.logoHeight ?? exH.logoHeight, 24, 80, 42),
        logoLink: sanitizeUrl(inH.logoLink ?? exH.logoLink, '/'),
        layout: {
          preset: ALLOWED_LAYOUT_PRESETS.has(inLayout.preset) ? inLayout.preset : (exLayout.preset || 'classic'),
          elementOrder: ALLOWED_ELEMENT_ORDERS.has(inLayout.elementOrder) ? inLayout.elementOrder : (exLayout.elementOrder || 'logo_menu_cta'),
          logoAlign: ALLOWED_ALIGN.has(inLayout.logoAlign) ? inLayout.logoAlign : (exLayout.logoAlign || 'left'),
          menuAlign: ALLOWED_ALIGN.has(inLayout.menuAlign) ? inLayout.menuAlign : (exLayout.menuAlign || 'center'),
          menuTextAlign: ALLOWED_ALIGN.has(inLayout.menuTextAlign) ? inLayout.menuTextAlign : (exLayout.menuTextAlign || 'center'),
          ctaAlign: ALLOWED_ALIGN.has(inLayout.ctaAlign) ? inLayout.ctaAlign : (exLayout.ctaAlign || 'right'),
          verticalAlign: ALLOWED_VALIGN.has(inLayout.verticalAlign) ? inLayout.verticalAlign : (exLayout.verticalAlign || 'center'),
          menuGap: clamp(inLayout.menuGap ?? exLayout.menuGap, 8, 56, 28),
          menuFontSize: clamp(inLayout.menuFontSize ?? exLayout.menuFontSize, 12, 18, 14),
          paddingY: clamp(inLayout.paddingY ?? exLayout.paddingY, 4, 32, 12),
          menuOffsetX: clamp(inLayout.menuOffsetX ?? exLayout.menuOffsetX, -200, 200, 0),
          logoOffsetX: clamp(inLayout.logoOffsetX ?? exLayout.logoOffsetX, -200, 200, 0),
          ctaOffsetX: clamp(inLayout.ctaOffsetX ?? exLayout.ctaOffsetX, -200, 200, 0),
        },
        showCta: Boolean(inH.showCta ?? exH.showCta ?? true),
        ctaLabel: sanitizeStr(inH.ctaLabel ?? exH.ctaLabel, 40, 'Book Free Counselling'),
        ctaAction: ALLOWED_CTA_ACTIONS.has(inH.ctaAction) ? inH.ctaAction : (exH.ctaAction || 'apply_modal'),
        ctaUrl: sanitizeUrl(inH.ctaUrl ?? exH.ctaUrl, '/contact.html'),
        ctaModalCourse: sanitizeStr(inH.ctaModalCourse ?? exH.ctaModalCourse, 80, 'Free Career Counselling'),
        mobileWhatsAppLabel: sanitizeStr(inH.mobileWhatsAppLabel ?? exH.mobileWhatsAppLabel, 40, 'WhatsApp Support'),
        navLinks,
      },
      footer: {
        enabled: Boolean(inF.enabled ?? exF.enabled ?? true),
        bgColor: sanitizeColor(inF.bgColor, exF.bgColor || '#050b1a'),
        textColor: sanitizeColor(inF.textColor, exF.textColor || '#cbd5e1'),
        accentColor: sanitizeColor(inF.accentColor, exF.accentColor || '#f95738'),
        logoUrl: sanitizeUrl(inF.logoUrl ?? exF.logoUrl, '/images/logo_white.png'),
        logoAlt: sanitizeStr(inF.logoAlt ?? exF.logoAlt, 80, 'WeLearn Academy'),
        description: sanitizeStr(inF.description ?? exF.description, 450, ''),
        showAffiliation: Boolean(inF.showAffiliation ?? exF.showAffiliation ?? true),
        affiliationTitle: sanitizeStr(inF.affiliationTitle ?? exF.affiliationTitle, 60, ''),
        affiliationCode: sanitizeStr(inF.affiliationCode ?? exF.affiliationCode, 60, ''),
        certificationText: sanitizeStr(inF.certificationText ?? exF.certificationText, 120, ''),
        columns,
        contact: {
          heading: sanitizeStr(inContact.heading ?? exContact.heading, 40, 'Connect'),
          phone: sanitizeStr(inContact.phone ?? exContact.phone, 40, ''),
          email: sanitizeStr(inContact.email ?? exContact.email, 120, ''),
          address: sanitizeStr(inContact.address ?? exContact.address, 240, ''),
          showWhatsAppBtn: Boolean(inContact.showWhatsAppBtn ?? exContact.showWhatsAppBtn ?? true),
          whatsappBtnLabel: sanitizeStr(inContact.whatsappBtnLabel ?? exContact.whatsappBtnLabel, 40, 'Chat on WhatsApp'),
          whatsappUrl: sanitizeUrl(inContact.whatsappUrl ?? exContact.whatsappUrl, 'https://wa.me/918100492454'),
        },
        socials,
        buttons: {
          showSignIn: Boolean(inBtns.showSignIn ?? exBtns.showSignIn ?? true),
          signInLabel: sanitizeStr(inBtns.signInLabel ?? exBtns.signInLabel, 30, 'Sign In'),
          signInAction: ALLOWED_SIGNIN_ACTIONS.has(inBtns.signInAction) ? inBtns.signInAction : (exBtns.signInAction || 'modal'),
          signInUrl: sanitizeUrl(inBtns.signInUrl ?? exBtns.signInUrl, '/admin'),
          showAdmission: Boolean(inBtns.showAdmission ?? exBtns.showAdmission ?? true),
          admissionLabel: sanitizeStr(inBtns.admissionLabel ?? exBtns.admissionLabel, 30, 'Admission'),
          admissionAction: ALLOWED_CTA_ACTIONS.has(inBtns.admissionAction) ? inBtns.admissionAction : (exBtns.admissionAction || 'apply_modal'),
          admissionUrl: sanitizeUrl(inBtns.admissionUrl ?? exBtns.admissionUrl, '/contact.html'),
        },
        showTagline: Boolean(inF.showTagline ?? exF.showTagline ?? true),
        taglineText: sanitizeStr(inF.taglineText ?? exF.taglineText, 160, ''),
        copyrightText: sanitizeStr(inF.copyrightText ?? exF.copyrightText, 240, ''),
        legalLinks,
      },
      updatedAt: new Date().toISOString(),
    };

    const dir = path.dirname(HF_JSON_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(HF_JSON_PATH)) createBackup('public/data/headerFooter.json');
    fs.writeFileSync(HF_JSON_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');

    const db = await createConnection();
    await logAudit(db, {
      user,
      action: 'UPDATE',
      entity_type: 'header_footer',
      entity_id: 'headerFooter',
      summary: `Updated global Header & Footer (${navLinks.length} nav links, ${columns.length} footer columns)`,
    });

    return NextResponse.json({
      success: true,
      message: 'Header & Footer updated LIVE across all website pages!',
      data: updated,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
