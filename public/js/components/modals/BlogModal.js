/**
 * Blog Reader Modal Component
 */
import { DataService } from '../../services/dataService.js?v=20261229c';

export class BlogModal {
  static init() {
    window.openBlogModal = async function (blogId) {
      const blog = await DataService.getBlogById(blogId);
      if (!blog) return;

      const modal = document.getElementById('blog-modal');
      const title = document.getElementById('modal-blog-title');
      const body = document.getElementById('modal-blog-body');

      if (title) title.textContent = blog.title;
      if (body) {
        body.innerHTML = `
          <div class="space-y-4">
            <div class="flex items-center gap-3 text-xs text-slate-500 border-b border-slate-100 pb-3">
              <span class="bg-blue-100 text-blue-900 font-bold px-3 py-0.5 rounded-full">${blog.category}</span>
              <span>📅 ${blog.date}</span>
              <span>·</span>
              <span>✍️ ${blog.author}</span>
              <span>·</span>
              <span>⏱️ ${blog.readTime}</span>
            </div>

            <img src="${blog.image}" alt="${blog.title}" class="w-full h-56 object-cover rounded-xl shadow-sm" onerror="this.src='/images/logo.png';" />

            <div class="prose prose-slate max-w-none text-slate-700 text-sm leading-relaxed space-y-4 pt-2">
              ${blog.content ? blog.content.split('\n\n').map(p => `<p>${p}</p>`).join('') : ''}
            </div>

            <div class="pt-4 border-t border-slate-100 flex justify-end">
              <button onclick="window.closeBlogModal()" class="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-orange-600 transition">
                Close Article
              </button>
            </div>
          </div>
        `;
      }

      modal?.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeBlogModal = function () {
      document.getElementById('blog-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };
  }
}

export default BlogModal;
