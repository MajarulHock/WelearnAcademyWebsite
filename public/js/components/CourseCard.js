/**
 * Reusable Course Card UI Component
 * Used across Home, Courses Catalog, and Related Courses grids
 */
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class CourseCard {
  static render(item, index = 0) {
    const delay = (index % 3) * 80;
    const tools = Array.isArray(item.tools) ? item.tools : [];
    const visibleTools = tools.slice(0, 4);
    const extraCount = tools.length > 4 ? tools.length - 4 : 0;
    const modules = Array.isArray(item.curriculum) ? item.curriculum : [];
    const moduleCount = modules.length;
    const topicCount = modules.reduce((sum, m) => sum + (Array.isArray(m.topics) ? m.topics.length : 0), 0);
    const projectCount = Array.isArray(item.projects) ? item.projects.length : 0;
    const slug = item.slug || item.id;
    const courseUrl = `/course.html?id=${encodeURIComponent(slug)}`;
    const imageSrc = item.image || item.image_url || '/images/hero_banner2.png';
    const rating = item.rating ? Number(item.rating).toFixed(1) : '4.8';
    const enrolled = Number(item.enrolled_count || 0);
    const titleArg = JSON.stringify(String(item.title || '')).replace(/"/g, '&quot;');

    return `
      <div class="course-card group tab-content-enter flex flex-col justify-between h-full bg-white rounded-2xl border border-slate-200 shadow-card hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden" data-aos="fade-up" data-aos-delay="${delay}">
        
        <!-- Media / Thumbnail Header -->
        <a href="${courseUrl}" class="card-media block h-48 bg-slate-900 relative overflow-hidden group/img">
          <img src="${escHtml(imageSrc)}" alt="${escHtml(item.title)}" class="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500" onerror="this.onerror=null; this.src='/images/hero_banner2.png';" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25 pointer-events-none"></div>
          
          <div class="absolute top-3 left-3 bg-red-600/95 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
            🔥 ${escHtml(item.badge || 'PRO TRACK')}
          </div>

          <div class="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-full border border-white/15 flex items-center gap-1">
            <span>★</span>
            <span>${rating}</span>
          </div>
          
          <div class="absolute bottom-3 right-3 bg-slate-950/85 backdrop-blur-md text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-white/10 shadow-sm flex items-center gap-1">
            <span>⏳</span>
            <span>${escHtml(item.duration || 'Flexible')}</span>
          </div>

          <div class="absolute bottom-3 left-3 text-[10px] font-bold text-slate-200">
            ${item.number ? `<span class="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded text-white font-mono">TRACK ${escHtml(item.number)}</span>` : `<span class="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded text-white">${escHtml(item.mode || '1:1 Lab')}</span>`}
          </div>
        </a>

        <!-- Content Body -->
        <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[11px] font-extrabold text-orange-600 uppercase tracking-wider">${escHtml(item.category || 'Program')}</span>
              ${enrolled > 0 ? `<span class="text-[11px] font-semibold text-slate-500">${enrolled}+ learners</span>` : `<span class="text-[11px] font-bold text-slate-400">1:1 Lab</span>`}
            </div>

            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-2 leading-snug">
              <a href="${courseUrl}" class="hover:underline">${escHtml(item.title)}</a>
            </h3>

            <p class="text-slate-600 text-xs mt-2 line-clamp-2 leading-relaxed">
              ${escHtml(item.shortDesc || item.heroSubtitle || item.description || '')}
            </p>

            <!-- Compact Syllabus & Outcome Stats -->
            <div class="mt-3.5 grid grid-cols-3 gap-1.5 text-center bg-slate-50 border border-slate-200/80 rounded-xl p-2">
              <div>
                <div class="text-xs font-extrabold text-slate-900">${moduleCount || '—'}</div>
                <div class="text-[10px] text-slate-500 font-medium">Modules</div>
              </div>
              <div class="border-x border-slate-200">
                <div class="text-xs font-extrabold text-slate-900">${topicCount || '—'}</div>
                <div class="text-[10px] text-slate-500 font-medium">Topics</div>
              </div>
              <div>
                <div class="text-xs font-extrabold text-slate-900">${projectCount || '—'}</div>
                <div class="text-[10px] text-slate-500 font-medium">Projects</div>
              </div>
            </div>
            
            <!-- Tools Badges -->
            ${visibleTools.length > 0 ? `
              <div class="mt-4 pt-3 border-t border-slate-100">
                <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tools Covered:</div>
                <div class="flex flex-wrap gap-1.5">
                  ${visibleTools.map(t => `<span class="bg-slate-100 hover:bg-orange-50 hover:text-orange-700 transition text-slate-700 text-[10.5px] px-2 py-0.5 rounded-md font-semibold">${escHtml(t)}</span>`).join('')}
                  ${extraCount > 0 ? `<span class="bg-blue-50 text-blue-700 text-[10.5px] px-2 py-0.5 rounded-md font-bold">+${extraCount} more</span>` : ''}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Card Actions Footer -->
          <div class="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <a href="${courseUrl}" class="flex-1 text-center py-2.5 px-3 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-blue-950 hover:text-white rounded-xl transition flex items-center justify-center gap-1 group/btn">
              <span>View Details & Syllabus</span>
              <span class="transition-transform group-hover/btn:translate-x-0.5">➔</span>
            </a>
            
            <button type="button" onclick="window.openApplyModal(${titleArg})" class="py-2.5 px-3.5 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 rounded-xl shadow-sm hover:shadow-md transition flex items-center gap-1 shrink-0 cursor-pointer">
              <span>Apply</span>
            </button>
          </div>

        </div>
      </div>
    `;
  }
}

export default CourseCard;
