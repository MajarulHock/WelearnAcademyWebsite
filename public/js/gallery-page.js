/**
 * Standalone Event Gallery Page Controller
 * Natural aspect-ratio masonry supporting portrait, landscape, square, and panoramic photos.
 */
import { LiveActivity } from './components/LiveActivity.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { refreshIcons } from './utils/icons.js';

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
  return '/images/hero_banner2.png';
}

let allItems = [];
let filteredItems = [];
let activeCategory = 'All';
let searchQuery = '';
let lbIndex = 0;

function renderCategories(categories) {
  const wrap = document.getElementById('gallery-categories');
  if (!wrap) return;
  const cats = ['All', ...categories];
  wrap.innerHTML = cats
    .map((cat) => {
      const isActive = cat === activeCategory;
      return `<button type="button" data-cat="${escapeHtml(cat)}" class="px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
        isActive
          ? 'bg-[#0a1128] text-white border-[#0a1128] shadow-sm'
          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-600'
      }">${escapeHtml(cat)}</button>`;
    })
    .join('');

  wrap.querySelectorAll('button[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-cat') || 'All';
      renderCategories(categories);
      renderGrid();
    });
  });
}

function renderGrid() {
  const grid = document.getElementById('gallery-masonry');
  const count = document.getElementById('gallery-count');
  if (!grid) return;

  filteredItems = allItems.filter((item) => {
    if (item.enabled === false) return false;
    if (activeCategory !== 'All' && item.category !== activeCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.caption || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (count) count.textContent = `${filteredItems.length} Photo${filteredItems.length === 1 ? '' : 's'}`;

  if (filteredItems.length === 0) {
    grid.innerHTML = `
      <div class="w-full py-16 text-center bg-white rounded-3xl border border-slate-200 p-8" style="column-span: all;">
        <div class="text-4xl mb-2">📷</div>
        <h3 class="text-lg font-bold text-slate-800">No photos found</h3>
        <p class="text-xs text-slate-500 mt-1">Try another category or clear your search filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredItems
    .map(
      (item, idx) => `
      <article class="wl-masonry-item group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer" data-idx="${idx}">
        <div class="relative overflow-hidden bg-slate-100">
          <img src="${escapeHtml(safeUrl(item.imageUrl))}"
               alt="${escapeHtml(item.title || 'Event Photo')}"
               loading="lazy"
               class="w-full h-auto block object-cover group-hover:scale-105 transition-transform duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider border border-white/15">
            ${escapeHtml(item.category || 'Events')}
          </span>
        </div>
        <div class="p-4 space-y-1">
          <h3 class="text-sm font-extrabold text-slate-900 leading-snug group-hover:text-orange-600 transition">${escapeHtml(item.title || 'Event Photo')}</h3>
          ${item.caption ? `<p class="text-xs text-slate-600 leading-relaxed line-clamp-2">${escapeHtml(item.caption)}</p>` : ''}
          ${item.eventDate ? `<div class="text-[10px] font-semibold text-slate-400 pt-1">📅 ${escapeHtml(item.eventDate)}</div>` : ''}
        </div>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('article[data-idx]').forEach((card) => {
    card.addEventListener('click', () => openLightbox(Number(card.getAttribute('data-idx'))));
  });
}

function updateLightbox() {
  const item = filteredItems[lbIndex];
  if (!item) return;
  document.getElementById('lb-img').src = safeUrl(item.imageUrl);
  document.getElementById('lb-img').alt = item.title || 'Event Photo';
  document.getElementById('lb-title').textContent = item.title || '';
  document.getElementById('lb-caption').textContent = item.caption || '';
  document.getElementById('lb-category').textContent = item.category || 'Events';
  document.getElementById('lb-date').textContent = item.eventDate ? `📅 ${item.eventDate}` : '';
  document.getElementById('lb-counter').textContent = `${lbIndex + 1} / ${filteredItems.length}`;
}

function openLightbox(idx) {
  lbIndex = Math.max(0, Math.min(idx, filteredItems.length - 1));
  updateLightbox();
  document.getElementById('gallery-lightbox')?.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('gallery-lightbox')?.classList.remove('is-open');
  document.body.style.overflow = '';
}

function stepLightbox(dir) {
  if (!filteredItems.length) return;
  lbIndex = (lbIndex + dir + filteredItems.length) % filteredItems.length;
  updateLightbox();
}

const __wlBoot = async () => {
  initScrollProgressAndBackToTop();
  LiveActivity.init('live-activity-container');
  Navbar.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();
  refreshIcons();

  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-prev')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lb-next')?.addEventListener('click', () => stepLightbox(1));
  document.getElementById('gallery-lightbox')?.addEventListener('click', (e) => {
    if (e.target.id === 'gallery-lightbox') closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    const open = document.getElementById('gallery-lightbox')?.classList.contains('is-open');
    if (!open) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  document.getElementById('gallery-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderGrid();
  });

  try {
    const res = await fetch(`/data/galleryEvents.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data.heading) document.getElementById('gallery-heading').textContent = data.heading;
      if (data.subtitle) document.getElementById('gallery-subtitle').textContent = data.subtitle;
      allItems = Array.isArray(data.items) ? data.items : [];
      const cats = Array.isArray(data.categories) && data.categories.length
        ? data.categories
        : Array.from(new Set(allItems.map((i) => i.category).filter(Boolean)));
      renderCategories(cats);
      renderGrid();
    }
  } catch (err) {
    console.warn('Gallery load error:', err);
  }
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}
