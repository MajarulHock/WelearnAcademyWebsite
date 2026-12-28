/**
 * WeLearn Academy - Global Announcement Popup
 * Driven live from /data/announcement.json (managed in /admin/announcements).
 * Supports image-only, text-only, and image+text announcements with optional links,
 * on-enter display, repeating time intervals, frequency rules, and page targeting.
 */
(function () {
  if (window.__wlAnnouncementInitialized) return;
  window.__wlAnnouncementInitialized = true;

  // Never trigger inside the admin iframe previewer if embedded with ?designer_v= or inside /admin
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/admin')) return;
  try {
    if (window.self !== window.top) return;
  } catch {
    return;
  }

  function getCurrentPageKey() {
    const clean = (window.location.pathname || '/').toLowerCase();
    if (clean === '/' || clean.endsWith('/index.html')) return 'home';
    if (clean.endsWith('/courses.html')) return 'courses';
    if (clean.endsWith('/course.html')) return 'course';
    if (clean.endsWith('/contact.html')) return 'contact';
    if (clean.endsWith('/gallery.html')) return 'gallery';
    if (clean.endsWith('/social.html')) return 'social';
    return 'home';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (
      (val.startsWith('/') && !val.startsWith('//')) ||
      val.startsWith('#') ||
      /^https?:\/\//i.test(val) ||
      /^mailto:/i.test(val) ||
      /^tel:/i.test(val)
    ) {
      return val;
    }
    return '';
  }

  function getStorageKey(version) {
    return `wl_announcement_seen_v${version || 1}`;
  }

  function wasAlreadyShown(cfg) {
    const freq = cfg.frequency || 'once_per_session';
    if (freq === 'always') return false;
    const key = getStorageKey(cfg.version);
    try {
      if (freq === 'once_per_session') {
        return sessionStorage.getItem(key) === '1';
      }
      if (freq === 'once_per_day') {
        const ts = Number(localStorage.getItem(key) || '0');
        return ts > 0 && Date.now() - ts < 24 * 60 * 60 * 1000;
      }
    } catch {
      return false;
    }
    return false;
  }

  function markShown(cfg) {
    const freq = cfg.frequency || 'once_per_session';
    if (freq === 'always') return;
    const key = getStorageKey(cfg.version);
    try {
      if (freq === 'once_per_session') {
        sessionStorage.setItem(key, '1');
      } else if (freq === 'once_per_day') {
        localStorage.setItem(key, String(Date.now()));
      }
    } catch {
      // ignore storage errors
    }
  }

  function getIntervalMs(cfg) {
    const val = Math.max(1, Number(cfg.intervalValue) || 5);
    const unit = cfg.intervalUnit || 'minutes';
    const mult = unit === 'seconds' ? 1000 : unit === 'hours' ? 3600000 : 60000;
    return Math.max(5000, val * mult);
  }

  function injectStyles() {
    if (document.getElementById('wl-announcement-styles')) return;
    const style = document.createElement('style');
    style.id = 'wl-announcement-styles';
    style.textContent = `
      .wl-ann-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9990;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(5, 10, 24, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.28s ease, visibility 0.28s ease;
      }
      .wl-ann-backdrop.is-open {
        opacity: 1;
        visibility: visible;
      }
      .wl-ann-dialog {
        position: relative;
        width: 100%;
        max-width: 540px;
        max-height: calc(100dvh - 32px);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 24px;
        background: #ffffff;
        color: #0f172a;
        box-shadow: 0 30px 70px -15px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.14);
        transform: translateY(18px) scale(0.96);
        transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .wl-ann-backdrop.is-open .wl-ann-dialog {
        transform: translateY(0) scale(1);
      }
      .wl-ann-dialog.is-image-only {
        max-width: 600px;
        background: #0a1128;
      }
      .wl-ann-close {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 10;
        width: 36px;
        height: 36px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(10, 17, 40, 0.78);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: background 0.2s ease, transform 0.2s ease;
      }
      .wl-ann-close:hover {
        background: #f95738;
        transform: scale(1.06);
      }
      .wl-ann-close:focus-visible {
        outline: 2px solid #fca311;
        outline-offset: 2px;
      }
      .wl-ann-scroll {
        overflow-y: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
      }
      .wl-ann-media-link {
        display: block;
        width: 100%;
        line-height: 0;
        background: #0a1128;
      }
      .wl-ann-img {
        width: 100%;
        display: block;
        object-fit: cover;
        max-height: 300px;
      }
      .wl-ann-dialog.is-image-only .wl-ann-img {
        max-height: calc(100dvh - 110px);
        object-fit: contain;
        margin: 0 auto;
        background: #0a1128;
      }
      .wl-ann-body {
        padding: 22px 24px 24px;
        text-align: center;
      }
      .wl-ann-dialog.is-text-only .wl-ann-body {
        padding: 34px 28px 28px;
        background: linear-gradient(180deg, #fff7ed 0%, #ffffff 42%);
      }
      .wl-ann-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 9999px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        background: rgba(249, 87, 56, 0.12);
        color: #ea4325;
        border: 1px solid rgba(249, 87, 56, 0.28);
        margin-bottom: 12px;
      }
      .wl-ann-badge-dot {
        width: 6px;
        height: 6px;
        border-radius: 9999px;
        background: #f95738;
      }
      .wl-ann-title {
        margin: 0;
        font-size: 1.35rem;
        line-height: 1.25;
        font-weight: 800;
        color: #0a1128;
      }
      .wl-ann-message {
        margin: 10px 0 0;
        font-size: 0.92rem;
        line-height: 1.6;
        color: #475569;
        white-space: pre-line;
      }
      .wl-ann-actions {
        margin-top: 20px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
      }
      .wl-ann-cta {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 24px;
        border-radius: 14px;
        background: linear-gradient(135deg, #f95738 0%, #e04124 100%);
        color: #ffffff !important;
        font-size: 0.875rem;
        font-weight: 800;
        text-decoration: none !important;
        box-shadow: 0 10px 24px -6px rgba(249, 87, 56, 0.55);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      .wl-ann-cta:hover {
        transform: translateY(-1px);
        box-shadow: 0 14px 28px -6px rgba(249, 87, 56, 0.65);
      }
      .wl-ann-dismiss {
        padding: 11px 18px;
        border-radius: 14px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        color: #475569;
        font-size: 0.82rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease;
      }
      .wl-ann-dismiss:hover {
        background: #e2e8f0;
        color: #0f172a;
      }
      .wl-ann-image-footer {
        padding: 12px 16px;
        background: #0a1128;
        display: flex;
        justify-content: center;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      @media (max-width: 480px) {
        .wl-ann-dialog {
          border-radius: 20px;
        }
        .wl-ann-body {
          padding: 18px 18px 20px;
        }
        .wl-ann-title {
          font-size: 1.15rem;
        }
        .wl-ann-message {
          font-size: 0.84rem;
        }
        .wl-ann-actions {
          flex-direction: column;
          width: 100%;
        }
        .wl-ann-cta,
        .wl-ann-dismiss {
          width: 100%;
        }
      }
    `;
    document.head.appendChild(style);
  }

  let activeBackdrop = null;
  let intervalTimer = null;
  let delayTimer = null;
  let previousOverflow = '';

  function closePopup() {
    if (!activeBackdrop) return;
    const node = activeBackdrop;
    activeBackdrop = null;
    node.classList.remove('is-open');
    document.body.style.overflow = previousOverflow;
    setTimeout(() => {
      node.remove();
    }, 300);
  }

  function hasOtherOpenModal() {
    return Boolean(document.querySelector('.modal-backdrop.active'));
  }

  function showPopup(cfg, { isEntry = false } = {}) {
    if (activeBackdrop) return;
    if (hasOtherOpenModal()) return;

    const mode = cfg.type || 'both';
    const hasImage = (mode === 'both' || mode === 'image') && Boolean(safeUrl(cfg.imageUrl));
    const hasText =
      (mode === 'both' || mode === 'text') &&
      Boolean((cfg.title && cfg.title.trim()) || (cfg.message && cfg.message.trim()));

    // Nothing to render if fields are empty
    if (!hasImage && !hasText) return;

    injectStyles();

    const link = safeUrl(cfg.linkUrl);
    const targetAttr = cfg.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    const linkLabel = (cfg.linkLabel || 'Learn More').trim();
    const imgSrc = safeUrl(cfg.imageUrl);
    const imgAlt = escapeHtml(cfg.imageAlt || cfg.title || 'Announcement');

    const backdrop = document.createElement('div');
    backdrop.id = 'wl-global-announcement';
    backdrop.className = 'wl-ann-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', cfg.title || 'Website Announcement');

    const dialogModifier = mode === 'image' ? 'is-image-only' : mode === 'text' ? 'is-text-only' : '';

    let innerHtml = '';
    if (mode === 'image' && hasImage) {
      const imgTag = `<img class="wl-ann-img" src="${escapeHtml(imgSrc)}" alt="${imgAlt}" onerror="this.style.display='none';" />`;
      innerHtml = `
        <div class="wl-ann-scroll">
          ${link ? `<a class="wl-ann-media-link" href="${escapeHtml(link)}"${targetAttr}>${imgTag}</a>` : imgTag}
          ${
            link
              ? `<div class="wl-ann-image-footer">
                  <a class="wl-ann-cta" href="${escapeHtml(link)}"${targetAttr}>
                    <span>${escapeHtml(linkLabel)}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>`
              : ''
          }
        </div>
      `;
    } else {
      const imgBlock = hasImage
        ? link
          ? `<a class="wl-ann-media-link" href="${escapeHtml(link)}"${targetAttr}><img class="wl-ann-img" src="${escapeHtml(imgSrc)}" alt="${imgAlt}" onerror="this.parentElement.style.display='none';" /></a>`
          : `<div class="wl-ann-media-link"><img class="wl-ann-img" src="${escapeHtml(imgSrc)}" alt="${imgAlt}" onerror="this.parentElement.style.display='none';" /></div>`
        : '';

      const badgeHtml = cfg.badge
        ? `<div class="wl-ann-badge"><span class="wl-ann-badge-dot"></span><span>${escapeHtml(cfg.badge)}</span></div>`
        : '';
      const titleHtml = cfg.title ? `<h3 class="wl-ann-title">${escapeHtml(cfg.title)}</h3>` : '';
      const msgHtml = cfg.message ? `<p class="wl-ann-message">${escapeHtml(cfg.message)}</p>` : '';
      const ctaHtml = link
        ? `<a class="wl-ann-cta" href="${escapeHtml(link)}"${targetAttr}><span>${escapeHtml(linkLabel)}</span><span aria-hidden="true">→</span></a>`
        : '';

      innerHtml = `
        <div class="wl-ann-scroll">
          ${imgBlock}
          <div class="wl-ann-body">
            ${badgeHtml}
            ${titleHtml}
            ${msgHtml}
            <div class="wl-ann-actions">
              ${ctaHtml}
              <button type="button" class="wl-ann-dismiss" data-ann-close>Close</button>
            </div>
          </div>
        </div>
      `;
    }

    backdrop.innerHTML = `
      <div class="wl-ann-dialog ${dialogModifier}">
        <button type="button" class="wl-ann-close" data-ann-close aria-label="Close announcement">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        ${innerHtml}
      </div>
    `;

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-ann-close]')) {
        closePopup();
      }
    });

    previousOverflow = document.body.style.overflow || '';
    document.body.appendChild(backdrop);
    activeBackdrop = backdrop;
    document.body.style.overflow = 'hidden';

    if (isEntry) {
      markShown(cfg);
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (activeBackdrop === backdrop) {
          backdrop.classList.add('is-open');
        }
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeBackdrop) {
      closePopup();
    }
  });

  async function initAnnouncement() {
    try {
      const res = await fetch(`/data/announcement.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const cfg = await res.json();
      if (!cfg || !cfg.enabled) return;

      const pages = Array.isArray(cfg.pages) ? cfg.pages : ['all'];
      const currentPage = getCurrentPageKey();
      if (!pages.includes('all') && !pages.includes(currentPage)) return;

      const trigger = cfg.triggerMode || 'on_enter';
      const delayMs = Math.max(0, Number(cfg.delaySeconds ?? 2) * 1000);

      if (trigger === 'on_enter' || trigger === 'both') {
        if (!wasAlreadyShown(cfg)) {
          delayTimer = setTimeout(() => {
            showPopup(cfg, { isEntry: true });
          }, delayMs);
        }
      }

      if (trigger === 'interval' || trigger === 'both') {
        const everyMs = getIntervalMs(cfg);
        intervalTimer = setInterval(() => {
          showPopup(cfg, { isEntry: false });
        }, everyMs);
      }

      window.addEventListener('beforeunload', () => {
        if (delayTimer) clearTimeout(delayTimer);
        if (intervalTimer) clearInterval(intervalTimer);
      });
    } catch {
      // Fail silently so public pages are never impacted
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnnouncement, { once: true });
  } else {
    initAnnouncement();
  }
})();
