/**
 * Live Activity Stream / Social Proof Notification Component
 * Dynamically controlled from Backend -> Live Activity Cards (/admin/live-activity)
 * via /data/liveActivity.json.
 */
import { DataService } from '../services/dataService.js?v=20261229c';

function getCurrentPageKey() {
  const clean = (window.location.pathname || '/').toLowerCase();
  if (clean === '/' || clean.endsWith('/index.html')) return 'home';
  if (clean.endsWith('/courses.html')) return 'courses';
  if (clean.endsWith('/course.html')) return 'course';
  if (clean.endsWith('/contact.html')) return 'contact';
  if (clean.endsWith('/gallery.html')) return 'gallery';
  if (clean.endsWith('/social.html')) return 'social';
  return 'home';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (
    (val.startsWith('/') && !val.startsWith('//')) ||
    val.startsWith('#') ||
    /^https?:\/\//i.test(val)
  ) {
    return val;
  }
  return '';
}

export class LiveActivity {
  static async init(containerId = 'live-activity-container', options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let config = null;
    try {
      const res = await fetch(`/data/liveActivity.json?v=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) config = await res.json();
    } catch {
      config = null;
    }

    if (config && config.enabled === false) {
      return;
    }

    const pages = Array.isArray(config?.pages) ? config.pages : ['all'];
    const currentPage = getCurrentPageKey();
    if (!pages.includes('all') && !pages.includes(currentPage)) {
      return;
    }

    let activities = [];
    if (config && Array.isArray(config.items)) {
      activities = config.items.filter((item) => item && item.enabled !== false && (item.title || item.course));
    } else {
      activities = await DataService.getLiveActivities();
    }

    if (!activities || !activities.length) return;

    let currentIndex = 0;
    const intervalTime = config?.intervalSeconds
      ? Math.max(3000, Number(config.intervalSeconds) * 1000)
      : options.interval || 14000;
    const displayDuration = config?.durationSeconds
      ? Math.max(2000, Number(config.durationSeconds) * 1000)
      : options.duration || 5000;
    const initialDelay = config?.initialDelaySeconds !== undefined
      ? Math.max(0, Number(config.initialDelaySeconds) * 1000)
      : options.initialDelay || 3500;
    const accentColor = /^#[0-9a-fA-F]{6}$/.test(config?.accentColor || '')
      ? config.accentColor
      : '#f95738';
    const highlightColor = /^#[0-9a-fA-F]{6}$/.test(config?.highlightColor || '')
      ? config.highlightColor
      : '#fbbf24';

    function showNextActivity() {
      const act = activities[currentIndex];
      currentIndex = (currentIndex + 1) % activities.length;

      // Keep at most one card stacked cleanly
      container.innerHTML = '';

      const link = safeUrl(act.linkUrl);
      const card = document.createElement('div');
      card.className = 'live-activity-card text-xs';
      card.style.borderLeftColor = accentColor;
      if (link) card.style.cursor = 'pointer';

      const iconHtml = escapeHtml(act.icon || '⚡');
      const titleHtml = escapeHtml(act.title || '');
      const actionHtml = escapeHtml(act.action || '');
      const courseHtml = escapeHtml(act.course || '');

      card.innerHTML = `
        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-base shrink-0 border"
             style="background: ${accentColor}26; border-color: ${accentColor}55;">
          ${iconHtml}
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-white font-bold leading-tight truncate">${titleHtml}</div>
          <div class="text-slate-300 text-[11px] leading-snug">
            ${actionHtml}
            <span class="font-semibold" style="color: ${highlightColor};">${courseHtml}</span>
          </div>
        </div>
        <button type="button" class="text-slate-400 hover:text-white text-xs ml-1 shrink-0 transition close-activity-btn cursor-pointer" aria-label="Dismiss">✕</button>
      `;

      card.querySelector('.close-activity-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        card.remove();
      });

      if (link) {
        card.addEventListener('click', () => {
          if (/^https?:\/\//i.test(link)) {
            window.open(link, '_blank', 'noopener,noreferrer');
          } else {
            window.location.href = link;
          }
        });
      }

      container.appendChild(card);

      setTimeout(() => {
        if (!card.isConnected) return;
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
        setTimeout(() => card.remove(), 400);
      }, displayDuration);
    }

    setTimeout(() => {
      showNextActivity();
      setInterval(showNextActivity, intervalTime);
    }, initialDelay);
  }
}

export default LiveActivity;
