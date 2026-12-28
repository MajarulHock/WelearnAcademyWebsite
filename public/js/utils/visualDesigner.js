/**
 * WeLearn Academy - Visual Designer Live Runtime Loader & Section Engine
 * Applies saved Backend → Frontend Designer overrides cleanly across every page,
 * and powers BOTH Element Click editing and full Section-Level Graphical Controls.
 */
(function () {
  const PAGE_KEY = (function () {
    const p = window.location.pathname || '/';
    if (p === '/' || p === '/index.html') return '/';
    if (p.startsWith('/courses')) return '/courses.html';
    if (p.startsWith('/course')) return '/course/data-analysis';
    if (p.startsWith('/contact')) return '/contact.html';
    return p;
  })();

  function applyOverrideToElement(el, patch) {
    if (!el || !patch) return;

    if (patch.text !== undefined && patch.text !== null) {
      if (el.children.length === 0 || el.dataset.wlTextMode === 'force') {
        el.textContent = patch.text;
      } else {
        let updated = false;
        for (const node of el.childNodes) {
          if (node.nodeType === 3 && node.textContent.trim().length > 0) {
            node.textContent = patch.text;
            updated = true;
            break;
          }
        }
        if (!updated) {
          // If it's a button/link with nested span, try first span with text
          const span = el.querySelector('span');
          if (span && span.children.length === 0) {
            span.textContent = patch.text;
          } else {
            el.textContent = patch.text;
          }
        }
      }
    }

    if (patch.src && el.tagName === 'IMG') {
      el.setAttribute('src', patch.src);
    }
    if (patch.href && el.tagName === 'A') {
      el.setAttribute('href', patch.href);
    }

    if (patch.styles && typeof patch.styles === 'object') {
      for (const [prop, val] of Object.entries(patch.styles)) {
        if (val !== undefined && val !== null && val !== '') {
          el.style.setProperty(prop, String(val), 'important');
        }
      }
    }

    // Optional section-wide heading color override
    if (patch.headingColor) {
      el.querySelectorAll('h1, h2, h3, h4').forEach((h) => {
        h.style.setProperty('color', patch.headingColor, 'important');
      });
    }

    if (patch.hidden === true) {
      el.style.setProperty('display', 'none', 'important');
    } else if (patch.hidden === false) {
      el.style.removeProperty('display');
    }
  }

  function applyAllOverrides(data) {
    if (!data || !data.overrides) return;
    const pageOverrides = data.overrides[PAGE_KEY] || {};
    const globalOverrides = data.overrides['*'] || {};
    const merged = { ...globalOverrides, ...pageOverrides };

    for (const [selector, patch] of Object.entries(merged)) {
      try {
        document.querySelectorAll(selector).forEach((el) => applyOverrideToElement(el, patch));
      } catch (e) {
        /* ignore invalid selector */
      }
    }
  }

  async function loadSavedOverrides() {
    try {
      const res = await fetch('/data/visualOverrides.json?v=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      applyAllOverrides(data);
    } catch (e) {
      /* fail silently */
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadSavedOverrides);
  } else {
    loadSavedOverrides();
  }
  window.addEventListener('load', () => setTimeout(loadSavedOverrides, 400));

  // ---------- Inspector & Section Discovery ----------
  let inspectMode = false;
  let hoveredEl = null;
  let selectedEl = null;
  let highlightedSection = null;

  const styleId = 'wl-inspector-style';
  function ensureInspectorStyle() {
    if (document.getElementById(styleId)) return;
    const s = document.createElement('style');
    s.id = styleId;
    s.textContent = `
      .wl-inspect-hover { outline: 2px dashed #f95738 !important; outline-offset: 2px !important; cursor: pointer !important; }
      .wl-inspect-selected { outline: 3px solid #4f46e5 !important; outline-offset: 2px !important; }
      .wl-section-active { outline: 3px solid #f95738 !important; outline-offset: -3px !important; }
    `;
    document.head.appendChild(s);
  }

  function buildSelector(el) {
    if (!el || el === document.body || el === document.documentElement) return 'body';
    if (el.id) return '#' + CSS.escape(el.id);

    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body) {
      if (cur.id) {
        parts.unshift('#' + CSS.escape(cur.id));
        break;
      }
      const tag = cur.tagName.toLowerCase();
      const parent = cur.parentElement;
      if (!parent) {
        parts.unshift(tag);
        break;
      }
      const siblings = Array.from(parent.children).filter((c) => c.tagName === cur.tagName);
      if (siblings.length > 1) {
        parts.unshift(`${tag}:nth-of-type(${siblings.indexOf(cur) + 1})`);
      } else {
        parts.unshift(tag);
      }
      cur = parent;
    }
    return parts.join(' > ');
  }

  function getDirectText(el) {
    if (!el) return '';
    if (el.children.length === 0) return el.textContent.trim();
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim().length > 0) return n.textContent.trim();
    }
    const span = el.querySelector('span');
    if (span && span.children.length === 0 && span.textContent.trim()) return span.textContent.trim();
    return el.textContent.replace(/\s+/g, ' ').trim().slice(0, 180);
  }

  function rgbToHex(rgb) {
    if (!rgb || rgb === 'transparent' || rgb === 'rgba(0, 0, 0, 0)') return '';
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return '';
    return '#' + m.slice(0, 3).map((x) => Number(x).toString(16).padStart(2, '0')).join('');
  }

  function niceSectionLabel(el, index) {
    const tag = el.tagName.toLowerCase();
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').slice(0, 42);
    if (el.id) {
      return el.id.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 42);
    }
    if (tag === 'header') return 'Header / Navbar';
    if (tag === 'footer') return 'Footer';
    const heading = el.querySelector('h1, h2, h3');
    if (heading && heading.textContent.trim()) {
      return heading.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
    }
    return `${tag.toUpperCase()} Section ${index + 1}`;
  }

  function discoverSections() {
    const candidates = Array.from(document.querySelectorAll('body > header, body > nav, body > main > section, body > section, body > footer, header, section, footer'));
    const unique = [];
    const seen = new Set();

    for (const el of candidates) {
      if (seen.has(el)) continue;
      // Skip tiny nested sections inside another already-captured section
      const insideSection = unique.some((u) => u.contains(el) && el.tagName.toLowerCase() === 'section');
      if (insideSection) continue;
      seen.add(el);
      unique.push(el);
    }

    return unique.map((el, idx) => {
      const cs = window.getComputedStyle(el);
      return {
        selector: buildSelector(el),
        tag: el.tagName.toLowerCase(),
        label: niceSectionLabel(el, idx),
        hidden: cs.display === 'none',
        counts: {
          headings: el.querySelectorAll('h1, h2, h3, h4').length,
          texts: el.querySelectorAll('p').length,
          buttons: el.querySelectorAll('a, button').length,
          images: el.querySelectorAll('img').length,
        },
      };
    });
  }

  function serializeSectionDetail(selector) {
    let el;
    try {
      el = document.querySelector(selector);
    } catch {
      return null;
    }
    if (!el) return null;

    if (highlightedSection) highlightedSection.classList.remove('wl-section-active');
    highlightedSection = el;
    highlightedSection.classList.add('wl-section-active');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const cs = window.getComputedStyle(el);
    const items = [];

    // Headings (limit 16 per section for snappy UI)
    Array.from(el.querySelectorAll('h1, h2, h3, h4')).slice(0, 16).forEach((node) => {
      const txt = getDirectText(node);
      if (!txt) return;
      const ncs = window.getComputedStyle(node);
      items.push({
        kind: 'heading',
        tag: node.tagName.toLowerCase(),
        selector: buildSelector(node),
        text: txt,
        color: rgbToHex(ncs.color),
        fontSize: parseInt(ncs.fontSize, 10) || '',
        hidden: ncs.display === 'none',
      });
    });

    // Paragraphs (limit 20)
    Array.from(el.querySelectorAll('p')).slice(0, 20).forEach((node) => {
      const txt = getDirectText(node);
      if (!txt) return;
      const ncs = window.getComputedStyle(node);
      items.push({
        kind: 'text',
        tag: 'p',
        selector: buildSelector(node),
        text: txt,
        color: rgbToHex(ncs.color),
        fontSize: parseInt(ncs.fontSize, 10) || '',
        hidden: ncs.display === 'none',
      });
    });

    // Buttons & primary links (limit 20)
    Array.from(el.querySelectorAll('button, a')).slice(0, 20).forEach((node) => {
      const txt = getDirectText(node);
      if (!txt || txt.length > 60) return;
      const ncs = window.getComputedStyle(node);
      items.push({
        kind: 'button',
        tag: node.tagName.toLowerCase(),
        selector: buildSelector(node),
        text: txt,
        href: node.tagName === 'A' ? node.getAttribute('href') || '' : '',
        color: rgbToHex(ncs.color),
        backgroundColor: rgbToHex(ncs.backgroundColor),
        hidden: ncs.display === 'none',
      });
    });

    // Images (limit 20)
    Array.from(el.querySelectorAll('img')).slice(0, 20).forEach((node) => {
      const ncs = window.getComputedStyle(node);
      items.push({
        kind: 'image',
        tag: 'img',
        selector: buildSelector(node),
        src: node.getAttribute('src') || '',
        alt: node.getAttribute('alt') || 'Image',
        hidden: ncs.display === 'none',
      });
    });

    return {
      selector,
      tag: el.tagName.toLowerCase(),
      label: niceSectionLabel(el, 0),
      styles: {
        backgroundColor: rgbToHex(cs.backgroundColor),
        color: rgbToHex(cs.color),
        paddingTop: parseInt(cs.paddingTop, 10) || 0,
        paddingBottom: parseInt(cs.paddingBottom, 10) || 0,
        paddingLeft: parseInt(cs.paddingLeft, 10) || 0,
        paddingRight: parseInt(cs.paddingRight, 10) || 0,
        borderRadius: parseInt(cs.borderRadius, 10) || 0,
        minHeight: parseInt(cs.minHeight, 10) || 0,
        opacity: Number(cs.opacity ?? 1),
        textAlign: cs.textAlign === 'start' ? 'left' : cs.textAlign || 'left',
        hidden: cs.display === 'none',
      },
      items,
    };
  }

  document.addEventListener('mouseover', (e) => {
    if (!inspectMode) return;
    if (hoveredEl) hoveredEl.classList.remove('wl-inspect-hover');
    hoveredEl = e.target;
    if (hoveredEl && hoveredEl !== document.body && hoveredEl !== document.documentElement) {
      hoveredEl.classList.add('wl-inspect-hover');
    }
  }, true);

  document.addEventListener('click', (e) => {
    if (!inspectMode) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.target;
    if (!target || target === document.body || target === document.documentElement) return;

    if (selectedEl) selectedEl.classList.remove('wl-inspect-selected');
    selectedEl = target;
    selectedEl.classList.remove('wl-inspect-hover');
    selectedEl.classList.add('wl-inspect-selected');

    const cs = window.getComputedStyle(target);
    window.parent.postMessage({
      type: 'WL_ELEMENT_SELECTED',
      payload: {
        page: PAGE_KEY,
        selector: buildSelector(target),
        tag: target.tagName.toLowerCase(),
        text: getDirectText(target),
        src: target.tagName === 'IMG' ? target.getAttribute('src') || '' : '',
        href: target.tagName === 'A' ? target.getAttribute('href') || '' : '',
        color: rgbToHex(cs.color),
        backgroundColor: rgbToHex(cs.backgroundColor),
        fontSize: parseInt(cs.fontSize, 10) || '',
        fontWeight: cs.fontWeight || '',
        borderRadius: parseInt(cs.borderRadius, 10) || '',
        padding: cs.padding || '',
        hidden: cs.display === 'none',
      },
    }, '*');
  }, true);

  window.addEventListener('message', (e) => {
    const msg = e.data;
    if (!msg || typeof msg !== 'object') return;
    ensureInspectorStyle();

    if (msg.type === 'WL_SET_INSPECT') {
      inspectMode = Boolean(msg.enabled);
      if (!inspectMode) {
        if (hoveredEl) hoveredEl.classList.remove('wl-inspect-hover');
        if (selectedEl) selectedEl.classList.remove('wl-inspect-selected');
      }
    } else if (msg.type === 'WL_LIST_SECTIONS') {
      window.parent.postMessage({
        type: 'WL_SECTIONS_LIST',
        page: PAGE_KEY,
        sections: discoverSections(),
      }, '*');
    } else if (msg.type === 'WL_SELECT_SECTION' && msg.selector) {
      const detail = serializeSectionDetail(msg.selector);
      window.parent.postMessage({
        type: 'WL_SECTION_DETAIL',
        page: PAGE_KEY,
        detail,
      }, '*');
    } else if (msg.type === 'WL_CLEAR_HIGHLIGHT') {
      if (highlightedSection) highlightedSection.classList.remove('wl-section-active');
      highlightedSection = null;
    } else if (msg.type === 'WL_PREVIEW_OVERRIDE' && msg.selector && msg.patch) {
      try {
        document.querySelectorAll(msg.selector).forEach((el) => applyOverrideToElement(el, msg.patch));
      } catch (err) {
        /* ignore */
      }
    } else if (msg.type === 'WL_RELOAD_OVERRIDES') {
      loadSavedOverrides();
    }
  });
})();
