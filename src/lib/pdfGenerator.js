/**
 * Zero-dependency, multi-page A4 PDF 1.4 generator for WeLearn Academy Course Syllabi.
 * Works identically on Windows, Linux, Docker, and Next.js Turbopack without native font files.
 */

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN_X = 44;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_Y = PAGE_H - 48;
const BOTTOM_Y = 58;

// RGB helpers (0..1)
const COLORS = {
  navy: [0.039, 0.067, 0.157], // #0a1128
  orange: [0.976, 0.341, 0.220], // #f95738
  amber: [0.851, 0.569, 0.071], // #d99112
  slate900: [0.059, 0.090, 0.165],
  slate700: [0.200, 0.255, 0.333],
  slate500: [0.392, 0.455, 0.545],
  slate200: [0.886, 0.910, 0.941],
  slate100: [0.945, 0.961, 0.976],
  slate50: [0.973, 0.980, 0.988],
  orangeTint: [1.0, 0.949, 0.933],
  green: [0.086, 0.639, 0.290],
  white: [1, 1, 1],
};

function sanitizeText(raw) {
  return String(raw ?? '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u2192\u2794\u279C]/g, '->')
    .replace(/[\u2713\u2714]/g, '*')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfString(str) {
  return sanitizeText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Rough-but-accurate average width estimate for standard PDF Helvetica / Helvetica-Bold
 * so wrapped lines stay neatly within their column box.
 */
function estimateTextWidth(text, fontSize, isBold = false) {
  const s = sanitizeText(text);
  let units = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if ('ilI.,:;!\'|'.includes(ch)) units += 0.28;
    else if ('fjrt()[]'.includes(ch)) units += 0.34;
    else if ('mwMW@'.includes(ch)) units += 0.86;
    else if (ch >= 'A' && ch <= 'Z') units += 0.68;
    else if (ch === ' ') units += 0.28;
    else units += 0.54;
  }
  return units * fontSize * (isBold ? 1.07 : 1.0);
}

function wrapText(text, maxWidth, fontSize, isBold = false) {
  const clean = sanitizeText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, isBold) <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

class PdfDoc {
  constructor() {
    this.pages = [];
    this.current = [];
    this.y = TOP_Y;
  }

  newPage() {
    if (this.current.length > 0) this.pages.push(this.current);
    this.current = [];
    this.y = TOP_Y;
  }

  ensureSpace(heightNeeded) {
    if (this.y - heightNeeded < BOTTOM_Y) {
      this.newPage();
      return true;
    }
    return false;
  }

  rect(x, y, w, h, fillRgb = null, strokeRgb = null, lineWidth = 0.75) {
    const ops = ['q'];
    if (fillRgb) ops.push(`${fillRgb.map((n) => n.toFixed(3)).join(' ')} rg`);
    if (strokeRgb) {
      ops.push(`${strokeRgb.map((n) => n.toFixed(3)).join(' ')} RG`);
      ops.push(`${lineWidth.toFixed(2)} w`);
    }
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    if (fillRgb && strokeRgb) ops.push('B');
    else if (fillRgb) ops.push('f');
    else if (strokeRgb) ops.push('S');
    ops.push('Q');
    this.current.push(ops.join(' '));
  }

  text(str, x, y, { size = 10, bold = false, color = COLORS.slate900 } = {}) {
    const fontKey = bold ? 'F2' : 'F1';
    this.current.push(
      `BT /${fontKey} ${size.toFixed(2)} Tf ${color.map((n) => n.toFixed(3)).join(' ')} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfString(str)}) Tj ET`
    );
  }

  line(x1, y1, x2, y2, strokeRgb = COLORS.slate200, width = 0.75) {
    this.current.push(
      `q ${strokeRgb.map((n) => n.toFixed(3)).join(' ')} RG ${width.toFixed(2)} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`
    );
  }

  sectionHeading(label) {
    this.ensureSpace(46);
    this.y -= 10;
    this.rect(MARGIN_X, this.y - 2, 4, 15, COLORS.orange);
    this.text(label.toUpperCase(), MARGIN_X + 12, this.y + 1, {
      size: 11,
      bold: true,
      color: COLORS.navy,
    });
    this.y -= 9;
    this.line(MARGIN_X, this.y, PAGE_W - MARGIN_X, this.y, COLORS.slate200, 0.75);
    this.y -= 14;
  }

  toBuffer(footerInfo) {
    if (this.current.length > 0) this.pages.push(this.current);
    const totalPages = this.pages.length;

    // Stamp running footer & top accent strip on pages 2..N
    for (let i = 0; i < totalPages; i++) {
      const cmds = this.pages[i];
      if (i > 0) {
        cmds.push(
          `q ${COLORS.navy.map((n) => n.toFixed(3)).join(' ')} rg 0 ${(PAGE_H - 10).toFixed(2)} ${PAGE_W.toFixed(2)} 10 re f Q`
        );
        cmds.push(
          `q ${COLORS.orange.map((n) => n.toFixed(3)).join(' ')} rg 0 ${(PAGE_H - 13).toFixed(2)} ${PAGE_W.toFixed(2)} 3 re f Q`
        );
      }

      const fy = 28;
      cmds.push(
        `q ${COLORS.slate200.map((n) => n.toFixed(3)).join(' ')} RG 0.6 w ${MARGIN_X.toFixed(2)} ${(fy + 14).toFixed(2)} m ${(PAGE_W - MARGIN_X).toFixed(2)} ${(fy + 14).toFixed(2)} l S Q`
      );
      const leftText = `WeLearn Academy  |  ${footerInfo.phone}  |  WhatsApp: ${footerInfo.whatsapp}  |  ${footerInfo.email}`;
      cmds.push(
        `BT /F1 7.50 Tf ${COLORS.slate500.map((n) => n.toFixed(3)).join(' ')} rg 1 0 0 1 ${MARGIN_X.toFixed(2)} ${fy.toFixed(2)} Tm (${escapePdfString(leftText)}) Tj ET`
      );
      const pageLabel = `Page ${i + 1} of ${totalPages}`;
      const labelW = estimateTextWidth(pageLabel, 7.5, true);
      cmds.push(
        `BT /F2 7.50 Tf ${COLORS.navy.map((n) => n.toFixed(3)).join(' ')} rg 1 0 0 1 ${(PAGE_W - MARGIN_X - labelW).toFixed(2)} ${fy.toFixed(2)} Tm (${escapePdfString(pageLabel)}) Tj ET`
      );
    }

    // Build PDF object table
    const objects = [];
    const addObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObj(''); // placeholder 1
    const pagesId = addObj(''); // placeholder 2
    const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pageIds = [];
    for (const pageCmds of this.pages) {
      const stream = pageCmds.join('\n');
      const contentId = addObj(
        `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`
      );
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    }

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`;

    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(Buffer.byteLength(pdf, 'latin1'));
      pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    }

    const xrefOffset = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return Buffer.from(pdf, 'latin1');
  }
}

export function buildCourseSyllabusPdf(course, contact = {}) {
  const doc = new PdfDoc();
  const title = course.title || 'Course Syllabus';
  const category = course.category || 'Professional Program';
  const badge = course.badge || 'PRO TRACK';
  const duration = course.details?.duration || course.duration || 'Flexible';
  const mode = course.mode || 'Offline / Hybrid (1:1 PC Lab)';
  const eligibility = course.details?.eligibility || '10th / 12th / Graduates';
  const salary = course.salary_range || course.salaryRange || 'Industry Competitive';
  const overview =
    course.heroSubtitle ||
    course.shortDesc ||
    course.description ||
    'Industry-aligned training program with 1:1 dedicated PC lab sessions and placement support.';

  const footerInfo = {
    phone: contact.phone || '+91 6291124527',
    whatsapp: contact.whatsappDisplay || '+91 8100492454',
    email: contact.email || 'welearnacademyofficial@gmail.com',
  };

  // ==================== HEADER BANNER ====================
  const bannerH = 148;
  const bannerY = PAGE_H - bannerH;
  doc.rect(0, bannerY, PAGE_W, bannerH, COLORS.navy);
  doc.rect(0, bannerY - 4, PAGE_W, 4, COLORS.orange);

  doc.text('WELEARN ACADEMY', MARGIN_X, PAGE_H - 36, { size: 12, bold: true, color: COLORS.white });
  doc.text(
    'OFFICIAL COURSE SYLLABUS  |  E-MAX INDIA (EMAX/EK91131)  |  ISO 9001:2015 CERTIFIED',
    MARGIN_X,
    PAGE_H - 50,
    { size: 7.5, bold: false, color: [0.75, 0.80, 0.88] }
  );

  // Category pill
  const catLabel = `${category.toUpperCase()}  |  ${badge.toUpperCase()}`;
  const pillW = Math.min(CONTENT_W, estimateTextWidth(catLabel, 7.5, true) + 18);
  doc.rect(MARGIN_X, PAGE_H - 76, pillW, 17, COLORS.orange);
  doc.text(catLabel, MARGIN_X + 9, PAGE_H - 70.5, { size: 7.5, bold: true, color: COLORS.white });

  // Course Title (wrapped max 2 lines)
  const titleLines = wrapText(title, CONTENT_W, 19, true).slice(0, 2);
  let ty = PAGE_H - 103;
  for (const tl of titleLines) {
    doc.text(tl, MARGIN_X, ty, { size: 19, bold: true, color: COLORS.white });
    ty -= 23;
  }

  doc.y = bannerY - 22;

  // ==================== OVERVIEW & KEY INFO BOX ====================
  const overviewLines = wrapText(overview, CONTENT_W - 24, 9.5, false);
  const overviewBoxH = 26 + overviewLines.length * 13.5;
  doc.rect(MARGIN_X, doc.y - overviewBoxH, CONTENT_W, overviewBoxH, COLORS.slate50, COLORS.slate200);
  doc.text('PROGRAM OVERVIEW', MARGIN_X + 12, doc.y - 16, {
    size: 8,
    bold: true,
    color: COLORS.orange,
  });
  let oy = doc.y - 31;
  for (const ol of overviewLines) {
    doc.text(ol, MARGIN_X + 12, oy, { size: 9.5, color: COLORS.slate700 });
    oy -= 13.5;
  }
  doc.y -= overviewBoxH + 14;

  // Key Facts 4-Column Strip
  const facts = [
    { label: 'DURATION', value: duration },
    { label: 'TRAINING MODE', value: mode },
    { label: 'ELIGIBILITY', value: eligibility },
    { label: 'SALARY / OUTCOME', value: salary },
  ];
  const factGap = 8;
  const factW = (CONTENT_W - factGap * 3) / 4;
  const factH = 44;
  facts.forEach((f, idx) => {
    const fx = MARGIN_X + idx * (factW + factGap);
    doc.rect(fx, doc.y - factH, factW, factH, COLORS.white, COLORS.slate200);
    doc.rect(fx, doc.y - 3, factW, 3, idx === 0 ? COLORS.orange : COLORS.navy);
    doc.text(f.label, fx + 8, doc.y - 16, { size: 6.5, bold: true, color: COLORS.slate500 });
    const valLines = wrapText(f.value, factW - 16, 8.2, true).slice(0, 2);
    let vy = doc.y - 29;
    for (const vl of valLines) {
      doc.text(vl, fx + 8, vy, { size: 8.2, bold: true, color: COLORS.navy });
      vy -= 10;
    }
  });
  doc.y -= factH + 12;

  // ==================== WHY THIS COURSE ====================
  const whyList = Array.isArray(course.whyThisCourse) ? course.whyThisCourse : [];
  if (whyList.length > 0) {
    doc.sectionHeading('Why Choose This Program');
    for (const w of whyList) {
      const descLines = wrapText(w.desc || '', CONTENT_W - 22, 8.8, false);
      const blockH = 16 + descLines.length * 12;
      doc.ensureSpace(blockH + 4);
      doc.rect(MARGIN_X + 2, doc.y - 6, 5, 5, COLORS.orange);
      doc.text(w.title || 'Highlight', MARGIN_X + 14, doc.y - 7, {
        size: 9.5,
        bold: true,
        color: COLORS.navy,
      });
      let dy = doc.y - 19;
      for (const dl of descLines) {
        doc.text(dl, MARGIN_X + 14, dy, { size: 8.8, color: COLORS.slate700 });
        dy -= 12;
      }
      doc.y -= blockH + 4;
    }
  }

  // ==================== DETAILED CURRICULUM ====================
  let curriculum = Array.isArray(course.curriculum) ? course.curriculum : [];
  if (curriculum.length === 0 && course.topics) {
    const topicItems = String(course.topics)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (topicItems.length > 0) {
      curriculum = [{ module: 'Core Syllabus', title: 'Complete Program Topics', topics: topicItems }];
    }
  }

  if (curriculum.length > 0) {
    doc.sectionHeading('Detailed Course Curriculum & Modules');
    curriculum.forEach((mod, idx) => {
      const topics = Array.isArray(mod.topics) ? mod.topics : [];
      const wrappedTopics = topics.map((t) => wrapText(t, CONTENT_W - 38, 8.8, false));
      const totalTopicLines = wrappedTopics.reduce((sum, lines) => sum + lines.length, 0);
      const headerH = 28;
      const bodyH = totalTopicLines * 12.2 + topics.length * 2.5 + 10;
      const totalH = headerH + bodyH;

      // Move to new page if entire module won't fit nicely (and isn't taller than a page)
      if (totalH < PAGE_H - 150) {
        doc.ensureSpace(totalH + 8);
      } else {
        doc.ensureSpace(64);
      }

      // Module header strip
      doc.rect(MARGIN_X, doc.y - headerH, CONTENT_W, headerH, COLORS.navy);
      doc.rect(MARGIN_X, doc.y - headerH, 5, headerH, COLORS.orange);
      const modTag = (mod.module || `Module ${idx + 1}`).toUpperCase();
      doc.text(`${modTag}  -  ${mod.title || 'Core Topics'}`, MARGIN_X + 14, doc.y - 17.5, {
        size: 9.8,
        bold: true,
        color: COLORS.white,
      });
      doc.y -= headerH + 8;

      // Topics inside light box
      for (let ti = 0; ti < wrappedTopics.length; ti++) {
        const lines = wrappedTopics[ti];
        const rowH = lines.length * 12.2 + 2.5;
        if (doc.y - rowH < BOTTOM_Y) {
          doc.newPage();
          doc.rect(MARGIN_X, doc.y - 20, CONTENT_W, 20, COLORS.slate100, COLORS.slate200);
          doc.text(`${modTag} (cont.)  -  ${mod.title || ''}`, MARGIN_X + 10, doc.y - 13, {
            size: 8.5,
            bold: true,
            color: COLORS.navy,
          });
          doc.y -= 28;
        }
        doc.rect(MARGIN_X + 10, doc.y - 5.5, 4.5, 4.5, COLORS.green);
        let ty2 = doc.y - 7;
        for (const tl of lines) {
          doc.text(tl, MARGIN_X + 22, ty2, { size: 8.8, color: COLORS.slate700 });
          ty2 -= 12.2;
        }
        doc.y -= rowH;
      }

      doc.y -= 10;
    });
  }

  // ==================== TOOLS & TECHNOLOGIES ====================
  const tools = Array.isArray(course.tools) ? course.tools : [];
  if (tools.length > 0) {
    doc.sectionHeading('Tools & Technologies Covered');
    const cols = 3;
    const colGap = 8;
    const colW = (CONTENT_W - colGap * (cols - 1)) / cols;
    for (let i = 0; i < tools.length; i += cols) {
      doc.ensureSpace(26);
      const row = tools.slice(i, i + cols);
      row.forEach((tool, ci) => {
        const tx = MARGIN_X + ci * (colW + colGap);
        doc.rect(tx, doc.y - 20, colW, 20, COLORS.orangeTint, COLORS.slate200);
        const label = wrapText(tool, colW - 14, 8.2, true)[0] || String(tool);
        doc.text(label, tx + 8, doc.y - 13, { size: 8.2, bold: true, color: COLORS.navy });
      });
      doc.y -= 26;
    }
    doc.y -= 4;
  }

  // ==================== HANDS-ON PROJECTS ====================
  const projects = Array.isArray(course.projects) ? course.projects : [];
  if (projects.length > 0) {
    doc.sectionHeading('Hands-On Projects & Capstone Work');
    projects.forEach((p, idx) => {
      const pTitle = typeof p === 'string' ? p : p.title || `Project ${idx + 1}`;
      const pDesc = typeof p === 'string' ? '' : p.desc || p.description || '';
      const descLines = pDesc ? wrapText(pDesc, CONTENT_W - 24, 8.6, false) : [];
      const h = 15 + descLines.length * 11.8;
      doc.ensureSpace(h + 4);
      doc.text(`${idx + 1}. ${pTitle}`, MARGIN_X + 6, doc.y - 7, {
        size: 9.2,
        bold: true,
        color: COLORS.navy,
      });
      let py = doc.y - 19;
      for (const pl of descLines) {
        doc.text(pl, MARGIN_X + 16, py, { size: 8.6, color: COLORS.slate700 });
        py -= 11.8;
      }
      doc.y -= h + 4;
    });
  }

  // ==================== CAREER OUTCOMES ====================
  const careers = Array.isArray(course.careerOutcomes) ? course.careerOutcomes : [];
  if (careers.length > 0) {
    doc.sectionHeading('Career Outcomes & Job Roles');
    const cols = 2;
    const colGap = 12;
    const colW = (CONTENT_W - colGap) / cols;
    for (let i = 0; i < careers.length; i += cols) {
      doc.ensureSpace(22);
      const row = careers.slice(i, i + cols);
      row.forEach((c, ci) => {
        const label = typeof c === 'string' ? c : c.role || c.title || '';
        const cx = MARGIN_X + ci * (colW + colGap);
        doc.rect(cx, doc.y - 6, 4.5, 4.5, COLORS.orange);
        const line = wrapText(label, colW - 14, 8.9, true)[0] || '';
        doc.text(line, cx + 10, doc.y - 7, { size: 8.9, bold: true, color: COLORS.slate700 });
      });
      doc.y -= 17;
    }
    doc.y -= 4;
  }

  // ==================== INCLUDED ADD-ONS ====================
  const addOns = Array.isArray(course.addOns) ? course.addOns : [];
  if (addOns.length > 0) {
    doc.sectionHeading('Included Benefits & Add-Ons');
    for (const a of addOns) {
      const text = typeof a === 'string' ? a : `${a.title || ''}${a.desc ? ': ' + a.desc : ''}`;
      const lines = wrapText(text, CONTENT_W - 22, 8.7, false);
      doc.ensureSpace(lines.length * 12 + 4);
      doc.rect(MARGIN_X + 2, doc.y - 5.5, 4.5, 4.5, COLORS.green);
      let ay = doc.y - 7;
      for (const l of lines) {
        doc.text(l, MARGIN_X + 14, ay, { size: 8.7, color: COLORS.slate700 });
        ay -= 12;
      }
      doc.y -= lines.length * 12 + 3;
    }
  }

  // ==================== ADMISSIONS CTA BOX ====================
  doc.ensureSpace(84);
  doc.y -= 12;
  const ctaH = 68;
  doc.rect(MARGIN_X, doc.y - ctaH, CONTENT_W, ctaH, COLORS.navy);
  doc.rect(MARGIN_X, doc.y - ctaH, 5, ctaH, COLORS.orange);
  doc.text('READY TO ENROLL? BOOK A FREE 1:1 LAB DEMO SESSION', MARGIN_X + 16, doc.y - 20, {
    size: 10.5,
    bold: true,
    color: COLORS.white,
  });
  const addr = contact.address || 'Top Floor, Mitra Market, Amtala, Bishnupur, West Bengal 743503';
  doc.text(addr, MARGIN_X + 16, doc.y - 36, { size: 8.2, color: [0.80, 0.84, 0.90] });
  doc.text(
    `Call: ${footerInfo.phone}   |   WhatsApp: ${footerInfo.whatsapp}   |   Email: ${footerInfo.email}`,
    MARGIN_X + 16,
    doc.y - 51,
    { size: 8.5, bold: true, color: [1, 0.82, 0.45] }
  );

  return doc.toBuffer(footerInfo);
}
