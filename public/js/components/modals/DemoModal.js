/**
 * Free 1:1 Lab Demo Booking Modal Component
 * Self-hydrating so it works identically on Home, Courses, Course Detail, and Contact pages.
 */
import { DataService } from '../../services/dataService.js?v=20261229c';
import { Toast } from '../Toast.js';
import { fireConfetti } from '../../utils/confetti.js';
import { refreshIcons } from '../../utils/icons.js';

function getDemoModalHtml() {
  return `
    <div class="modal-container modal-container--wide" style="max-width: 560px;">
      <div class="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#0a1128] text-white border-b border-white/10">
        <div>
          <div class="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">EXPERIENCE 1:1 COMPUTER LAB</div>
          <h3 class="text-lg sm:text-xl font-extrabold text-white leading-snug">Book Free 1:1 Demo Class</h3>
        </div>
        <button type="button" data-close-demo-modal aria-label="Close demo booking popup"
          class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#f95738] text-white flex items-center justify-center shrink-0 transition-all cursor-pointer border border-white/15">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <form id="demo-form" toolname="book_demo_class" tooldescription="Book a free 1:1 computer lab demo class at WeLearn Academy." class="modal-scroll-body p-5 sm:p-7 space-y-4 bg-white">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
          <input type="text" name="fullName" required placeholder="e.g. Priyo Chatterjee"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Mobile / WhatsApp Phone *</label>
            <input type="tel" name="phone" required placeholder="+91 81000 00000"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
            <input type="email" name="email" required placeholder="priyo@example.com"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none transition" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Demo Track</label>
          <select name="courseTitle"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-orange-100 focus:border-orange-500 focus:outline-none bg-white transition">
            <option value="AI Automation & Python Lab Demo">AI Automation & Python Lab Demo</option>
            <option value="Full-Stack Web & ReactJS Demo">Full-Stack Web & ReactJS Demo</option>
            <option value="Data Analytics & Power BI Demo">Data Analytics & Power BI Demo</option>
            <option value="Tally Prime & GST Accounting Demo">Tally Prime & GST Accounting Demo</option>
            <option value="SmartIzen Kids Coding Demo">SmartIzen Kids Coding Demo</option>
          </select>
        </div>

        <button type="submit" class="btn-primary w-full py-3.5 text-xs font-bold justify-center cursor-pointer">
          Confirm Free Demo Slot ➔
        </button>
      </form>
    </div>
  `;
}

export class DemoModal {
  static ensureModal() {
    let modal = document.getElementById('demo-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'demo-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Book Free 1:1 Demo Class');

    modal.innerHTML = getDemoModalHtml();
    refreshIcons();

    if (!modal.dataset.boundClose) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('[data-close-demo-modal]')) {
          window.closeDemoModal();
        }
      });
      modal.dataset.boundClose = '1';
    }

    const form = modal.querySelector('#demo-form');
    if (form && !form.dataset.boundSubmit) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Booking...';
        }

        const formData = new FormData(form);
        const dataObj = Object.fromEntries(formData.entries());

        try {
          const result = await DataService.submitDemoRequest(dataObj);
          window.closeDemoModal();
          Toast.show(
            'Free Demo Class Booked!',
            `Pass Code: ${result.slotId}. Our desk will confirm your 1:1 workstation slot shortly.`,
            '💻',
            6000
          );
          fireConfetti();
          form.reset();
        } catch (err) {
          Toast.show(
            'Booking Error',
            err?.message || 'Unable to reserve demo slot. Please call our desk at +91 6291124527.',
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
    DemoModal.ensureModal();

    window.openDemoModal = function (trackName = '') {
      const modal = DemoModal.ensureModal();
      const select = modal.querySelector('select[name="courseTitle"]');
      if (select && trackName) {
        const match = Array.from(select.options).find((o) =>
          o.value.toLowerCase().includes(trackName.toLowerCase())
        );
        if (match) select.value = match.value;
      }
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeDemoModal = function () {
      document.getElementById('demo-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (!window.__wlDemoEscapeBound) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('demo-modal')?.classList.contains('active')) {
          window.closeDemoModal();
        }
      });
      window.__wlDemoEscapeBound = true;
    }
  }
}

export default DemoModal;
