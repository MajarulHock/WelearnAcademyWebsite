/**
 * Online Admission / Application Modal Component
 * Self-hydrating so it works identically on Home, Courses, Course Detail, and Contact pages.
 */
import { DataService } from '../../services/dataService.js?v=20261229c';
import { Toast } from '../Toast.js';
import { fireConfetti } from '../../utils/confetti.js';
import { refreshIcons } from '../../utils/icons.js';

function getApplyModalHtml() {
  return `
    <div class="modal-container modal-container--wide" style="max-width: 600px;">
      <div class="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#0a1128] text-white border-b border-white/10">
        <div>
          <div class="text-[10px] font-extrabold text-orange-400 uppercase tracking-widest">OFFICIAL REGISTRATION</div>
          <h3 class="text-lg sm:text-xl font-extrabold text-white leading-snug">Online Admission Application</h3>
        </div>
        <button type="button" data-close-apply-modal aria-label="Close application popup"
          class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#f95738] text-white flex items-center justify-center shrink-0 transition-all cursor-pointer border border-white/15">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <form id="apply-form" toolname="submit_admission" tooldescription="Submit an online admission application for a WeLearn Academy course." class="modal-scroll-body p-5 sm:p-7 space-y-4 bg-white">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Selected Program</label>
          <input type="text" id="apply-course-input" name="courseTitle" readonly value="Free Career Counselling"
            class="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-blue-950" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Candidate Full Name *</label>
            <input type="text" name="fullName" required placeholder="e.g. Rahul Sen"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">WhatsApp Mobile Number *</label>
            <input type="tel" name="phone" required placeholder="+91 81004 92454"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
            <input type="email" name="email" required placeholder="rahul@example.com"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Guardian / Parent Name</label>
            <input type="text" name="guardianName" placeholder="For school/college students"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Preferred Class Timing</label>
          <select name="batchPreference"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none bg-white transition">
            <option value="Morning (9:00 AM - 12:00 PM)">Morning (9:00 AM - 12:00 PM)</option>
            <option value="Afternoon (12:00 PM - 4:00 PM)">Afternoon (12:00 PM - 4:00 PM)</option>
            <option value="Evening (4:00 PM - 8:00 PM)">Evening (4:00 PM - 8:00 PM)</option>
            <option value="Weekend Intensive Batch (Saturday & Sunday)">Weekend Intensive Batch (Saturday & Sunday)</option>
          </select>
        </div>

        <div class="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
          ✓ Includes 1:1 Computer Workstation guarantee, digital study materials, and ISO 9001:2015 E-MAX certificate.
        </div>

        <button type="submit" class="btn-primary w-full py-3.5 text-xs font-bold justify-center cursor-pointer">
          Confirm Admission Registration ➔
        </button>
      </form>
    </div>
  `;
}

export class ApplyModal {
  static ensureModal() {
    let modal = document.getElementById('apply-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'apply-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Online Admission Application');

    // Always render canonical modal HTML so every page has valid named inputs & close buttons
    modal.innerHTML = getApplyModalHtml();
    refreshIcons();

    if (!modal.dataset.boundClose) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('[data-close-apply-modal]')) {
          window.closeApplyModal();
        }
      });
      modal.dataset.boundClose = '1';
    }

    const form = modal.querySelector('#apply-form');
    if (form && !form.dataset.boundSubmit) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Submitting...';
        }

        const formData = new FormData(form);
        const dataObj = Object.fromEntries(formData.entries());

        try {
          const response = await DataService.submitAdmission(dataObj);
          window.closeApplyModal();
          Toast.show(
            'Admission Registration Confirmed!',
            `Your Student Registration ID is ${response.registrationId}. Our counselor will contact you shortly.`,
            '🎓',
            6000
          );
          fireConfetti();
          form.reset();
        } catch (err) {
          Toast.show(
            'Submission Error',
            err?.message || 'Please try again or contact our helpline directly at +91 6291124527.',
            '⚠️',
            5500
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }
      });
      form.dataset.boundSubmit = '1';
    }

    return modal;
  }

  static init() {
    ApplyModal.ensureModal();

    window.openApplyModal = function (courseName = 'Free Career Counselling') {
      const modal = ApplyModal.ensureModal();
      const input = document.getElementById('apply-course-input');
      if (input) input.value = courseName || 'Free Career Counselling';
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeApplyModal = function () {
      document.getElementById('apply-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (!window.__wlApplyEscapeBound) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('apply-modal')?.classList.contains('active')) {
          window.closeApplyModal();
        }
      });
      window.__wlApplyEscapeBound = true;
    }
  }
}

export default ApplyModal;
