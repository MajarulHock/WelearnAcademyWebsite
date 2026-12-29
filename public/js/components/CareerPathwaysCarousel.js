/**
 * WeLearn Academy - Career Pathways Carousel Component
 * Sourced from home-course.png design reference.
 * Features auto-sliding horizontal loop across all 13 courses, pause on hover,
 * manual prev/next navigation, touch swipe, and direct routing to course pages.
 */
import { DataService } from '../services/dataService.js?v=20261229c';
import { refreshIcons } from '../utils/icons.js';

export const CareerPathwaysCarousel = {
  autoSlideInterval: null,
  scrollStep: 360,
  isPaused: false,

  /**
   * Render the entire Career Pathways Carousel section HTML
   */
  render(programs = []) {
    if (!programs || programs.length === 0) {
      return '';
    }

    const badgeStyles = {
      orange: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      blue: 'bg-blue-500/20 text-cyan-300 border-blue-500/30',
      emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      purple: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      red: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    };

    const cardsHtml = programs.map((prog, index) => {
      const bColor = prog.badge_color || prog.badgeColor || (index % 4 === 0 ? 'purple' : index % 4 === 1 ? 'amber' : index % 4 === 2 ? 'blue' : 'orange');
      const badgeClass = badgeStyles[bColor] || badgeStyles.orange;
      const roleGoal = prog.description || prog.roleGoal || prog.heroSubtitle || 'Build Industry Skills & Real-World Projects';
      const imageSrc = prog.image_url || prog.image || '/images/hero_banner2.png';
      const badgeLabel = prog.badge || (prog.status === 'Published' ? 'JOB READY' : prog.category || 'POPULAR');
      const salaryOrOutcome = prog.salary_range || prog.salaryRange || '₹4 - 10 LPA';
      const outcomeLabel = salaryOrOutcome.toLowerCase().includes('age') ? 'TARGET TRACK' : 'AVG INDUSTRY SALARY';

      return `
        <div class="career-slide-item flex-shrink-0 w-[290px] sm:w-[320px] md:w-[340px] snap-start" data-course-id="${prog.id}">
          <a href="/course.html?id=${prog.id}" 
             onclick="if (window.openCourseModal) { window.openCourseModal('${prog.id}'); return false; }"
             class="group relative block h-[420px] rounded-3xl overflow-hidden border border-white/10 bg-[#0c1322] shadow-xl hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/20 hover:-translate-y-2 transition-all duration-500">
            
            <!-- Background Image with Zoom Effect -->
            <img src="${imageSrc}" 
                 alt="${prog.title}" 
                 loading="lazy"
                 class="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-75 group-hover:scale-110 transition duration-700 ease-out"
                 onerror="this.onerror=null; this.src='/images/hero_banner2.png';" />

            <!-- Dark Multi-Stop Gradient Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-[#050a12] via-[#050a12]/60 to-black/30 z-10"></div>
            
            <!-- Subtle Radial Glow on Hover -->
            <div class="absolute inset-0 bg-radial-gradient from-orange-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>

            <!-- Card Content -->
            <div class="relative z-20 h-full p-6 flex flex-col justify-between">
              
              <!-- Top Row: Badge & Duration -->
              <div class="flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border backdrop-blur-md ${badgeClass}">
                  <span class="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                  ${badgeLabel}
                </span>
                <span class="text-xs font-semibold text-slate-400 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/5">
                  ${prog.duration || 'Diploma'}
                </span>
              </div>

              <!-- Bottom Content: Title, Overview & Salary/Target Track -->
              <div class="space-y-3">
                <div>
                  <div class="flex items-center justify-between gap-2 text-xl sm:text-2xl font-black text-white group-hover:text-orange-400 transition-colors leading-tight">
                    <span>${prog.shortTitle || prog.title}</span>
                    <span class="text-orange-400 group-hover:translate-x-1.5 transition-transform duration-300 flex-shrink-0 text-lg">➔</span>
                  </div>
                  <p class="text-slate-300 text-xs sm:text-sm font-medium mt-1 line-clamp-2 leading-relaxed">
                    ${roleGoal}
                  </p>
                </div>

                <!-- Compensation / Target Track Outcome Block -->
                <div class="pt-3 border-t border-white/10">
                  <div>
                    <span class="block text-[10px] font-bold text-orange-400 uppercase tracking-widest">
                      ${outcomeLabel}
                    </span>
                    <span class="text-base sm:text-lg font-black text-white tracking-tight">
                      ${salaryOrOutcome}
                    </span>
                  </div>
                </div>

              </div>

            </div>
          </a>
        </div>
      `;
    }).join('');

    return `
      <section id="career-pathways" class="py-20 bg-[#050a12] text-white relative overflow-hidden border-t border-b border-white/5">
        
        <!-- Ambient Glow Elements -->
        <div class="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          
          <!-- Section Header matching home-course.png -->
          <div class="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            
            <div data-aos="fade-right">
              <span class="text-orange-500 text-xs sm:text-sm font-black uppercase tracking-[0.25em] block mb-2">
                CAREER PATHWAYS
              </span>
              <h2 class="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                Choose Your Path. <br class="hidden sm:inline" />
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500">
                  Build Your Future.
                </span>
              </h2>
            </div>

            <!-- Right Controls: View All Courses & Arrow Navigation -->
            <div class="flex items-center gap-4 self-start md:self-end" data-aos="fade-left">
              <a href="/courses.html" 
                 class="inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-white group transition-colors px-4 py-2 rounded-full border border-white/10 hover:border-orange-500/50 bg-white/5 hover:bg-white/10 backdrop-blur-sm">
                <span>View All Programs</span>
                <span class="text-orange-400 group-hover:translate-x-1 transition-transform">➔</span>
              </a>

              <!-- Prev / Next Navigation Buttons -->
              <div class="flex items-center gap-2">
                <button id="career-carousel-prev" 
                        aria-label="Previous Courses"
                        class="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-white hover:bg-orange-500 hover:border-orange-500 flex items-center justify-center transition-all duration-300 active:scale-95">
                  <span class="text-base font-bold">❮</span>
                </button>
                <button id="career-carousel-next" 
                        aria-label="Next Courses"
                        class="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-white hover:bg-orange-500 hover:border-orange-500 flex items-center justify-center transition-all duration-300 active:scale-95">
                  <span class="text-base font-bold">❯</span>
                </button>
              </div>
            </div>

          </div>

          <!-- Carousel Scrollable Container -->
          <div class="relative group/carousel">
            <div id="career-carousel-track" 
                 class="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory py-4 no-scrollbar cursor-grab active:cursor-grabbing">
              ${cardsHtml}
            </div>

            <!-- Left & Right Gradient Fade Edges -->
            <div class="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#050a12] to-transparent"></div>
            <div class="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#050a12] to-transparent"></div>
          </div>

          <!-- Carousel Footer Progress & CTA -->
          <div class="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
              <span>13+ Verified Diplomas & Fast-Track Certifications</span>
            </div>
            
            <div class="flex items-center gap-4">
              <span class="hidden sm:inline text-slate-500">Auto-sliding • Hover to pause</span>
              <a href="/courses.html" class="text-orange-400 hover:text-orange-300 font-bold inline-flex items-center gap-1">
                <span>Explore Full 2026 Catalog</span>
                <span>➔</span>
              </a>
            </div>
          </div>

        </div>
      </section>
    `;
  },

  /**
   * Initialize carousel behavior, auto-sliding, and event listeners
   */
  async init(containerId = 'programs') {
    const targetElement = document.getElementById(containerId);
    if (!targetElement) return;

    try {
      const programs = await DataService.getPrograms();
      targetElement.innerHTML = this.render(programs);
      refreshIcons();

      const track = document.getElementById('career-carousel-track');
      const prevBtn = document.getElementById('career-carousel-prev');
      const nextBtn = document.getElementById('career-carousel-next');

      if (!track) return;

      // Click Navigation
      prevBtn?.addEventListener('click', () => {
        this.scrollByCard(track, -1);
      });

      nextBtn?.addEventListener('click', () => {
        this.scrollByCard(track, 1);
      });

      // Auto-slide Timer (Slides every 3.5 seconds)
      this.startAutoSlide(track);

      // Pause on mouse hover / touch
      track.addEventListener('mouseenter', () => this.pauseAutoSlide());
      track.addEventListener('mouseleave', () => this.resumeAutoSlide(track));
      track.addEventListener('touchstart', () => this.pauseAutoSlide(), { passive: true });
      track.addEventListener('touchend', () => this.resumeAutoSlide(track), { passive: true });

      // Support Mouse Drag / Swipe
      this.enableDragScroll(track);

    } catch (err) {
      console.error('Failed to initialize CareerPathwaysCarousel:', err);
    }
  },

  /**
   * Scroll track by one card width
   */
  scrollByCard(track, direction = 1) {
    if (!track) return;
    const card = track.querySelector('.career-slide-item');
    const cardWidth = card ? card.offsetWidth + 24 : this.scrollStep; // card width + gap
    
    // Check if reached the end on next click
    const maxScrollLeft = track.scrollWidth - track.clientWidth;
    if (direction === 1 && track.scrollLeft >= maxScrollLeft - 10) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (direction === -1 && track.scrollLeft <= 10) {
      track.scrollTo({ left: maxScrollLeft, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
    }
  },

  /**
   * Start auto-sliding interval
   */
  startAutoSlide(track) {
    if (this.autoSlideInterval) clearInterval(this.autoSlideInterval);
    this.autoSlideInterval = setInterval(() => {
      if (!this.isPaused) {
        this.scrollByCard(track, 1);
      }
    }, 3500);
  },

  /**
   * Pause auto sliding
   */
  pauseAutoSlide() {
    this.isPaused = true;
  },

  /**
   * Resume auto sliding
   */
  resumeAutoSlide(track) {
    this.isPaused = false;
  },

  /**
   * Enable smooth mouse dragging on desktop
   */
  enableDragScroll(track) {
    let isDown = false;
    let startX;
    let scrollLeft;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      track.classList.add('active');
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
      this.pauseAutoSlide();
    });

    track.addEventListener('mouseleave', () => {
      isDown = false;
      track.classList.remove('active');
      this.resumeAutoSlide(track);
    });

    track.addEventListener('mouseup', () => {
      isDown = false;
      track.classList.remove('active');
      this.resumeAutoSlide(track);
    });

    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed multiplier
      track.scrollLeft = scrollLeft - walk;
    });
  }
};
