/**
 * Gallery Section Controller - Campus Life & Lab Showcase
 */
import { DataService } from '../services/dataService.js?v=20261229c';

export class GallerySection {
  static async render(filter = 'All') {
    const container = document.getElementById('gallery-grid');
    if (!container) return;

    const list = await DataService.getGallery(filter);

    container.innerHTML = list.map(item => `
      <div class="relative group rounded-2xl overflow-hidden shadow-card border border-slate-100 bg-white tab-content-enter hover:shadow-xl transition-all duration-300">
        <div class="h-64 overflow-hidden bg-slate-900">
          <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-110 transition duration-700" onerror="this.src='/images/logo.png';" />
        </div>
        <div class="p-5">
          <span class="text-xs font-bold text-orange-600 uppercase tracking-wider">${item.category}</span>
          <h4 class="font-bold text-slate-900 text-base mt-1 line-clamp-1">${item.title}</h4>
          <p class="text-slate-500 text-xs mt-1 line-clamp-2">${item.desc}</p>
        </div>
      </div>
    `).join('');
  }

  static init() {
    GallerySection.render('All');

    const tabs = document.querySelectorAll('.gallery-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        GallerySection.render(tab.getAttribute('data-category') || 'All');
      });
    });
  }
}

export default GallerySection;
