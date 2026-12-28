/**
 * Admin Panel / Branch Portal Modal Component
 * Self-hydrating and connected directly to the real /api/auth/login & /admin portal.
 */
import { Toast } from '../Toast.js';

function getAdminModalHtml() {
  return `
    <div class="modal-container modal-container--wide" style="max-width: 440px;">
      <div class="shrink-0 flex items-center justify-between gap-3 px-5 py-4 bg-[#0a1128] text-white border-b border-white/10">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-400/30 text-amber-300 flex items-center justify-center font-bold text-sm">
            🔐
          </div>
          <div>
            <h3 class="text-base font-extrabold text-white leading-tight">Admin Portal Login</h3>
            <div class="text-[10px] text-slate-300">WeLearn Staff &amp; Management Hub</div>
          </div>
        </div>
        <button type="button" data-close-admin-modal aria-label="Close admin login popup"
          class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#f95738] text-white flex items-center justify-center shrink-0 transition-all cursor-pointer border border-white/15">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <form id="admin-login-form" class="modal-scroll-body p-5 sm:p-6 space-y-4 bg-white">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Username *</label>
          <input type="text" id="admin-branch-input" name="username" required placeholder="Enter staff username"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-blue-100 focus:border-blue-900 focus:outline-none transition" />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">Password *</label>
          <input type="password" name="password" required placeholder="Enter password"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-100 focus:border-blue-900 focus:outline-none transition" />
        </div>

        <button type="submit"
          class="w-full py-3 bg-[#0a1128] hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition cursor-pointer">
          Sign In to Admin Panel ➔
        </button>

        <div class="text-center pt-1">
          <a href="/admin" class="text-[11px] font-semibold text-orange-600 hover:underline">
            Open Full Admin Portal Page →
          </a>
        </div>
      </form>
    </div>
  `;
}

export class AdminModal {
  static ensureModal() {
    let modal = document.getElementById('admin-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'admin-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Admin Portal Login');
    modal.innerHTML = getAdminModalHtml();

    if (!modal.dataset.boundClose) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('[data-close-admin-modal]')) {
          window.closeAdminModal();
        }
      });
      modal.dataset.boundClose = '1';
    }

    const form = modal.querySelector('#admin-login-form');
    if (form && !form.dataset.boundSubmit) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = form.username?.value?.trim() || '';
        const password = form.password?.value || '';
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Signing in...';
        }

        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          });
          const json = await res.json();
          if (res.ok && json.success) {
            Toast.show('Welcome Back!', 'Redirecting to the WeLearn Admin Panel...', '🔐', 2500);
            window.location.href = '/admin';
          } else {
            Toast.show('Sign In Failed', json.error || 'Invalid username or password.', '⚠️', 4500);
          }
        } catch {
          Toast.show('Connection Error', 'Opening full login page...', 'ℹ️', 2500);
          window.location.href = '/admin/login';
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
    AdminModal.ensureModal();

    window.openAdminModal = function () {
      const modal = AdminModal.ensureModal();
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    window.closeAdminModal = function () {
      document.getElementById('admin-modal')?.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (!window.__wlAdminEscapeBound) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('admin-modal')?.classList.contains('active')) {
          window.closeAdminModal();
        }
      });
      window.__wlAdminEscapeBound = true;
    }
  }
}

export default AdminModal;
