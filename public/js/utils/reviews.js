/**
 * Public Testimonials / Reviews Live Renderer & Submission Modal
 * Loads approved reviews from /api/reviews and allows anyone to submit a review
 * (held as "pending" until approved by Admin / Super Admin in /admin/reviews).
 */
(function () {
  if (window.__wlReviewsInitialized) return;
  window.__wlReviewsInitialized = true;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderStars(rating) {
    const r = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  const TAG_COLORS = [
    'bg-green-100 text-green-800',
    'bg-blue-100 text-blue-900',
    'bg-purple-100 text-purple-900',
    'bg-amber-100 text-amber-900',
  ];

  function createReviewModal() {
    let modal = document.getElementById('wl-review-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'wl-review-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Write a Review');
    modal.innerHTML = `
      <div class="modal-container modal-container--wide" style="max-width: 540px;">
        <div class="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#0a1128] text-white border-b border-white/10">
          <div>
            <div class="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">SHARE YOUR EXPERIENCE</div>
            <h3 class="text-lg sm:text-xl font-extrabold text-white leading-snug">Write a Review</h3>
          </div>
          <button type="button" data-close-review-modal aria-label="Close review popup"
            class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#f95738] text-white flex items-center justify-center shrink-0 transition cursor-pointer border border-white/15">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <form id="wl-review-form" class="modal-scroll-body p-5 sm:p-7 space-y-4 bg-white">
          <div id="wl-review-feedback" class="hidden p-3 rounded-xl text-xs font-semibold"></div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Your Rating *</label>
            <div id="wl-star-picker" class="flex items-center gap-1.5">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `<button type="button" data-star="${n}" class="text-2xl leading-none transition transform hover:scale-110 cursor-pointer text-amber-400" aria-label="${n} star">★</button>`
                )
                .join('')}
              <span id="wl-star-label" class="ml-2 text-xs font-bold text-slate-500">5 / 5</span>
            </div>
            <input type="hidden" name="rating" id="wl-review-rating" value="5" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
              <input type="text" name="name" required maxlength="80" placeholder="e.g. Riya Mondal"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Course / Role *</label>
              <input type="text" name="role" required maxlength="80" placeholder="e.g. Data Analysis Student"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Email (private, optional)</label>
              <input type="email" name="email" maxlength="120" placeholder="you@example.com"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Highlight Tag (optional)</label>
              <input type="text" name="tag" maxlength="50" placeholder="e.g. Great 1:1 Lab Mentors"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Your Review / Experience *</label>
            <textarea name="quote" required minlength="10" maxlength="800" rows="4"
              placeholder="Tell others how WeLearn Academy helped you learn and grow..."
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition resize-y"></textarea>
          </div>

          <p class="text-[11px] text-slate-500">
            All reviews are reviewed by our team before appearing publicly on the website.
          </p>

          <button type="submit" class="btn-primary w-full py-3 text-xs font-bold justify-center cursor-pointer">
            Submit Review ➔
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close-review-modal]')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    // Interactive Star Rating
    const ratingInput = modal.querySelector('#wl-review-rating');
    const starLabel = modal.querySelector('#wl-star-label');
    const starBtns = Array.from(modal.querySelectorAll('#wl-star-picker button[data-star]'));
    const paintStars = (val) => {
      starBtns.forEach((btn) => {
        const s = Number(btn.getAttribute('data-star'));
        btn.classList.toggle('text-amber-400', s <= val);
        btn.classList.toggle('text-slate-300', s > val);
      });
      if (starLabel) starLabel.textContent = `${val} / 5`;
      if (ratingInput) ratingInput.value = String(val);
    };
    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => paintStars(Number(btn.getAttribute('data-star'))));
    });

    // Submit handler
    const form = modal.querySelector('#wl-review-form');
    const feedback = modal.querySelector('#wl-review-feedback');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const orig = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
      feedback.className = 'hidden p-3 rounded-xl text-xs font-semibold';

      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          feedback.className = 'p-3 rounded-xl text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-800';
          feedback.textContent = json.message || 'Thank you! Your review will appear after admin approval.';
          form.reset();
          paintStars(5);
        } else {
          feedback.className = 'p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700';
          feedback.textContent = json.error || 'Could not submit your review.';
        }
      } catch {
        feedback.className = 'p-3 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700';
        feedback.textContent = 'Network error. Please try again.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = orig;
      }
    });

    return modal;
  }

  window.openReviewModal = function () {
    const modal = createReviewModal();
    const fb = modal.querySelector('#wl-review-feedback');
    if (fb) fb.className = 'hidden p-3 rounded-xl text-xs font-semibold';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  async function initTestimonials() {
    const section = document.getElementById('testimonials');
    if (!section) return;

    // Add "Write a Review" button right under section heading
    const header = section.querySelector('.text-center');
    if (header && !header.querySelector('[data-open-review-btn]')) {
      const btnWrap = document.createElement('div');
      btnWrap.className = 'mt-5';
      btnWrap.innerHTML = `
        <button type="button" data-open-review-btn class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0a1128] hover:bg-[#f95738] text-white text-xs font-bold shadow-md transition-all cursor-pointer">
          <span>⭐ Write a Review / Share Your Story</span>
        </button>
      `;
      btnWrap.querySelector('button').addEventListener('click', window.openReviewModal);
      header.appendChild(btnWrap);
    }

    // Fetch live approved reviews
    try {
      const res = await fetch(`/api/reviews?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data) || json.data.length === 0) return;

      const grid = section.querySelector('.grid');
      if (!grid) return;

      grid.innerHTML = json.data
        .map((r, idx) => {
          const tagClass = TAG_COLORS[idx % TAG_COLORS.length];
          const avatarBg = r.avatarBg || 'bg-blue-900';
          return `
            <div class="bg-slate-50 rounded-3xl p-8 border border-slate-200 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div class="text-amber-400 text-sm tracking-wider" aria-label="${Number(r.rating) || 5} out of 5 stars">${renderStars(r.rating)}</div>
                  ${r.tag ? `<span class="${tagClass} text-[10px] font-bold px-2.5 py-0.5 rounded-full">${escapeHtml(r.tag)}</span>` : ''}
                </div>
                <p class="text-slate-700 text-xs sm:text-sm leading-relaxed italic mb-6">
                  "${escapeHtml(r.quote)}"
                </p>
              </div>
              <div class="flex items-center gap-3 pt-4 border-t border-slate-200">
                <div class="w-10 h-10 rounded-full ${escapeHtml(avatarBg)} text-white font-bold flex items-center justify-center text-sm shadow-md shrink-0">
                  ${escapeHtml(r.initials || (r.name || 'S').slice(0, 2).toUpperCase())}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 text-xs truncate">${escapeHtml(r.name)}</div>
                  <div class="text-[11px] text-slate-500 truncate">${escapeHtml(r.role || 'WeLearn Student')}</div>
                </div>
              </div>
            </div>
          `;
        })
        .join('');
    } catch {
      // Keep static fallback testimonials intact
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTestimonials, { once: true });
  } else {
    initTestimonials();
  }
})();
