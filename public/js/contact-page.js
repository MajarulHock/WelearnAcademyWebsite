/**
 * WeLearn Academy - Contact & Admissions Helpdesk Page Controller
 * Hydrates all contact info & live Google Map embed dynamically from /data/contactPage.json
 */
import { LiveActivity } from './components/LiveActivity.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { ContactPageSection } from './sections/ContactPageSection.js?v=20261229c';
import { initParticleCanvas } from './utils/particleCanvas.js';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { refreshIcons } from './utils/icons.js';

async function hydrateContactPage() {
  try {
    const res = await fetch('/data/contactPage.json?v=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();

    // Text hooks
    document.querySelectorAll('[data-contact]').forEach((el) => {
      const key = el.getAttribute('data-contact');
      if (data[key] !== undefined && data[key] !== '') {
        el.textContent = data[key];
      }
    });

    // Phone links
    if (data.phone) {
      const telClean = data.phone.replace(/[^\d+]/g, '');
      document.querySelectorAll('[data-contact-phone]').forEach((el) => {
        el.setAttribute('href', `tel:${telClean}`);
        el.textContent = data.phone;
      });
    }

    // WhatsApp links
    if (data.whatsapp) {
      const waDigits = data.whatsapp.replace(/[^\d]/g, '');
      document.querySelectorAll('[data-contact-whatsapp]').forEach((el) => {
        el.setAttribute('href', `https://wa.me/${waDigits}`);
        if (data.whatsappDisplay) el.textContent = data.whatsappDisplay;
      });
      document.querySelectorAll('[data-contact-whatsapp-btn]').forEach((el) => {
        el.setAttribute('href', `https://wa.me/${waDigits}`);
      });
      const floatWa = document.querySelector('.wa-float-btn');
      if (floatWa) floatWa.setAttribute('href', `https://wa.me/${waDigits}`);
    }

    // Email links
    if (data.email) {
      document.querySelectorAll('[data-contact-email]').forEach((el) => {
        el.setAttribute('href', `mailto:${data.email}`);
        el.textContent = data.email;
      });
    }

    // Google Map embed & Open link
    const mapFrame = document.getElementById('contact-google-map');
    if (mapFrame) {
      let embedSrc = (data.mapEmbedUrl || '').trim();
      if (embedSrc.toLowerCase().includes('<iframe')) {
        const m = embedSrc.match(/src=["']([^"']+)["']/i);
        embedSrc = m ? m[1] : '';
      }
      if (!embedSrc || !/^https:\/\//i.test(embedSrc)) {
        const q = encodeURIComponent(data.mapAddress || data.address || 'Amtala, West Bengal');
        const z = Math.min(20, Math.max(8, Number(data.mapZoom) || 16));
        embedSrc = `https://maps.google.com/maps?q=${q}&t=&z=${z}&ie=UTF8&iwloc=&output=embed`;
      }
      mapFrame.setAttribute('src', embedSrc);
      if (data.mapHeight) {
        mapFrame.style.height = `${Math.min(620, Math.max(240, Number(data.mapHeight) || 380))}px`;
      }
    }

    const openUrl =
      (data.mapOpenUrl || '').trim() ||
      `https://maps.google.com/?q=${encodeURIComponent(data.mapAddress || data.address || 'WeLearn Academy')}`;
    document.querySelectorAll('[data-contact-map-link]').forEach((el) => {
      el.setAttribute('href', openUrl);
    });
  } catch (err) {
    console.warn('Could not hydrate live contact info:', err);
  }
}

const __wlBoot = () => {
  if (typeof window !== 'undefined' && window.AOS) {
    window.AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    });
  }

  hydrateContactPage();
  initScrollProgressAndBackToTop();
  initParticleCanvas('contact-particle-canvas', { count: 30, color: 'rgba(249, 87, 56, 0.45)', connectColor: 'rgba(255, 255, 255, 0.05)' });
  LiveActivity.init('live-activity-container');
  Navbar.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();
  ContactPageSection.init();
  refreshIcons();
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}
