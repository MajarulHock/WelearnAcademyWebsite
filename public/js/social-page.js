/**
 * Social Media Showcase Page Controller
 * Categorizes fetched posts & videos by Facebook, Instagram, YouTube, LinkedIn, X/Twitter, and Other.
 */
import { LiveActivity } from './components/LiveActivity.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { refreshIcons } from './utils/icons.js';

const PLATFORM_META = {
  all: { label: 'All Platforms', badge: 'bg-[#0a1128] text-white' },
  facebook: { label: 'Facebook', badge: 'bg-[#1877F2] text-white' },
  instagram: { label: 'Instagram', badge: 'bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white' },
  youtube: { label: 'YouTube', badge: 'bg-[#FF0000] text-white' },
  linkedin: { label: 'LinkedIn', badge: 'bg-[#0A66C2] text-white' },
  twitter: { label: 'X / Twitter', badge: 'bg-slate-900 text-white' },
  other: { label: 'Other', badge: 'bg-slate-700 text-white' },
};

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
  if ((val.startsWith('/') && !val.startsWith('//')) || /^https?:\/\//i.test(val)) return val;
  return '';
}

let allPosts = [];
let activePlatform = 'all';

function renderTabs() {
  const wrap = document.getElementById('social-tabs');
  if (!wrap) return;
  const visible = allPosts.filter((p) => p.enabled !== false);
  const counts = { all: visible.length };
  visible.forEach((p) => {
    const k = PLATFORM_META[p.platform] ? p.platform : 'other';
    counts[k] = (counts[k] || 0) + 1;
  });

  const keys = ['all', 'facebook', 'instagram', 'youtube', 'linkedin', 'twitter', 'other'].filter(
    (k) => k === 'all' || counts[k] > 0
  );

  wrap.innerHTML = keys
    .map((k) => {
      const meta = PLATFORM_META[k];
      const active = activePlatform === k;
      return `<button type="button" data-platform="${k}" class="px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
        active
          ? `${meta.badge} border-transparent shadow-sm`
          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
      }">
        <span>${meta.label}</span>
        <span class="px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600'}">${counts[k] || 0}</span>
      </button>`;
    })
    .join('');

  wrap.querySelectorAll('button[data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlatform = btn.getAttribute('data-platform') || 'all';
      renderTabs();
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById('social-grid');
  const count = document.getElementById('social-count');
  if (!grid) return;

  const list = allPosts.filter(
    (p) => p.enabled !== false && (activePlatform === 'all' || (PLATFORM_META[p.platform] ? p.platform : 'other') === activePlatform)
  );
  if (count) count.textContent = `${list.length} Post${list.length === 1 ? '' : 's'}`;

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
        <div class="text-4xl mb-2">🌐</div>
        <h3 class="text-lg font-bold text-slate-800">No social posts yet</h3>
        <p class="text-xs text-slate-500 mt-1">Paste your social media links inside Admin → Social Media Feed.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((p, idx) => {
      const meta = PLATFORM_META[p.platform] || PLATFORM_META.other;
      const img = safeUrl(p.imageUrl);
      const url = safeUrl(p.url);
      const embed = safeUrl(p.embedUrl);
      return `
        <article class="group bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
          <div class="relative h-52 bg-gradient-to-br from-[#0a1128] to-slate-800 overflow-hidden">
            ${
              img
                ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="this.style.display='none';" />`
                : `<div class="w-full h-full flex items-center justify-center text-white/70 text-sm font-bold">${meta.label}</div>`
            }
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none"></div>
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow ${meta.badge}">
              ${meta.label}
            </span>
            ${
              embed
                ? `<button type="button" data-embed-idx="${idx}" class="absolute inset-0 flex items-center justify-center cursor-pointer" aria-label="Play video">
                     <span class="w-14 h-14 rounded-full bg-red-600/95 hover:bg-red-500 text-white flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110">
                       <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                     </span>
                   </button>`
                : ''
            }
          </div>
          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-semibold">
                <span class="truncate">${escapeHtml(p.author || meta.label)}</span>
                ${p.postedAt ? `<span class="shrink-0">${escapeHtml(p.postedAt)}</span>` : ''}
              </div>
              <h3 class="text-base font-extrabold text-slate-900 leading-snug line-clamp-2">${escapeHtml(p.title || meta.label)}</h3>
              ${p.description ? `<p class="text-xs text-slate-600 leading-relaxed line-clamp-3">${escapeHtml(p.description)}</p>` : ''}
            </div>
            <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
              ${
                embed
                  ? `<button type="button" data-embed-idx="${idx}" class="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer">▶ Watch Video</button>`
                  : ''
              }
              ${
                url
                  ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="flex-1 text-center py-2.5 rounded-xl bg-slate-100 hover:bg-[#0a1128] text-slate-700 hover:text-white text-xs font-bold transition">Open on ${meta.label} ↗</a>`
                  : ''
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-embed-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = list[Number(btn.getAttribute('data-embed-idx'))];
      if (!p?.embedUrl) return;
      document.getElementById('sem-title').textContent = p.title || 'Video';
      document.getElementById('sem-frame').src = safeUrl(p.embedUrl);
      document.getElementById('social-embed-modal')?.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
}

function closeEmbedModal() {
  document.getElementById('sem-frame').src = '';
  document.getElementById('social-embed-modal')?.classList.remove('active');
  document.body.style.overflow = '';
}

const __wlBoot = async () => {
  initScrollProgressAndBackToTop();
  LiveActivity.init('live-activity-container');
  Navbar.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();
  refreshIcons();

  document.getElementById('sem-close')?.addEventListener('click', closeEmbedModal);
  document.getElementById('social-embed-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'social-embed-modal') closeEmbedModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('social-embed-modal')?.classList.contains('active')) {
      closeEmbedModal();
    }
  });

  try {
    const res = await fetch(`/data/socialFeed.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data.heading) document.getElementById('social-heading').textContent = data.heading;
      if (data.subtitle) document.getElementById('social-subtitle').textContent = data.subtitle;
      allPosts = Array.isArray(data.items) ? data.items : [];
      renderTabs();
      renderGrid();
    }
  } catch (err) {
    console.warn('Social feed load error:', err);
  }
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}
