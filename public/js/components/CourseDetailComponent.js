/**
 * Reusable Course Detail Component
 * Student-first, mobile-responsive course prospectus page hydrated from live MySQL + /data/courses.json.
 */
import { CourseCard } from './CourseCard.js';

const WA_ICON = (cls = 'w-4 h-4 shrink-0') =>
  `<svg class="${cls}" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 2.667C8.65 2.667 2.667 8.65 2.667 16.004c0 2.348.613 4.642 1.778 6.663L2.667 29.333l6.835-1.792a13.28 13.28 0 0 0 6.502 1.696h.006c7.352 0 13.333-5.983 13.333-13.336 0-3.562-1.387-6.912-3.905-9.43a13.24 13.24 0 0 0-9.434-3.804Zm0 24.318h-.005a11.05 11.05 0 0 1-5.635-1.543l-.404-.24-4.057 1.064 1.083-3.956-.263-.418a11.033 11.033 0 0 1-1.693-5.888c0-6.103 4.966-11.069 11.074-11.069 2.957 0 5.736 1.153 7.826 3.245a11 11 0 0 1 3.24 7.83c-.003 6.104-4.969 11.075-11.066 11.075Zm6.071-8.292c-.332-.166-1.967-.97-2.272-1.082-.305-.11-.527-.166-.749.167-.222.332-.86 1.082-1.054 1.304-.194.222-.388.25-.72.083-.333-.166-1.404-.518-2.675-1.65-.989-.881-1.656-1.97-1.85-2.303-.194-.332-.02-.512.145-.677.15-.149.333-.388.499-.582.167-.194.222-.333.333-.555.111-.222.055-.416-.028-.582-.083-.166-.749-1.803-1.026-2.469-.27-.649-.544-.561-.749-.571a13.4 13.4 0 0 0-.638-.011c-.222 0-.582.083-.887.416s-1.165 1.138-1.165 2.775 1.193 3.218 1.359 3.44c.166.222 2.348 3.584 5.687 5.026.794.343 1.414.548 1.897.701.797.253 1.523.217 2.096.132.639-.096 1.967-.804 2.244-1.581.278-.777.278-1.442.194-1.581-.083-.138-.305-.222-.637-.388Z"/></svg>`;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsArg(str) {
  return JSON.stringify(String(str ?? '')).replace(/"/g, '&quot;');
}

export class CourseDetailComponent {
  static render(course, relatedCourses = []) {
    if (!course) {
      return `
        <div class="py-24 text-center container-custom">
          <div class="text-5xl mb-4">🔍</div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Course Not Found</h2>
          <p class="text-slate-600 text-sm mt-2">The requested program could not be located in our catalog.</p>
          <a href="/courses.html" class="btn-primary mt-6 inline-flex items-center gap-2">Browse All Courses ➔</a>
        </div>
      `;
    }

    const whyList = Array.isArray(course.whyThisCourse) ? course.whyThisCourse : [];
    const curriculumList = Array.isArray(course.curriculum) ? course.curriculum : [];
    const toolsList = Array.isArray(course.tools) ? course.tools : [];
    const projectsList = Array.isArray(course.projects) ? course.projects : [];
    const careersList = Array.isArray(course.careerOutcomes) ? course.careerOutcomes : [];
    const addOnsList = Array.isArray(course.addOns) ? course.addOns : [];
    const faqsList = Array.isArray(course.faqs) ? course.faqs : [];
    const details = course.details || {};

    const slug = course.slug || course.id || 'course';
    const syllabusUrl = `/api/syllabus-pdf?id=${encodeURIComponent(slug)}&title=${encodeURIComponent(course.title || '')}`;
    const syllabusFile = `WeLearn-Syllabus-${String(course.shortTitle || course.title || 'course').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}.pdf`;
    const waInquiryUrl = `https://wa.me/918100492454?text=${encodeURIComponent('Hi WeLearn Academy, I want full details, fee structure & syllabus for ' + course.title)}`;
    const imageSrc = course.image || course.image_url || '/images/hero_banner2.png';
    const rating = course.rating ? Number(course.rating).toFixed(1) : '4.8';
    const enrolled = Number(course.enrolled_count || 0);
    const totalTopics = curriculumList.reduce((sum, m) => sum + (Array.isArray(m.topics) ? m.topics.length : 0), 0);
    const salaryRange = course.salary_range || '₹3.5 - 8 LPA';
    const trainingMode = details.mode || course.mode || 'Hybrid (Classroom + 1:1 Lab)';
    const duration = details.duration || course.duration || 'Flexible';
    const eligibility = details.eligibility || '10th / 12th / Graduates / Beginners';
    const batchSchedule = details.batchSchedule || 'Morning, Afternoon, Evening & Weekend Batches';
    const certification = details.certification || 'ISO 9001:2015 & E-MAX INDIA Certified Certificate';

    const masterHighlights = curriculumList.length > 0
      ? curriculumList.slice(0, 6).map(m => m.title).filter(Boolean)
      : toolsList.slice(0, 6);

    const whoShouldJoin = [
      { label: 'Students & Freshers', desc: '10th, 12th & college learners looking for job-ready practical skills.' },
      { label: 'Career Switchers', desc: 'Graduates or professionals moving into high-demand digital & IT roles.' },
      { label: 'Job Seekers', desc: 'Candidates who want portfolio projects, resume polish & placement support.' },
      { label: 'Entrepreneurs & Freelancers', desc: 'Founders & freelancers wanting real hands-on workflow mastery.' },
    ];

    const batches = [
      { icon: '🌅', title: 'Morning Batch', time: '9:00 AM – 12:00 PM', days: 'Mon – Fri (Flexible)', tag: 'Popular for Students' },
      { icon: '☀️', title: 'Afternoon Batch', time: '1:00 PM – 4:00 PM', days: 'Mon – Fri (Flexible)', tag: 'Quiet Lab Hours' },
      { icon: '🌆', title: 'Evening Batch', time: '5:00 PM – 8:00 PM', days: 'Mon – Fri (Flexible)', tag: 'Working Professionals' },
      { icon: '📅', title: 'Weekend Special', time: '10:00 AM – 2:00 PM', days: 'Sat & Sun', tag: 'Fast-Track Option' },
    ];

    const journeySteps = [
      { num: '01', title: 'Free Demo & Counseling', desc: 'Explore the lab, syllabus, and batch schedule with faculty before enrolling.' },
      { num: '02', title: '1:1 Practical Lab Training', desc: 'Learn every topic hands-on on your own dedicated PC workstation.' },
      { num: '03', title: 'Real-World Portfolio Projects', desc: 'Build verified projects and showcase work in job interviews or freelancing.' },
      { num: '04', title: 'Certification & Placement', desc: 'Earn ISO 9001:2015 / E-MAX certification plus mock interviews & referrals.' },
    ];

    const subNavItems = [
      { href: '#overview', label: 'Overview' },
      { href: '#curriculum', label: `Syllabus (${curriculumList.length})` },
      toolsList.length ? { href: '#tools', label: `Tools (${toolsList.length})` } : null,
      projectsList.length ? { href: '#projects', label: `Projects (${projectsList.length})` } : null,
      careersList.length ? { href: '#career', label: 'Careers' } : null,
      { href: '#batches', label: 'Batches & Cert' },
      addOnsList.length ? { href: '#add-ons', label: 'Add-ons' } : null,
      faqsList.length ? { href: '#faqs', label: 'FAQs' } : null,
      { href: '#enroll', label: 'Enroll' },
    ].filter(Boolean);

    return `
      <!-- ==================== COURSE HERO SECTION ==================== -->
      <section class="relative bg-[#050811] text-white py-10 sm:py-16 lg:py-20 overflow-hidden border-b border-white/10">
        <div class="absolute inset-0 z-0 overflow-hidden">
          <img src="/images/courses-bg.png" alt="" aria-hidden="true"
            class="w-full h-full object-cover object-right select-none pointer-events-none opacity-25" />
          <div class="hidden lg:block absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-[#050811] via-[#050811]/95 to-transparent pointer-events-none"></div>
          <div class="lg:hidden absolute inset-0 bg-[#050811]/88 pointer-events-none"></div>
          <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050811] to-transparent pointer-events-none"></div>
        </div>
        <div class="absolute inset-0 bg-[radial-gradient(#f95738_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none"></div>

        <div class="container-custom relative z-10">
          <!-- Breadcrumb -->
          <nav class="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mb-5" aria-label="Breadcrumb">
            <a href="/" class="hover:text-white transition">Home</a>
            <span>/</span>
            <a href="/courses.html" class="hover:text-white transition">Courses</a>
            <span>/</span>
            <a href="/courses.html?category=${encodeURIComponent(course.category || 'All')}" class="hover:text-white transition">${esc(course.category)}</a>
            <span>/</span>
            <span class="text-orange-400 font-semibold truncate max-w-[220px] sm:max-w-none">${esc(course.shortTitle || course.title)}</span>
          </nav>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <!-- Hero Left -->
            <div class="lg:col-span-7 space-y-5">
              <!-- Badges -->
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/35 text-[11px] font-extrabold uppercase tracking-wider">
                  ${esc(course.category)}
                </span>
                <span class="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
                  🔥 ${esc(course.badge || 'JOB READY')}
                </span>
                <span class="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 text-[11px] font-bold inline-flex items-center gap-1">
                  <span>★ ${rating}</span>
                  ${enrolled > 0 ? `<span class="text-slate-300 font-medium">· ${enrolled}+ Learners</span>` : ''}
                </span>
              </div>

              <!-- Title & Tagline -->
              <div class="space-y-3">
                <h1 class="text-2xl sm:text-4xl lg:text-[42px] font-black text-white leading-[1.14] tracking-tight">
                  ${esc(course.title)}
                </h1>
                <p class="text-orange-300 text-sm sm:text-base font-semibold">
                  ${esc(course.heroSubtitle || '')}
                </p>
                ${course.shortDesc && course.shortDesc !== course.heroSubtitle ? `
                  <p class="text-slate-300 text-sm sm:text-[15px] leading-relaxed max-w-2xl">
                    ${esc(course.shortDesc)}
                  </p>
                ` : ''}
              </div>

              <!-- At-a-Glance 4-Metric Strip -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div class="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div class="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">Duration</div>
                  <div class="text-sm font-extrabold text-white mt-0.5">${esc(duration)}</div>
                </div>
                <div class="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div class="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">Syllabus</div>
                  <div class="text-sm font-extrabold text-white mt-0.5">${curriculumList.length} Modules · ${totalTopics} Topics</div>
                </div>
                <div class="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div class="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">Training Mode</div>
                  <div class="text-xs sm:text-sm font-extrabold text-amber-300 mt-0.5">1:1 Lab Practical</div>
                </div>
                <div class="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <div class="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">Avg Salary</div>
                  <div class="text-sm font-extrabold text-emerald-400 mt-0.5">${esc(salaryRange)}</div>
                </div>
              </div>

              <!-- Primary Action Buttons -->
              <div class="flex flex-wrap items-center gap-2.5 pt-2">
                <button type="button" onclick="window.openApplyModal(${jsArg(course.title)})"
                  class="btn-primary text-xs sm:text-sm font-bold px-6 py-3.5 shadow-glow cursor-pointer">
                  <span>Enroll Now</span>
                  <span>➔</span>
                </button>

                <a href="${esc(waInquiryUrl)}" target="_blank" rel="noopener noreferrer"
                  class="btn-whatsapp text-xs sm:text-sm font-bold px-5 py-3.5">
                  ${WA_ICON('w-4 h-4 shrink-0')}
                  <span>WhatsApp Inquiry</span>
                </a>

                <a href="${esc(syllabusUrl)}" download="${esc(syllabusFile)}"
                  class="px-5 py-3.5 rounded-full bg-white/10 hover:bg-orange-500 text-white text-xs sm:text-sm font-bold transition border border-white/20 hover:border-orange-400 inline-flex items-center gap-2 cursor-pointer">
                  <i data-lucide="download" class="w-4 h-4"></i>
                  <span>Download Syllabus PDF</span>
                </a>

                <button type="button" id="copy-course-link-btn" title="Copy course page link"
                  class="p-3.5 rounded-full bg-white/[0.08] hover:bg-white/20 text-slate-200 border border-white/15 transition cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold">
                  <i data-lucide="share-2" class="w-4 h-4"></i>
                  <span class="hidden sm:inline">Share</span>
                </button>
              </div>
            </div>

            <!-- Hero Right: Program Snapshot Card -->
            <div class="lg:col-span-5">
              <div class="bg-[#0b1329]/95 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-white/15 shadow-2xl space-y-5">
                <div class="relative h-48 sm:h-52 rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
                  <img src="${esc(imageSrc)}" alt="${esc(course.title)}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='/images/hero_banner2.png';" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#0b1329] via-transparent to-black/25"></div>
                  <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span class="bg-black/75 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 text-[11px] font-bold text-amber-300">
                      📍 Amtala Campus · Open 7 Days
                    </span>
                    ${course.number ? `<span class="bg-orange-600/95 px-2.5 py-1 rounded-full text-[10px] font-extrabold text-white font-mono">TRACK ${esc(course.number)}</span>` : ''}
                  </div>
                </div>

                <div>
                  <div class="text-[11px] font-extrabold uppercase tracking-wider text-orange-400 mb-2.5">Program Snapshot</div>
                  <dl class="divide-y divide-white/10 text-xs">
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Duration</dt>
                      <dd class="font-bold text-white text-right">${esc(duration)}</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Training Mode</dt>
                      <dd class="font-semibold text-slate-200 text-right">${esc(trainingMode)}</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Eligibility</dt>
                      <dd class="font-semibold text-slate-200 text-right">${esc(eligibility)}</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Projects & Labs</dt>
                      <dd class="font-bold text-emerald-400 text-right">${projectsList.length} Portfolio Projects · 1:1 PC</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Batches</dt>
                      <dd class="font-semibold text-orange-300 text-right">${esc(batchSchedule)}</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 py-2">
                      <dt class="text-slate-400 shrink-0">Certification</dt>
                      <dd class="font-bold text-amber-300 text-right">ISO 9001:2015 / E-MAX</dd>
                    </div>
                    <div class="flex items-start justify-between gap-3 pt-2">
                      <dt class="text-slate-400 shrink-0">Course Fee</dt>
                      <dd class="font-bold text-white text-right">Easy Monthly Installments</dd>
                    </div>
                  </dl>
                </div>

                <div class="space-y-2.5 pt-1">
                  <button type="button" onclick="window.openDemoModal(${jsArg(course.title)})"
                    class="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-xs shadow-lg transition cursor-pointer">
                    Book Free 1:1 Demo Class ➔
                  </button>
                  <div class="text-[11px] text-center text-slate-400">
                    📞 Admissions Helpline: <a href="tel:+916291124527" class="text-orange-400 font-bold hover:underline">+91 6291124527</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== STICKY IN-PAGE NAVIGATION (MOBILE + DESKTOP) ==================== -->
      <nav id="course-subnav" class="sticky top-[56px] sm:top-[64px] z-30 bg-[#070d1b]/95 backdrop-blur-md border-b border-white/10">
        <div class="container-custom flex items-center justify-between gap-3 py-2.5">
          <div class="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 text-xs font-semibold flex-1 min-w-0">
            ${subNavItems.map((n, idx) => `
              <a href="${n.href}" data-subnav-link="${n.href}"
                class="course-subnav-pill whitespace-nowrap px-3 py-1.5 rounded-full transition ${idx === 0 ? 'bg-orange-600 text-white' : 'text-slate-300 hover:text-white hover:bg-white/10'}">
                ${esc(n.label)}
              </a>
            `).join('')}
          </div>
          <button type="button" onclick="window.openApplyModal(${jsArg(course.title)})"
            class="hidden md:inline-flex btn-primary text-xs font-bold py-2 px-4 shrink-0 cursor-pointer">
            Enroll Now
          </button>
        </div>
      </nav>

      <!-- ==================== SECTION 1: OVERVIEW, OUTCOMES & ELIGIBILITY ==================== -->
      <section id="overview" class="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-28">
        <div class="container-custom space-y-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <!-- What You Will Master -->
            <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-[11px] font-bold uppercase tracking-wider mb-3">
                🎯 Course Overview
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                What You Will Master in This Program
              </h2>
              <p class="text-slate-600 text-sm leading-relaxed mt-2">
                ${esc(course.shortDesc || course.description || course.heroSubtitle)}
              </p>

              ${masterHighlights.length > 0 ? `
                <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${masterHighlights.map(item => `
                    <div class="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <span class="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">✓</span>
                      <span class="text-xs sm:text-[13px] font-semibold text-slate-800 leading-snug">${esc(item)}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <!-- Who Should Join & Prerequisites -->
            <div class="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
              <div>
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-[11px] font-bold uppercase tracking-wider mb-3">
                  👥 Who Should Join
                </div>
                <h3 class="text-xl font-extrabold text-slate-900">Built For Every Career Stage</h3>
                <div class="mt-4 space-y-3">
                  ${whoShouldJoin.map(w => `
                    <div class="flex items-start gap-3">
                      <span class="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0"></span>
                      <div>
                        <div class="text-xs font-bold text-slate-900">${esc(w.label)}</div>
                        <div class="text-[11.5px] text-slate-600 leading-relaxed">${esc(w.desc)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200/80">
                <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-800 mb-1">Eligibility & Prerequisites</div>
                <div class="text-xs font-bold text-slate-900">${esc(eligibility)}</div>
                <div class="text-[11px] text-slate-600 mt-0.5">Basic reading/writing skills are enough — we teach from fundamentals upward.</div>
              </div>
            </div>
          </div>

          ${whyList.length > 0 ? `
            <div>
              <div class="text-center max-w-2xl mx-auto mb-8">
                <div class="text-xs font-extrabold text-orange-600 uppercase tracking-wider mb-1">Core Advantages</div>
                <h3 class="text-xl sm:text-3xl font-extrabold text-slate-900">Why Choose This Specialization?</h3>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                ${whyList.map(item => `
                  <div class="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                    <div class="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 border border-orange-100 flex items-center justify-center mb-4">
                      <i data-lucide="${esc(item.icon || 'check-circle')}" class="w-5 h-5"></i>
                    </div>
                    <h4 class="font-bold text-slate-900 text-sm sm:text-[15px] mb-1.5">${esc(item.title)}</h4>
                    <p class="text-slate-600 text-xs leading-relaxed">${esc(item.desc)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </section>

      <!-- ==================== SECTION 2: DETAILED INTERACTIVE SYLLABUS ==================== -->
      <section id="curriculum" class="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80 scroll-mt-28">
        <div class="container-custom">
          <div class="max-w-4xl mx-auto">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-[11px] font-bold uppercase tracking-wider mb-2.5">
                  📚 Complete Syllabus & Modules
                </div>
                <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Course <span class="text-orange-600">Curriculum</span> Roadmap
                </h2>
                <p class="text-slate-600 text-xs sm:text-sm mt-1.5">
                  <strong>${curriculumList.length} Structured Modules</strong> · <strong>${totalTopics} Practical Topics</strong> · <strong>${projectsList.length} Hands-on Projects</strong> · 2026 Academic Prospectus
                </p>
              </div>

              ${curriculumList.length > 1 ? `
                <button type="button" id="toggle-all-modules-btn" data-expanded="false"
                  class="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition cursor-pointer shrink-0">
                  Expand All Modules
                </button>
              ` : ''}
            </div>

            ${curriculumList.length > 0 ? `
              <div class="space-y-3.5" id="syllabus-accordion-list">
                ${curriculumList.map((m, idx) => {
                  const mTopics = Array.isArray(m.topics) ? m.topics : [];
                  return `
                    <details class="course-module-item group bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden transition-all duration-200 open:bg-white open:border-orange-300 open:shadow-md" ${idx === 0 ? 'open' : ''}>
                      <summary class="p-4 sm:p-5 cursor-pointer flex items-center justify-between gap-3 list-none select-none">
                        <div class="flex items-center gap-3.5 min-w-0">
                          <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white text-xs sm:text-sm font-mono font-extrabold flex items-center justify-center shrink-0 shadow-sm">
                            ${String(idx + 1).padStart(2, '0')}
                          </span>
                          <div class="min-w-0">
                            <span class="text-[10.5px] text-orange-600 font-extrabold uppercase tracking-wider block">${esc(m.module || `Module ${idx + 1}`)}</span>
                            <span class="text-slate-900 font-bold text-sm sm:text-base leading-snug block">${esc(m.title)}</span>
                          </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                          <span class="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-slate-200/80 group-open:bg-orange-100 group-open:text-orange-700 text-slate-600 text-[11px] font-bold">
                            ${mTopics.length} Topic${mTopics.length === 1 ? '' : 's'}
                          </span>
                          <span class="w-8 h-8 rounded-full bg-slate-200/80 group-open:bg-orange-100 group-open:text-orange-600 flex items-center justify-center transition">
                            <i data-lucide="chevron-down" class="w-4 h-4 transition-transform duration-300 group-open:rotate-180"></i>
                          </span>
                        </div>
                      </summary>

                      <div class="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100">
                        <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">What You'll Learn & Practice (${mTopics.length} Topics)</div>
                        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          ${mTopics.map(topic => `
                            <li class="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                              <span class="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">✓</span>
                              <span class="leading-snug">${esc(topic)}</span>
                            </li>
                          `).join('')}
                        </ul>
                      </div>
                    </details>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <div class="text-slate-800 font-bold">Custom Syllabus Available on Request</div>
                <p class="text-xs text-slate-600">Download the syllabus PDF or contact our academic team for the latest module breakdown.</p>
              </div>
            `}

            <!-- Syllabus PDF Download Banner -->
            <div class="mt-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0a1128] to-[#0f234b] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
              <div>
                <div class="text-xs font-extrabold text-amber-300 uppercase tracking-wider">📄 Printable Prospectus</div>
                <div class="text-base sm:text-lg font-extrabold mt-0.5">Take the Full Syllabus With You</div>
                <p class="text-xs text-slate-300 mt-1">Includes all ${curriculumList.length} modules, tools, projects, duration & Amtala campus contact info.</p>
              </div>
              <div class="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
                <a href="${esc(syllabusUrl)}" download="${esc(syllabusFile)}"
                  class="flex-1 sm:flex-none justify-center px-5 py-3 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold inline-flex items-center gap-2 transition shadow-md cursor-pointer">
                  <i data-lucide="download" class="w-4 h-4"></i>
                  <span>Download PDF</span>
                </a>
                <button type="button" onclick="window.openApplyModal(${jsArg(course.title + ' - Fee & Syllabus')})"
                  class="flex-1 sm:flex-none justify-center px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition cursor-pointer">
                  Ask Fee Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== SECTION 3: TOOLS & TECHNOLOGIES ==================== -->
      ${toolsList.length > 0 ? `
        <section id="tools" class="py-12 sm:py-16 bg-slate-50 border-b border-slate-200/80 scroll-mt-28">
          <div class="container-custom">
            <div class="text-center max-w-2xl mx-auto mb-9">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-2.5">
                ⚙️ Industry Software & Stack
              </div>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                ${toolsList.length} Tools & Platforms <span class="text-orange-600">You Will Master</span>
              </h2>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
              ${toolsList.map(tool => `
                <div class="px-4 py-3 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-orange-400 hover:shadow-md transition flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-orange-500 to-red-600 shrink-0"></span>
                  <span class="text-slate-800 font-bold text-xs sm:text-[13px] leading-snug">${esc(tool)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== SECTION 4: HANDS-ON PROJECTS ==================== -->
      ${projectsList.length > 0 ? `
        <section id="projects" class="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80 scroll-mt-28">
          <div class="container-custom">
            <div class="text-center max-w-2xl mx-auto mb-10">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2.5">
                🚀 Real-World Portfolio
              </div>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Hands-on <span class="text-orange-600">Projects</span> You Will Build
              </h2>
              <p class="text-slate-600 text-xs sm:text-sm mt-2">Graduate with demonstrable work to impress recruiters, employers, and freelance clients.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
              ${projectsList.map((proj, idx) => `
                <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div class="inline-flex items-center px-2.5 py-1 rounded-lg bg-orange-100 text-orange-700 text-[10.5px] font-mono font-extrabold mb-3">
                      PROJECT #${idx + 1}
                    </div>
                    <h3 class="font-bold text-slate-900 text-base mb-2 leading-snug">${esc(proj.title)}</h3>
                    <p class="text-slate-600 text-xs sm:text-[13px] leading-relaxed">${esc(proj.desc)}</p>
                  </div>
                  <div class="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold">
                    <span class="text-emerald-700">✔ Verified Portfolio Asset</span>
                    <span class="text-slate-400">Mentor Reviewed</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== SECTION 5: CAREER OUTCOMES & SALARY ==================== -->
      ${careersList.length > 0 ? `
        <section id="career" class="py-12 sm:py-16 lg:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-28">
          <div class="container-custom">
            <div class="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div class="lg:col-span-5 bg-gradient-to-br from-[#0a1128] to-[#0f2957] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-xl">
                <div>
                  <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-[11px] font-bold uppercase tracking-wider mb-3">
                    💼 Career Outlook
                  </div>
                  <h2 class="text-2xl sm:text-3xl font-extrabold leading-tight">Where This Course Can Take You</h2>
                  <p class="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">Our dedicated placement cell prepares every learner with mock interviews, ATS resumes, LinkedIn optimization, and employer referrals.</p>
                </div>
                <div class="p-4 rounded-2xl bg-white/10 border border-white/15">
                  <div class="text-[10.5px] uppercase tracking-wider text-amber-300 font-bold">Average Industry Salary Range</div>
                  <div class="text-2xl sm:text-3xl font-black text-white mt-1">${esc(salaryRange)}</div>
                  <div class="text-[11px] text-slate-300 mt-1">Varies by location, experience & portfolio strength.</div>
                </div>
              </div>

              <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col justify-between gap-6">
                <div>
                  <h3 class="text-lg font-extrabold text-slate-900 mb-4">Target Job Roles & Pathways</h3>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    ${careersList.map(role => `
                      <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                        <span class="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-sm shrink-0">💼</span>
                        <span class="text-xs sm:text-[13px] font-bold text-slate-900">${esc(role)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 pt-4 border-t border-slate-100">
                  <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Resume Workshop</span>
                  <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Mock Interviews</span>
                  <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Placement Referrals</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== SECTION 6: BATCHES, STUDENT JOURNEY & CERTIFICATION ==================== -->
      <section id="batches" class="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80 scroll-mt-28">
        <div class="container-custom space-y-14">
          <!-- Batch Timings -->
          <div>
            <div class="text-center max-w-2xl mx-auto mb-9">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-[11px] font-bold uppercase tracking-wider mb-2.5">
                🕒 Flexible Schedules
              </div>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Batch Timings & <span class="text-orange-600">Learning Schedule</span>
              </h2>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
              ${batches.map(b => `
                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-orange-300 transition">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xl">${b.icon}</span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">${esc(b.tag)}</span>
                  </div>
                  <div class="font-extrabold text-slate-900 text-sm">${esc(b.title)}</div>
                  <div class="text-orange-600 font-bold text-xs mt-1">${esc(b.time)}</div>
                  <div class="text-slate-500 text-[11px] mt-0.5">${esc(b.days)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 4-Step Student Journey -->
          <div class="max-w-5xl mx-auto">
            <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 text-center mb-8">How Your Learning Journey Works</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${journeySteps.map(s => `
                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 relative">
                  <div class="text-2xl font-black text-orange-500/80 font-mono mb-2">${s.num}</div>
                  <div class="font-bold text-slate-900 text-sm mb-1">${esc(s.title)}</div>
                  <p class="text-xs text-slate-600 leading-relaxed">${esc(s.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Official Certification Card -->
          <div class="max-w-4xl mx-auto p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-orange-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider">🏆 Verified Certification</div>
              <h3 class="text-xl font-extrabold text-slate-900">${esc(certification)}</h3>
              <p class="text-xs text-slate-600">E-MAX INDIA Affiliated Branch Code: <strong class="text-slate-900">EMAX/EK91131</strong> · ISO 9001:2015 Certified · Online Verification Enabled.</p>
            </div>
            <a href="/verify.html" class="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold transition whitespace-nowrap shrink-0">
              Verify Certificate ➔
            </a>
          </div>
        </div>
      </section>

      <!-- ==================== SECTION 7: ACADEMY ADD-ONS ==================== -->
      ${addOnsList.length > 0 ? `
        <section id="add-ons" class="py-12 sm:py-16 lg:py-20 bg-[#060a14] text-white border-b border-white/10 scroll-mt-28">
          <div class="container-custom">
            <div class="text-center max-w-2xl mx-auto mb-10">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-[11px] font-bold uppercase tracking-wider mb-2.5 border border-orange-500/30">
                ⭐ Free Included Value-Adds
              </div>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Academy Add-ons & <span class="text-orange-500">Student Perks</span>
              </h2>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              ${addOnsList.map(addon => `
                <div class="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/50 transition flex items-start gap-3.5">
                  <div class="w-9 h-9 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center justify-center text-base shrink-0">⭐</div>
                  <div>
                    <h4 class="font-bold text-white text-sm mb-0.5">${esc(addon)}</h4>
                    <p class="text-slate-400 text-xs leading-relaxed">Included at zero additional charge.</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== SECTION 8: COURSE FAQS ==================== -->
      ${faqsList.length > 0 ? `
        <section id="faqs" class="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80 scroll-mt-28">
          <div class="container-custom max-w-3xl">
            <div class="text-center mb-10">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-[11px] font-bold uppercase tracking-wider mb-2">
                ❓ Frequently Asked Questions
              </div>
              <h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Questions About <span class="text-orange-600">${esc(course.shortTitle || 'This Course')}</span>?
              </h2>
            </div>

            <div class="space-y-3">
              ${faqsList.map((faq, idx) => `
                <details class="p-5 rounded-2xl bg-slate-50 border border-slate-200 open:bg-white open:border-orange-300 open:shadow-sm cursor-pointer group" ${idx === 0 ? 'open' : ''}>
                  <summary class="font-bold text-slate-900 text-sm sm:text-[15px] flex items-center justify-between gap-3 list-none">
                    <span>${esc(faq.question)}</span>
                    <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 group-open:rotate-180 group-open:text-orange-600 transition-transform shrink-0"></i>
                  </summary>
                  <p class="text-slate-600 text-xs sm:text-sm mt-3 leading-relaxed">${esc(faq.answer)}</p>
                </details>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== SECTION 9: ENROLLMENT & COUNSELING FORM ==================== -->
      <section id="enroll" class="py-12 sm:py-16 lg:py-20 bg-slate-50 scroll-mt-28">
        <div class="container-custom">
          <div class="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div class="lg:col-span-5 space-y-4">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
                  🚀 Admissions Open 2026
                </div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  Start With a Free 1:1 Demo Class
                </h3>
                <p class="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Meet our faculty advisor at Amtala Campus to discuss batch timings, exact fee installments, and your career plan.
                </p>
                <div class="space-y-2 text-xs text-slate-700 pt-1">
                  <div class="flex items-center gap-2 font-medium"><span class="text-emerald-600 font-bold">✔</span><span>Easy monthly installments with zero interest</span></div>
                  <div class="flex items-center gap-2 font-medium"><span class="text-emerald-600 font-bold">✔</span><span>1:1 dedicated PC workstation every session</span></div>
                  <div class="flex items-center gap-2 font-medium"><span class="text-emerald-600 font-bold">✔</span><span>100% placement support & mock interviews</span></div>
                </div>
                <div class="pt-2">
                  <a href="${esc(waInquiryUrl)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp text-xs font-bold w-full justify-center py-3">
                    ${WA_ICON('w-4 h-4 shrink-0')}
                    <span>Inquire Instantly on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div class="lg:col-span-7 bg-slate-50 p-5 sm:p-7 rounded-2xl border border-slate-200">
                <h4 class="text-base sm:text-lg font-bold text-slate-900 mb-1">Quick Counseling & Enrollment Form</h4>
                <p class="text-xs text-slate-500 mb-4">Selected Course: <strong class="text-orange-600">${esc(course.title)}</strong></p>

                <form id="course-page-enroll-form" class="space-y-3.5">
                  <input type="hidden" name="courseTitle" value="${esc(course.title)}" />
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input type="text" name="fullName" required placeholder="e.g. Rahul Sen" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">WhatsApp / Phone *</label>
                      <input type="tel" name="phone" required placeholder="+91 98300 00000" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                      <input type="email" name="email" required placeholder="rahul@example.com" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Preferred Batch Timing</label>
                    <select name="batchPreference" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition">
                      <option value="Morning Batch (9 AM - 12 PM)">Morning Batch (9 AM - 12 PM)</option>
                      <option value="Afternoon Batch (1 PM - 4 PM)">Afternoon Batch (1 PM - 4 PM)</option>
                      <option value="Evening Batch (5 PM - 8 PM)">Evening Batch (5 PM - 8 PM)</option>
                      <option value="Weekend Special (Sat & Sun)">Weekend Special (Sat & Sun)</option>
                    </select>
                  </div>
                  <button type="submit" class="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md cursor-pointer">
                    <span>Confirm Free Counseling Request ➔</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== SECTION 10: RELATED PROGRAMS ==================== -->
      ${relatedCourses.length > 0 ? `
        <section class="py-12 sm:py-16 bg-white border-t border-slate-200/80 pb-24 md:pb-16">
          <div class="container-custom">
            <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 mb-8">
              <div>
                <div class="text-xs font-extrabold text-orange-600 uppercase tracking-wider mb-1">Explore More Tracks</div>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Related Programs</h3>
              </div>
              <a href="/courses.html" class="text-xs font-bold text-blue-900 hover:text-orange-600 transition flex items-center gap-1">
                <span>View All Courses</span>
                <span>➔</span>
              </a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              ${relatedCourses.map((rc, idx) => CourseCard.render(rc, idx)).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- ==================== MOBILE STICKY BOTTOM ACTION BAR ==================== -->
      <div class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#070d1b]/95 backdrop-blur-md border-t border-white/15 px-3 py-2.5 flex items-center gap-2 shadow-2xl">
        <button type="button" onclick="window.openApplyModal(${jsArg(course.title)})"
          class="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs font-bold shadow-md">
          Enroll Now
        </button>
        <a href="${esc(syllabusUrl)}" download="${esc(syllabusFile)}"
          class="py-2.5 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5">
          <i data-lucide="download" class="w-3.5 h-3.5"></i>
          <span>PDF</span>
        </a>
        <a href="${esc(waInquiryUrl)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Inquiry"
          class="p-2.5 rounded-xl bg-[#25D366] text-white inline-flex items-center justify-center shrink-0">
          ${WA_ICON('w-4 h-4')}
        </a>
      </div>
    `;
  }
}

export default CourseDetailComponent;
