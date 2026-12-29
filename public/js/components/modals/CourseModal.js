/**
 * Course Syllabus & Details Modal Component
 * Fully responsive, pinned header + smooth scrolling body + sticky action footer.
 */
import { DataService } from '../../services/dataService.js?v=20261229c';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class CourseModal {
  static init() {
    window.openCourseModal = async function (courseId) {
      let course = await DataService.getProgramById(courseId);
      if (!course) {
        course = await DataService.getDetailedCourseById(courseId);
      }
      if (!course) return;

      const modal = document.getElementById('course-modal');
      const title = document.getElementById('modal-course-title');
      const eyebrow = document.getElementById('modal-course-eyebrow');
      const body = document.getElementById('modal-course-body');

      const badgeText = course.badge || 'JOB READY';
      const categoryText = course.category || 'Professional Track';
      const durationText = course.duration || '8 Weeks';
      const modeText = course.mode || 'Hybrid / Live';
      const salaryText = course.salary_range || course.salaryRange || '₹4 - 10 LPA';
      const enrolledText = course.enrolled_count ? `${course.enrolled_count}+` : '200+';
      const overviewText =
        course.description ||
        course.shortDesc ||
        course.heroSubtitle ||
        'Industry aligned training program with real-world hands-on projects and dedicated 1:1 lab sessions.';
      const imageSrc = course.image_url || course.image || '/images/hero_banner2.png';
      const ratingText = course.rating ? `${course.rating} / 5` : '4.8 / 5';

      let highlightsList =
        Array.isArray(course.highlights) && course.highlights.length > 0 ? course.highlights : [];
      if (highlightsList.length === 0 && course.topics) {
        highlightsList = course.topics.split(',').map((t) => t.trim()).filter(Boolean);
      }
      if (highlightsList.length === 0) {
        highlightsList = [
          'Live Interactive 1:1 Lab Sessions',
          'Real-world Portfolio Capstone Projects',
          'ISO 9001:2015 & E-MAX Certified',
          'Career Assistance & Mock Interviews',
        ];
      }

      let toolsList = Array.isArray(course.tools) && course.tools.length > 0 ? course.tools : [];
      if (toolsList.length === 0 && course.topics) {
        toolsList = course.topics.split(',').map((t) => t.trim()).filter(Boolean);
      }
      if (toolsList.length === 0) {
        toolsList = ['Modern Lab Tools', 'Cloud Workspace', 'AI Assistants', 'Portfolio Showcase'];
      }

      const certificationText =
        course.certification || 'ISO 9001:2015 & E-MAX INDIA Verified Certification (EMAX/EK91131)';
      const targetAudienceText =
        course.targetAudience || 'Students, Freshers, Job Seekers & Working Professionals';
      const waHref = `https://wa.me/918100492454?text=${encodeURIComponent(
        'Hi WeLearn Academy, I want complete details about ' + course.title
      )}`;

      if (eyebrow) eyebrow.textContent = `${categoryText} • ${badgeText}`;
      if (title) title.textContent = course.title;

      if (body) {
        body.innerHTML = `
          <!-- Scrollable Content Area -->
          <div class="modal-scroll-body">
            <!-- Full-Width Cover Banner -->
            <div class="relative w-full h-44 sm:h-56 md:h-64 bg-slate-900 overflow-hidden">
              <img
                src="${escapeHtml(imageSrc)}"
                alt="${escapeHtml(course.title)}"
                class="w-full h-full object-cover"
                onerror="this.onerror=null; this.src='/images/hero_banner2.png';"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#0a1128] via-[#0a1128]/35 to-transparent"></div>
              <div class="absolute top-3 left-3 right-3 sm:top-4 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-2">
                <span class="text-[10px] sm:text-xs font-extrabold bg-[#f95738] text-white px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                  ${escapeHtml(badgeText)}
                </span>
                <span class="text-[11px] sm:text-xs font-bold bg-black/65 backdrop-blur-md text-amber-300 px-3 py-1 rounded-full border border-white/15">
                  ★ ${escapeHtml(ratingText)}
                </span>
              </div>
              <div class="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-6 sm:right-6 text-white">
                <div class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200 bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/15">
                  <span>${escapeHtml(categoryText)}</span>
                </div>
              </div>
            </div>

            <!-- Main Content Padding -->
            <div class="p-4 sm:p-6 md:p-7 space-y-5 sm:space-y-6 bg-white">
              <!-- Quick Stats Strip -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Duration</div>
                  <div class="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5">${escapeHtml(durationText)}</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mode</div>
                  <div class="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 truncate">${escapeHtml(modeText)}</div>
                </div>
                <div class="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-center">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Salary Scope</div>
                  <div class="text-xs sm:text-sm font-extrabold text-emerald-800 mt-0.5 truncate">${escapeHtml(salaryText)}</div>
                </div>
                <div class="p-3 rounded-xl bg-blue-50/80 border border-blue-200/80 text-center">
                  <div class="text-[10px] font-bold uppercase tracking-wider text-blue-600">Enrolled</div>
                  <div class="text-xs sm:text-sm font-extrabold text-blue-900 mt-0.5">${escapeHtml(enrolledText)} Learners</div>
                </div>
              </div>

              <!-- Program Overview -->
              <div>
                <h4 class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Program Overview
                </h4>
                <p class="text-slate-700 text-xs sm:text-sm leading-relaxed">
                  ${escapeHtml(overviewText)}
                </p>
              </div>

              <!-- Key Modules -->
              <div>
                <div class="flex items-center justify-between mb-2.5">
                  <h4 class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Key Topics & Modules Covered
                  </h4>
                  <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    ${highlightsList.length} modules
                  </span>
                </div>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${highlightsList
                    .map(
                      (h) => `
                    <li class="flex items-start gap-2.5 text-xs font-medium text-slate-800 bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200/70">
                      <span class="w-4 h-4 rounded-full bg-orange-100 text-[#f95738] flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">✓</span>
                      <span class="leading-snug">${escapeHtml(h)}</span>
                    </li>`
                    )
                    .join('')}
                </ul>
              </div>

              <!-- Tools & Technologies -->
              <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
                <h4 class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5">
                  Technologies & Tools Covered
                </h4>
                <div class="flex flex-wrap gap-1.5 sm:gap-2">
                  ${toolsList
                    .map(
                      (t) =>
                        `<span class="bg-white text-slate-800 text-[11px] sm:text-xs px-2.5 py-1 rounded-lg border border-slate-200 font-semibold">${escapeHtml(t)}</span>`
                    )
                    .join('')}
                </div>
              </div>

              <!-- Certification & Audience -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-blue-950">
                  <div class="font-extrabold text-blue-900 mb-1">📜 Certification</div>
                  <div class="leading-relaxed text-slate-700">${escapeHtml(certificationText)}</div>
                </div>
                <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 text-amber-950">
                  <div class="font-extrabold text-amber-900 mb-1">🎯 Who Should Join</div>
                  <div class="leading-relaxed text-slate-700">${escapeHtml(targetAudienceText)}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pinned Bottom Action Bar (Always Visible) -->
          <div class="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <a
              href="${waHref}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-whatsapp justify-center text-xs sm:text-sm py-2.5 px-4 font-bold"
            >
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                <path d="M16.004 2.667C8.65 2.667 2.667 8.65 2.667 16.004c0 2.348.613 4.642 1.778 6.663L2.667 29.333l6.835-1.792a13.28 13.28 0 0 0 6.502 1.696h.006c7.352 0 13.333-5.983 13.333-13.336 0-3.562-1.387-6.912-3.905-9.43a13.24 13.24 0 0 0-9.434-3.804Zm0 24.318h-.005a11.05 11.05 0 0 1-5.635-1.543l-.404-.24-4.057 1.064 1.083-3.956-.263-.418a11.033 11.033 0 0 1-1.693-5.888c0-6.103 4.966-11.069 11.074-11.069 2.957 0 5.736 1.153 7.826 3.245a11 11 0 0 1 3.24 7.83c-.003 6.104-4.969 11.075-11.066 11.075Zm6.071-8.292c-.332-.166-1.967-.97-2.272-1.082-.305-.11-.527-.166-.749.167-.222.332-.86 1.082-1.054 1.304-.194.222-.388.25-.72.083-.333-.166-1.404-.518-2.675-1.65-.989-.881-1.656-1.97-1.85-2.303-.194-.332-.02-.512.145-.677.15-.149.333-.388.499-.582.167-.194.222-.333.333-.555.111-.222.055-.416-.028-.582-.083-.166-.749-1.803-1.026-2.469-.27-.649-.544-.561-.749-.571a13.4 13.4 0 0 0-.638-.011c-.222 0-.582.083-.887.416s-1.165 1.138-1.165 2.775 1.193 3.218 1.359 3.44c.166.222 2.348 3.584 5.687 5.026.794.343 1.414.548 1.897.701.797.253 1.523.217 2.096.132.639-.096 1.967-.804 2.244-1.581.278-.777.278-1.442.194-1.581-.083-.138-.305-.222-.637-.388Z"/>
              </svg>
              <span>Inquire on WhatsApp</span>
            </a>
            <button
              type="button"
              id="modal-course-enroll-btn"
              class="btn-primary justify-center text-xs sm:text-sm py-2.5 px-6 font-bold"
            >
              <span>Enroll Now</span>
              <span>➔</span>
            </button>
          </div>
        `;

        const enrollBtn = body.querySelector('#modal-course-enroll-btn');
        enrollBtn?.addEventListener('click', () => {
          window.closeCourseModal();
          if (typeof window.openApplyModal === 'function') {
            window.openApplyModal(course.title);
          }
        });

        const scrollBody = body.querySelector('.modal-scroll-body');
        if (scrollBody) scrollBody.scrollTop = 0;
      }

      modal?.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeCourseModal = function () {
      document.getElementById('course-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };

    // Global backdrop click-to-close & Escape key handler for all modals
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-backdrop.active');
        if (activeModal) {
          activeModal.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    });
  }
}

export default CourseModal;
