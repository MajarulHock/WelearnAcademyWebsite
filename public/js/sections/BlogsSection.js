/**
 * Blogs Section Controller
 */
import { DataService } from '../services/dataService.js?v=20261229c';

export class BlogsSection {
  static async render(filter = 'All') {
    const container = document.getElementById('blogs-grid');
    if (!container) return;

    const list = await DataService.getBlogs(filter);

    container.innerHTML = list.map(item => `
      <div class="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100 flex flex-col justify-between group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 tab-content-enter">
        <div>
          <div class="h-48 overflow-hidden bg-slate-900 relative">
            <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-700" onerror="this.src='/images/logo.png';" />
            <div class="absolute top-3 left-3 bg-blue-900 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
              ${item.category}
            </div>
          </div>
          <div class="p-6">
            <div class="flex items-center gap-3 text-xs text-slate-400 font-medium mb-2">
              <span>📅 ${item.date}</span>
              <span>·</span>
              <span>👤 ${item.author}</span>
            </div>
            <h3 class="text-lg font-bold text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-2">${item.title}</h3>
            <p class="text-slate-600 text-sm mt-2 line-clamp-3 leading-relaxed">${item.desc}</p>
          </div>
        </div>
        <div class="p-6 pt-0">
          <button onclick="window.openBlogModal('${item.id}')" class="text-orange-600 font-bold text-xs hover:text-orange-700 flex items-center gap-1">
            Read Full Article ➔
          </button>
        </div>
      </div>
    `).join('');
  }

  static init() {
    BlogsSection.render('All');

    const tabs = document.querySelectorAll('.blog-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        BlogsSection.render(tab.getAttribute('data-category') || 'All');
      });
    });
  }
}

export default BlogsSection;
