/**
 * WeLearn Academy - Courses Catalog Page Controller
 * Manages category filtering, live searching, and rendering course cards
 */
import { DataService } from './services/dataService.js?v=20261229c';
import { CourseCard } from './components/CourseCard.js';
import { Toast } from './components/Toast.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { LiveActivity } from './components/LiveActivity.js';
import { refreshIcons } from './utils/icons.js';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { initCard3DTilt } from './utils/card3dTilt.js';

let allCoursesList = [];
let currentCategory = 'All';
let currentSearch = '';

async function renderCoursesCatalog() {
  const container = document.getElementById('courses-catalog-grid');
  const countElement = document.getElementById('courses-count-badge');
  if (!container) return;

  let filtered = [...allCoursesList];

  // Category filter
  if (currentCategory !== 'All') {
    filtered = filtered.filter(c => 
      c.category === currentCategory || 
      c.categorySlug === currentCategory
    );
  }

  // Search filter
  if (currentSearch.trim()) {
    const q = currentSearch.toLowerCase().trim();
    filtered = filtered.filter(c => 
      c.title.toLowerCase().includes(q) ||
      (c.shortTitle && c.shortTitle.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q)) ||
      (c.shortDesc && c.shortDesc.toLowerCase().includes(q)) ||
      (c.tools && c.tools.some(t => t.toLowerCase().includes(q))) ||
      (c.badge && c.badge.toLowerCase().includes(q))
    );
  }

  if (countElement) {
    countElement.textContent = `${filtered.length} Program${filtered.length === 1 ? '' : 's'} Available`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center tab-content-enter bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        <div class="text-5xl mb-3">🔍</div>
        <h3 class="text-xl font-bold text-slate-800">No matching programs found</h3>
        <p class="text-slate-500 text-sm mt-1">Try searching for "Python", "Tally", "AI", "Excel", or "Marketing"</p>
        <button onclick="window.resetCatalogFilter()" class="mt-5 px-6 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 transition cursor-pointer">
          Reset Filters & View All
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map((c, idx) => CourseCard.render(c, idx)).join('');
  
  refreshIcons();
  initCard3DTilt();
  if (window.AOS) window.AOS.refresh();
}

const __wlBoot = async () => {
  // 1. Initialize UI & Modals
  if (typeof window !== 'undefined' && window.AOS) {
    window.AOS.init({ duration: 750, easing: 'ease-out-cubic', once: true, offset: 50 });
  }
  initScrollProgressAndBackToTop();
  LiveActivity.init('live-activity-container');
  Navbar.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();

  // 2. Fetch all courses from data service
  try {
    allCoursesList = await DataService.getAllDetailedCourses();
  } catch (e) {
    allCoursesList = await DataService.getPrograms();
  }

  // 3. Dynamically hydrate Category Filter Pills from /data/courseCategories.json (managed in /admin/categories)
  const filterWrap = document.querySelector('.category-filter-btn')?.parentElement;
  if (filterWrap) {
    try {
      const catRes = await fetch(`/data/courseCategories.json?v=${Date.now()}`, { cache: 'no-store' });
      if (catRes.ok) {
        const catData = await catRes.json();
        const cats = (Array.isArray(catData.items) ? catData.items : []).filter((c) => c && c.enabled !== false && c.name);
        if (cats.length > 0) {
          const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
          filterWrap.innerHTML = [
            `<button class="category-filter-btn active px-4 py-2 rounded-xl bg-orange-600 text-white font-bold text-xs whitespace-nowrap shadow-sm transition hover:opacity-90 cursor-pointer" data-category="All">All Programs</button>`,
            ...cats.map(
              (c) => `<button class="category-filter-btn px-4 py-2 rounded-xl bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 font-bold text-xs whitespace-nowrap transition cursor-pointer" data-category="${esc(c.name)}">${esc(c.icon || '')} ${esc(c.name)}</button>`
            ),
          ].join('');
        }
      }
    } catch {
      // keep static fallback pills
    }
  }

  // 4. Check for URL category filter param (e.g. ?category=ai-automation)
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  if (categoryParam) {
    currentCategory = categoryParam;
    const matchingTab = document.querySelector(`.category-filter-btn[data-category="${categoryParam}"]`);
    if (matchingTab) {
      document.querySelectorAll('.category-filter-btn').forEach(btn => btn.classList.remove('active', 'bg-orange-600', 'text-white'));
      matchingTab.classList.add('active', 'bg-orange-600', 'text-white');
    }
  }

  // 4. Render initial list
  renderCoursesCatalog();

  // 5. Category Tab Click Handlers
  const filterBtns = document.querySelectorAll('.category-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active', 'bg-orange-600', 'text-white');
        b.classList.add('bg-white', 'text-slate-700');
      });
      btn.classList.add('active', 'bg-orange-600', 'text-white');
      btn.classList.remove('bg-white', 'text-slate-700');
      
      currentCategory = btn.getAttribute('data-category') || 'All';
      renderCoursesCatalog();
    });
  });

  // 6. Live Search Input
  const searchInput = document.getElementById('catalog-search-input');
  searchInput?.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    renderCoursesCatalog();
  });

  // 7. Global Reset Helper
  window.resetCatalogFilter = function() {
    if (searchInput) searchInput.value = '';
    currentSearch = '';
    currentCategory = 'All';
    filterBtns.forEach(b => {
      b.classList.remove('active', 'bg-orange-600', 'text-white');
      b.classList.add('bg-white', 'text-slate-700');
    });
    const allBtn = document.querySelector('.category-filter-btn[data-category="All"]');
    if (allBtn) {
      allBtn.classList.add('active', 'bg-orange-600', 'text-white');
      allBtn.classList.remove('bg-white', 'text-slate-700');
    }
    renderCoursesCatalog();
  };
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}
