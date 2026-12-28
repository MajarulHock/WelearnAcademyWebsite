/**
 * WeLearn Academy - Global Header & Footer Live Hydration
 * Driven dynamically from /data/headerFooter.json (managed in /admin/header-footer).
 * Applies across Home, Courses, Course Detail, and Contact pages.
 */
(function () {
  if (window.__wlHeaderFooterInitialized) return;
  window.__wlHeaderFooterInitialized = true;

  const WA_SVG = (cls = 'w-4 h-4 shrink-0') =>
    `<svg class="${cls}" width="16" height="16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 2.667C8.65 2.667 2.667 8.65 2.667 16.004c0 2.348.613 4.642 1.778 6.663L2.667 29.333l6.835-1.792a13.28 13.28 0 0 0 6.502 1.696h.006c7.352 0 13.333-5.983 13.333-13.336 0-3.562-1.387-6.912-3.905-9.43a13.24 13.24 0 0 0-9.434-3.804Zm0 24.318h-.005a11.05 11.05 0 0 1-5.635-1.543l-.404-.24-4.057 1.064 1.083-3.956-.263-.418a11.033 11.033 0 0 1-1.693-5.888c0-6.103 4.966-11.069 11.074-11.069 2.957 0 5.736 1.153 7.826 3.245a11 11 0 0 1 3.24 7.83c-.003 6.104-4.969 11.075-11.066 11.075Zm6.071-8.292c-.332-.166-1.967-.97-2.272-1.082-.305-.11-.527-.166-.749.167-.222.332-.86 1.082-1.054 1.304-.194.222-.388.25-.72.083-.333-.166-1.404-.518-2.675-1.65-.989-.881-1.656-1.97-1.85-2.303-.194-.332-.02-.512.145-.677.15-.149.333-.388.499-.582.167-.194.222-.333.333-.555.111-.222.055-.416-.028-.582-.083-.166-.749-1.803-1.026-2.469-.27-.649-.544-.561-.749-.571a13.4 13.4 0 0 0-.638-.011c-.222 0-.582.083-.887.416s-1.165 1.138-1.165 2.775 1.193 3.218 1.359 3.44c.166.222 2.348 3.584 5.687 5.026.794.343 1.414.548 1.897.701.797.253 1.523.217 2.096.132.639-.096 1.967-.804 2.244-1.581.278-.777.278-1.442.194-1.581-.083-.138-.305-.222-.637-.388Z"/></svg>`;

  const SOCIAL_SVGS = {
    linkedin: '<svg class="w-4 h-4 fill-current" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0-.02-3.34 1.67 1.67 0 0 0 .02 3.34M7.86 18.5V10.13H5.07V18.5h2.79Z"/></svg>',
    instagram: '<svg class="w-4 h-4" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
    youtube: '<svg class="w-4 h-4 fill-current" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    facebook: '<svg class="w-4 h-4 fill-current" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
    twitter: '<svg class="w-4 h-4 fill-current" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    whatsapp: WA_SVG('w-4 h-4'),
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw, fallback = '#') {
    const val = String(raw || '').trim();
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

  function safeColor(raw, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(String(raw || '').trim()) ? raw.trim() : fallback;
  }

  function isHomePath() {
    const p = (window.location.pathname || '/').toLowerCase();
    return p === '/' || p.endsWith('/index.html');
  }

  function isLinkActive(item) {
    const p = (window.location.pathname || '/').toLowerCase();
    const href = (item.href || '').toLowerCase();
    if (isHomePath()) {
      return href === '/' || href === '#' || item.spySection === '#hero';
    }
    if (p.startsWith('/course')) {
      return href.includes('/courses') || href.includes('/course.html');
    }
    if (p.startsWith('/contact')) {
      return href.includes('/contact');
    }
    if (p.startsWith('/gallery')) {
      return href.includes('/gallery');
    }
    if (p.startsWith('/social')) {
      return href.includes('/social');
    }
    return false;
  }

  function renderHeader(cfg) {
    const h = cfg.header;
    if (!h) return;

    const navbar = document.getElementById('main-nav');
    if (!navbar) return;

    // 1. Top announcement bar (element directly before #main-nav)
    const topBar = h.topBar || {};
    const prevEl = navbar.previousElementSibling;
    if (prevEl && prevEl.tagName === 'DIV') {
      if (topBar.enabled === false) {
        prevEl.style.display = 'none';
      } else {
        prevEl.style.display = '';
        prevEl.style.backgroundColor = safeColor(topBar.bgColor, '#030712');
        prevEl.style.color = safeColor(topBar.textColor, '#cbd5e1');
        const badgeHtml =
          topBar.showBadge !== false && topBar.badgeText
            ? `<span class="bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider whitespace-nowrap shadow-sm animate-pulse shrink-0">${escapeHtml(topBar.badgeText)}</span>`
            : '';
        const textHtml =
          topBar.showFullText !== false && (topBar.fullText || topBar.mobileText)
            ? `<span class="text-[11px] sm:text-xs whitespace-nowrap" style="color: ${safeColor(topBar.textColor, '#cbd5e1')};">
                 <span class="sm:hidden">${escapeHtml(topBar.mobileText || topBar.fullText || '')}</span>
                 <span class="hidden sm:inline">${escapeHtml(topBar.fullText || '')}</span>
               </span>`
            : '';
        const waHtml =
          topBar.showWhatsApp !== false && topBar.whatsappLabel
            ? `<div class="hidden sm:flex items-center gap-4 text-xs shrink-0">
                 <a href="${escapeHtml(safeUrl(topBar.whatsappUrl, 'https://wa.me/918100492454'))}" target="_blank" rel="noopener noreferrer"
                    class="text-green-400 hover:text-green-300 flex items-center gap-1.5 font-semibold transition hover:scale-105">
                   ${WA_SVG('w-3.5 h-3.5 shrink-0')}
                   <span>${escapeHtml(topBar.whatsappLabel)}</span>
                 </a>
               </div>`
            : '';

        const topJustifyMap = {
          between: 'space-between',
          left: 'flex-start',
          center: 'center',
          right: 'flex-end',
          around: 'space-around',
        };
        const topJustify = topJustifyMap[topBar.alignment] || 'space-between';
        const topTextAlign = ['left', 'center', 'right'].includes(topBar.textAlign) ? topBar.textAlign : 'left';
        const topGap = Math.min(48, Math.max(4, Number(topBar.gap ?? 12)));
        const topPadY = Math.min(24, Math.max(4, Number(topBar.paddingY ?? 8)));
        const msgOrder = topBar.order === 'whatsapp_first' ? 2 : 1;
        const waOrder = topBar.order === 'whatsapp_first' ? 1 : 2;
        const textOffsetX = Math.min(200, Math.max(-200, Number(topBar.textOffsetX ?? 0)));
        const waOffsetX = Math.min(200, Math.max(-200, Number(topBar.whatsappOffsetX ?? 0)));
        const messageInner = topBar.badgePosition === 'after' ? `${textHtml}${badgeHtml}` : `${badgeHtml}${textHtml}`;

        prevEl.style.paddingTop = `${topPadY}px`;
        prevEl.style.paddingBottom = `${topPadY}px`;

        prevEl.innerHTML = `
          <div class="absolute inset-0 bg-[#030712]/50 backdrop-blur-[1px] pointer-events-none z-0"></div>
          <div class="container-custom relative z-10 flex flex-col md:flex-row items-center flex-wrap"
               style="justify-content: ${topJustify}; gap: ${topGap}px; text-align: ${topTextAlign};">
            ${messageInner ? `<div class="flex items-center gap-2 overflow-hidden min-w-0" style="order: ${msgOrder}; transform: translateX(${textOffsetX}px); justify-content: ${topTextAlign === 'center' ? 'center' : topTextAlign === 'right' ? 'flex-end' : 'flex-start'};">${messageInner}</div>` : ''}
            ${waHtml ? `<div style="order: ${waOrder}; transform: translateX(${waOffsetX}px);">${waHtml}</div>` : ''}
          </div>
        `;
      }
    }

    // 2. Main Navbar
    const home = isHomePath();
    navbar.style.backgroundColor = safeColor(h.bgColor, '#050a12');
    navbar.classList.toggle('sticky', h.sticky !== false);
    navbar.classList.toggle('top-0', h.sticky !== false);
    navbar.classList.toggle('relative', h.sticky === false);

    const logoH = Math.min(80, Math.max(24, Number(h.logoHeight) || 42));
    const logoHref = safeUrl(home && h.logoLink === '/' ? '#' : h.logoLink || '/', '/');
    const links = Array.isArray(h.navLinks) ? h.navLinks : [];

    const desktopNavHtml = links
      .map((item) => {
        const href = safeUrl(home ? (item.homeHref || item.href) : item.href, '/');
        const target = item.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
        const spyAttr = item.spySection ? ` data-spy-section="${escapeHtml(item.spySection)}"` : '';
        const activeCls = isLinkActive(item) ? ' wl-nav-active' : '';

        if (item.hasDropdown && Array.isArray(item.dropdownItems) && item.dropdownItems.length > 0) {
          const ddItems = item.dropdownItems
            .map((d) => {
              const dHref = safeUrl(d.href, '/courses.html');
              if (d.highlight) {
                return `<a href="${escapeHtml(dHref)}" class="block w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-orange-500/20 text-orange-400 transition mb-1 font-bold text-xs">➔ ${escapeHtml(d.label)}</a>`;
              }
              return `
                <a href="${escapeHtml(dHref)}" class="block w-full text-left p-2.5 rounded-xl hover:bg-white/10 transition group/item">
                  <div class="font-bold text-white text-xs group-hover/item:text-orange-400 transition">${escapeHtml(d.label)}</div>
                  ${d.subtitle ? `<div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(d.subtitle)}</div>` : ''}
                </a>
              `;
            })
            .join('');

          return `
            <div class="relative group py-2">
              <a href="${escapeHtml(href)}"${target}${spyAttr} class="wl-nav-link${activeCls} flex items-center gap-1">
                <span>${escapeHtml(item.label)}</span>
                <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform duration-300"></i>
              </a>
              <div style="text-align: left;" class="text-left absolute top-full left-0 w-80 bg-[#0a1128] rounded-2xl shadow-2xl border border-white/15 p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-3 group-hover:translate-y-0 z-[100]">
                ${ddItems}
              </div>
            </div>
          `;
        }

        return `<a href="${escapeHtml(href)}"${target}${spyAttr} class="wl-nav-link${activeCls} whitespace-nowrap">${escapeHtml(item.label)}</a>`;
      })
      .join('');

    let ctaHtml = '';
    if (h.showCta !== false && h.ctaLabel) {
      if (h.ctaAction === 'link') {
        ctaHtml = `
          <a href="${escapeHtml(safeUrl(h.ctaUrl, '/contact.html'))}" class="btn-primary text-xs font-bold shadow-glow tracking-wide px-5 py-2.5">
            <span>${escapeHtml(h.ctaLabel)}</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </a>`;
      } else {
        ctaHtml = `
          <button type="button" data-hf-cta class="btn-primary text-xs font-bold shadow-glow tracking-wide px-5 py-2.5 cursor-pointer">
            <span>${escapeHtml(h.ctaLabel)}</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>`;
      }
    }

    const layout = h.layout || {};
    const orderParts = String(layout.elementOrder || 'logo_menu_cta').split('_');
    const orderMap = {
      logo: Math.max(1, orderParts.indexOf('logo') + 1),
      menu: Math.max(1, orderParts.indexOf('menu') + 1),
      cta: Math.max(1, orderParts.indexOf('cta') + 1),
    };
    const justifyMap = { left: 'flex-start', center: 'center', right: 'flex-end' };
    const vAlignMap = { start: 'flex-start', center: 'center', end: 'flex-end' };
    const navPadY = Math.min(32, Math.max(4, Number(layout.paddingY ?? 12)));
    const menuGap = Math.min(56, Math.max(8, Number(layout.menuGap ?? 28)));
    const menuFontSize = Math.min(18, Math.max(12, Number(layout.menuFontSize ?? 14)));
    const menuTextAlign = ['left', 'center', 'right'].includes(layout.menuTextAlign) ? layout.menuTextAlign : 'center';
    const vAlign = vAlignMap[layout.verticalAlign] || 'center';
    const logoOffsetX = Math.min(200, Math.max(-200, Number(layout.logoOffsetX ?? 0)));
    const menuOffsetX = Math.min(200, Math.max(-200, Number(layout.menuOffsetX ?? 0)));
    const ctaOffsetX = Math.min(200, Math.max(-200, Number(layout.ctaOffsetX ?? 0)));
    const isStacked = layout.preset === 'centered_logo';

    const logoBlock = `
      <div class="flex shrink-0" style="order: ${orderMap.logo}; justify-content: ${justifyMap[layout.logoAlign] || 'flex-start'}; transform: translateX(${logoOffsetX}px); ${isStacked ? 'width: 100%;' : ''}">
        <a href="${escapeHtml(logoHref)}" class="flex items-center gap-3 group">
          <img src="${escapeHtml(safeUrl(h.logoUrl, '/images/logo_white.png'))}"
               alt="${escapeHtml(h.logoAlt || 'WeLearn Academy Logo')}"
               style="height: ${logoH}px; width: auto;"
               class="object-contain transition-all duration-300 group-hover:scale-105"
               onerror="this.src='/images/logo.png';" />
        </a>
      </div>`;

    const menuBlock = `
      <nav class="hidden lg:flex items-center font-semibold text-slate-300 ${isStacked ? 'w-full' : 'flex-1 min-w-0'}"
           style="order: ${orderMap.menu}; justify-content: ${justifyMap[layout.menuAlign] || 'center'}; gap: ${menuGap}px; font-size: ${menuFontSize}px; text-align: ${menuTextAlign}; transform: translateX(${menuOffsetX}px);">
        ${desktopNavHtml}
      </nav>`;

    const ctaBlock = `
      <div class="hidden sm:flex items-center shrink-0"
           style="order: ${orderMap.cta}; justify-content: ${justifyMap[layout.ctaAlign] || 'flex-end'}; transform: translateX(${ctaOffsetX}px);">
        ${ctaHtml}
      </div>`;

    navbar.innerHTML = `
      <div class="container-custom flex ${isStacked ? 'flex-col' : 'flex-row'} justify-between gap-4"
           style="padding-top: ${navPadY}px; padding-bottom: ${navPadY}px; align-items: ${isStacked ? 'stretch' : vAlign};">
        ${isStacked ? `<div class="flex items-center justify-between gap-4 w-full">${logoBlock}${ctaBlock}<button type="button" id="mobile-menu-toggle" class="lg:hidden p-2 text-slate-300 hover:text-orange-400 transition cursor-pointer" aria-label="Toggle Menu"><i data-lucide="menu" class="w-6 h-6"></i></button></div>${menuBlock}` : `${logoBlock}${menuBlock}${ctaBlock}<button type="button" id="mobile-menu-toggle" class="lg:hidden p-2 text-slate-300 hover:text-orange-400 transition cursor-pointer" style="order: 99;" aria-label="Toggle Menu"><i data-lucide="menu" class="w-6 h-6"></i></button>`}
      </div>
    `;

    // Bind CTA click
    navbar.querySelector('[data-hf-cta]')?.addEventListener('click', () => {
      if (h.ctaAction === 'demo_modal' && typeof window.openDemoModal === 'function') {
        window.openDemoModal();
      } else if (typeof window.openApplyModal === 'function') {
        window.openApplyModal(h.ctaModalCourse || 'Free Career Counselling');
      } else {
        window.location.href = safeUrl(h.ctaUrl, '/contact.html');
      }
    });

    // 3. Mobile Drawer
    const drawer = document.getElementById('mobile-drawer');
    if (drawer) {
      const mobileLinksHtml = links
        .map((item) => {
          const href = safeUrl(home ? (item.homeHref || item.href) : item.href, '/');
          const target = item.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
          const activeCls = isLinkActive(item) ? ' wl-mobile-nav-active text-orange-400' : '';
          return `<a href="${escapeHtml(href)}"${target} class="drawer-link wl-mobile-nav-link${activeCls} py-1 hover:text-orange-400 transition">${escapeHtml(item.label)}</a>`;
        })
        .join('');

      const mobileCtaHtml =
        h.showCta !== false && h.ctaLabel
          ? h.ctaAction === 'link'
            ? `<a href="${escapeHtml(safeUrl(h.ctaUrl, '/contact.html'))}" class="btn-primary w-full justify-center text-xs font-bold">${escapeHtml(h.ctaLabel)} ➔</a>`
            : `<button type="button" data-hf-mobile-cta class="btn-primary w-full justify-center text-xs font-bold cursor-pointer">${escapeHtml(h.ctaLabel)} ➔</button>`
          : '';

      const mobileWaUrl = safeUrl(topBar.whatsappUrl || cfg.footer?.contact?.whatsappUrl || 'https://wa.me/918100492454');
      const mobileWaHtml = `<a href="${escapeHtml(mobileWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp w-full justify-center text-xs">${WA_SVG('w-4 h-4 shrink-0')}<span>${escapeHtml(h.mobileWhatsAppLabel || 'WhatsApp Support')}</span></a>`;

      drawer.innerHTML = `
        <div class="w-72 bg-[#0a1128] border-l border-white/10 h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
          <div>
            <div class="flex items-center justify-between pb-6 border-b border-white/10">
              <img src="${escapeHtml(safeUrl(h.logoUrl, '/images/logo_white.png'))}" alt="${escapeHtml(h.logoAlt || 'Logo')}" class="h-8 w-auto object-contain" onerror="this.src='/images/logo.png';" />
              <button type="button" id="close-drawer" class="p-2 text-slate-400 hover:text-white cursor-pointer" aria-label="Close Menu">
                <i data-lucide="x" class="w-6 h-6"></i>
              </button>
            </div>
            <nav class="mt-6 flex flex-col gap-4 text-base font-semibold text-slate-200">
              ${mobileLinksHtml}
            </nav>
          </div>
          <div class="pt-6 border-t border-white/10 space-y-3">
            ${mobileCtaHtml}
            ${mobileWaHtml}
          </div>
        </div>
      `;

      const hideDrawer = () => {
        drawer.classList.add('hidden');
        document.body.style.overflow = '';
      };

      navbar.querySelector('#mobile-menu-toggle')?.addEventListener('click', () => {
        drawer.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      });
      drawer.querySelector('#close-drawer')?.addEventListener('click', hideDrawer);
      drawer.querySelectorAll('.drawer-link').forEach((link) => {
        link.addEventListener('click', hideDrawer);
      });
      drawer.querySelector('[data-hf-mobile-cta]')?.addEventListener('click', () => {
        hideDrawer();
        if (h.ctaAction === 'demo_modal' && typeof window.openDemoModal === 'function') {
          window.openDemoModal();
        } else if (typeof window.openApplyModal === 'function') {
          window.openApplyModal(h.ctaModalCourse || 'Free Career Counselling');
        } else {
          window.location.href = safeUrl(h.ctaUrl, '/contact.html');
        }
      });
    }
  }

  function renderFooter(cfg) {
    const f = cfg.footer;
    if (!f) return;

    const footerEl = document.querySelector('footer');
    if (!footerEl) return;

    if (f.enabled === false) {
      footerEl.style.display = 'none';
      return;
    }
    footerEl.style.display = '';

    const bg = safeColor(f.bgColor, '#050b1a');
    const textCol = safeColor(f.textColor, '#cbd5e1');
    const accent = safeColor(f.accentColor, '#f95738');
    footerEl.classList.add('wl-footer');
    footerEl.style.background = `linear-gradient(180deg, ${bg} 0%, #02050e 100%)`;
    footerEl.style.color = textCol;

    const CHEVRON_DOWN_SVG =
      '<svg class="wl-footer-col-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const CHEVRON_RIGHT_SVG =
      '<svg class="wl-footer-link-arrow w-3.5 h-3.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

    const cols = Array.isArray(f.columns) ? f.columns : [];
    const colsHtml = cols
      .slice(0, 3)
      .map((col, idx) => {
        const list = Array.isArray(col.links) ? col.links : [];
        const panelId = `wl-footer-panel-${idx}`;
        const linksHtml = list
          .map((l) => {
            const target = l.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
            return `<li><a href="${escapeHtml(safeUrl(l.href, '/'))}"${target} class="wl-footer-link-item hover:text-orange-400"><span>${escapeHtml(l.label)}</span>${CHEVRON_RIGHT_SVG}</a></li>`;
          })
          .join('');
        return `
          <div class="wl-footer-col lg:col-span-2 text-xs" data-open="false">
            <button type="button" class="wl-footer-col-trigger" data-wl-footer-toggle aria-expanded="false" aria-controls="${panelId}">
              <span>${escapeHtml(col.title)}</span>
              <span class="wl-footer-col-meta">
                <span class="wl-footer-col-count">${list.length}</span>
                ${CHEVRON_DOWN_SVG}
              </span>
            </button>
            <div class="wl-footer-col-panel" id="${panelId}">
              <div class="wl-footer-col-panel-inner">
                <ul class="wl-footer-link-list" style="color: ${textCol};">${linksHtml}</ul>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    const socials = (Array.isArray(f.socials) ? f.socials : []).filter((s) => s && s.enabled !== false && s.url);
    const buildSocials = (variantCls) =>
      socials.length
        ? `<div class="wl-footer-socials ${variantCls}">
            ${socials
              .map((s) => {
                const svg = SOCIAL_SVGS[s.platform] || SOCIAL_SVGS.linkedin;
                const title = s.platform.charAt(0).toUpperCase() + s.platform.slice(1);
                return `<a href="${escapeHtml(safeUrl(s.url, '#'))}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}" class="wl-footer-social-btn shadow-sm" onmouseenter="this.style.backgroundColor='${accent}'" onmouseleave="this.style.backgroundColor=''">${svg}</a>`;
              })
              .join('')}
          </div>`
        : '';

    const c = f.contact || {};
    const btns = f.buttons || {};

    const affHtml =
      f.showAffiliation !== false && (f.affiliationCode || f.certificationText)
        ? `<div class="wl-footer-aff space-y-1">
             ${f.affiliationCode ? `<div><strong>${escapeHtml(f.affiliationTitle || 'Branch Code:')}</strong> ${escapeHtml(f.affiliationCode)}</div>` : ''}
             ${f.certificationText ? `<div class="opacity-90">${escapeHtml(f.certificationText)}</div>` : ''}
           </div>`
        : '';

    const waBtnHtml =
      c.showWhatsAppBtn !== false && c.whatsappBtnLabel
        ? `<a href="${escapeHtml(safeUrl(c.whatsappUrl, 'https://wa.me/918100492454'))}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp wl-footer-wa-btn text-xs font-bold py-2.5 px-4 w-full justify-center">
             ${WA_SVG('w-4 h-4 shrink-0')}
             <span>${escapeHtml(c.whatsappBtnLabel)}</span>
           </a>`
        : '';

    const signInBtnHtml =
      btns.showSignIn !== false && btns.signInLabel
        ? btns.signInAction === 'link'
          ? `<a href="${escapeHtml(safeUrl(btns.signInUrl, '/admin'))}" class="wl-footer-action-btn bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15"><i data-lucide="lock" class="w-3.5 h-3.5 text-amber-400 shrink-0"></i><span>${escapeHtml(btns.signInLabel)}</span></a>`
          : `<button type="button" data-hf-signin class="wl-footer-action-btn bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 cursor-pointer"><i data-lucide="lock" class="w-3.5 h-3.5 text-amber-400 shrink-0"></i><span>${escapeHtml(btns.signInLabel)}</span></button>`
        : '';

    const admissionBtnHtml =
      btns.showAdmission !== false && btns.admissionLabel
        ? btns.admissionAction === 'link'
          ? `<a href="${escapeHtml(safeUrl(btns.admissionUrl, '/contact.html'))}" class="wl-footer-action-btn text-white shadow-md hover:opacity-95" style="background-color: ${accent};"><span>${escapeHtml(btns.admissionLabel)}</span></a>`
          : `<button type="button" data-hf-admission class="wl-footer-action-btn text-white shadow-md hover:opacity-95 cursor-pointer" style="background-color: ${accent};"><span>${escapeHtml(btns.admissionLabel)}</span></button>`
        : '';

    const hasBothActions = Boolean(signInBtnHtml && admissionBtnHtml);

    const legalHtml = (Array.isArray(f.legalLinks) ? f.legalLinks : [])
      .map((l, idx) => {
        const target = l.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `${idx > 0 ? '<span class="wl-footer-legal-dot text-slate-600">·</span>' : ''}<a href="${escapeHtml(safeUrl(l.href, '/'))}"${target} class="hover:text-white transition">${escapeHtml(l.label)}</a>`;
      })
      .join('');

    const taglineHtml =
      f.showTagline !== false && f.taglineText
        ? `<div class="wl-footer-tagline-wrap py-6 flex justify-center"><div class="wl-footer-tagline"><span class="animate-pulse">❤️</span><span>${escapeHtml(f.taglineText)}</span></div></div>`
        : '';

    footerEl.innerHTML = `
      <div class="container-custom">
        <div class="wl-footer-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 lg:pb-12 border-b border-white/10">
          <div class="wl-footer-brand lg:col-span-3">
            <div class="wl-footer-logo-wrap">
              <img src="${escapeHtml(safeUrl(f.logoUrl, '/images/logo_white.png'))}" alt="${escapeHtml(f.logoAlt || 'WeLearn Academy')}" class="h-10 w-auto object-contain" onerror="this.src='/images/logo.png';" />
            </div>
            ${f.description ? `<p class="wl-footer-desc text-xs leading-relaxed max-w-sm" style="color: ${textCol};">${escapeHtml(f.description)}</p>` : ''}
            ${affHtml}
            ${buildSocials('wl-footer-socials--mobile')}
          </div>

          <div class="wl-footer-accordions md:contents">
            ${colsHtml}
          </div>

          <div class="wl-footer-connect lg:col-span-3 space-y-3 text-xs" style="color: ${textCol};">
            <div class="wl-footer-connect-heading text-sm font-bold text-white uppercase tracking-wider mb-2">${escapeHtml(c.heading || 'Connect')}</div>
            ${buildSocials('wl-footer-socials--desktop pb-1')}
            <div class="wl-footer-contact-list">
              ${c.phone ? `<a href="tel:${escapeHtml(c.phone.replace(/[^\d+]/g, ''))}" class="wl-footer-contact-item text-slate-200 hover:text-orange-400">
                <span class="wl-footer-contact-icon" style="color:${accent};"><i data-lucide="phone" class="w-3.5 h-3.5"></i></span>
                <span class="wl-footer-contact-meta">
                  <span class="wl-footer-contact-label">Call Admissions</span>
                  <span class="wl-footer-contact-value font-bold">${escapeHtml(c.phone)}</span>
                </span>
              </a>` : ''}
              ${c.email ? `<a href="mailto:${escapeHtml(c.email)}" class="wl-footer-contact-item hover:text-white">
                <span class="wl-footer-contact-icon text-amber-400"><i data-lucide="mail" class="w-3.5 h-3.5"></i></span>
                <span class="wl-footer-contact-meta">
                  <span class="wl-footer-contact-label">Email Us</span>
                  <span class="wl-footer-contact-value block md:truncate">${escapeHtml(c.email)}</span>
                </span>
              </a>` : ''}
              ${c.address ? `<div class="wl-footer-contact-item">
                <span class="wl-footer-contact-icon text-red-400"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i></span>
                <span class="wl-footer-contact-meta">
                  <span class="wl-footer-contact-label">Visit Campus</span>
                  <span class="wl-footer-contact-value text-[11px] leading-snug block">${escapeHtml(c.address)}</span>
                </span>
              </div>` : ''}
            </div>
            ${waBtnHtml ? `<div class="pt-1">${waBtnHtml}</div>` : ''}
            ${(signInBtnHtml || admissionBtnHtml) ? `<div class="pt-2 wl-footer-actions${hasBothActions ? '' : ' is-single'}">${signInBtnHtml}${admissionBtnHtml}</div>` : ''}
          </div>
        </div>

        ${taglineHtml}

        <div class="wl-footer-bottom pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div class="wl-footer-copyright">${escapeHtml(f.copyrightText || '')}</div>
          <div class="wl-footer-legal">${legalHtml}</div>
        </div>
      </div>
    `;

    // Bind mobile accordion toggles (only active below md breakpoint)
    footerEl.querySelectorAll('[data-wl-footer-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.innerWidth >= 768) return;
        const col = btn.closest('.wl-footer-col');
        if (!col) return;
        const isOpen = col.getAttribute('data-open') === 'true';
        const nextOpen = !isOpen;
        col.setAttribute('data-open', String(nextOpen));
        btn.setAttribute('aria-expanded', String(nextOpen));
      });
    });

    footerEl.querySelector('[data-hf-signin]')?.addEventListener('click', () => {
      if (typeof window.openAdminModal === 'function') window.openAdminModal();
      else window.location.href = safeUrl(btns.signInUrl, '/admin');
    });
    footerEl.querySelector('[data-hf-admission]')?.addEventListener('click', () => {
      if (btns.admissionAction === 'demo_modal' && typeof window.openDemoModal === 'function') window.openDemoModal();
      else if (typeof window.openApplyModal === 'function') window.openApplyModal('Free Career Counselling');
      else window.location.href = safeUrl(btns.admissionUrl, '/contact.html');
    });
  }

  async function initHeaderFooter() {
    try {
      const res = await fetch(`/data/headerFooter.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const cfg = await res.json();
      if (!cfg) return;

      renderHeader(cfg);
      renderFooter(cfg);

      // Re-bind live scroll-spy on Home after replacing header nav links
      if (isHomePath()) {
        const navbar = document.getElementById('main-nav');
        const desktopLinks = Array.from(navbar?.querySelectorAll('nav a') || []).filter((a) => !a.closest('.absolute'));
        const mobileLinks = Array.from(document.querySelectorAll('#mobile-drawer nav a'));
        const orderedKeys = ['#hero', '#about', '#programs', '#placement', '#testimonials', '#contact'];
        const spyTargets = orderedKeys
          .map((key) => ({ key, el: document.querySelector(key) }))
          .filter((item) => item.el);

        const matches = (a, key) => {
          const href = (a.getAttribute('href') || '').toLowerCase();
          const spy = (a.getAttribute('data-spy-section') || '').toLowerCase();
          const k = key.toLowerCase();
          if (spy && spy === k) return true;
          if (href === k) return true;
          if (k === '#hero' && (href === '#' || href === '/' || href === '#hero')) return true;
          if (k === '#programs' && href.includes('/courses')) return true;
          return false;
        };

        const setActive = (key) => {
          desktopLinks.forEach((a) => {
            const active = matches(a, key);
            a.classList.toggle('wl-nav-active', active);
            if (active) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
          });
          mobileLinks.forEach((a) => a.classList.toggle('wl-mobile-nav-active', matches(a, key)));
        };

        const updateSpy = () => {
          if (!navbar) return;
          const offset = (navbar.offsetHeight || 72) + 100;
          const sy = window.scrollY;
          if (sy > 60) {
            navbar.classList.add('border-white/10', 'shadow-2xl');
            navbar.classList.remove('border-transparent');
          } else {
            navbar.classList.add('border-transparent');
            navbar.classList.remove('border-white/10', 'shadow-2xl');
          }
          if (sy < 140) {
            setActive('#hero');
            return;
          }
          if (window.innerHeight + sy >= document.documentElement.scrollHeight - 40 && spyTargets.length) {
            setActive(spyTargets[spyTargets.length - 1].key);
            return;
          }
          let activeKey = '#hero';
          for (const t of spyTargets) {
            const top = t.el.getBoundingClientRect().top + sy;
            if (sy + offset >= top) activeKey = t.key;
          }
          setActive(activeKey);
        };

        if (window.__wlHfSpyHandler) {
          window.removeEventListener('scroll', window.__wlHfSpyHandler);
          window.removeEventListener('resize', window.__wlHfSpyHandler);
        }
        let raf = null;
        window.__wlHfSpyHandler = () => {
          if (raf !== null) return;
          raf = requestAnimationFrame(() => {
            raf = null;
            updateSpy();
          });
        };
        window.addEventListener('scroll', window.__wlHfSpyHandler, { passive: true });
        window.addEventListener('resize', window.__wlHfSpyHandler, { passive: true });
        updateSpy();
      }

      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    } catch {
      // Keep static fallback HTML intact
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeaderFooter, { once: true });
  } else {
    initHeaderFooter();
  }
})();
