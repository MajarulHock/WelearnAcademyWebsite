/**
 * WeLearn Academy - Main Application Orchestrator (ES Module)
 * Connects all modular components, sections, utilities, and data services.
 */
import { DataService } from './services/dataService.js?v=20261229c';
import { Toast } from './components/Toast.js';
import { LiveActivity } from './components/LiveActivity.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { CourseModal } from './components/modals/CourseModal.js';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { EventModal } from './components/modals/EventModal.js?v=20261229c';
import { BlogModal } from './components/modals/BlogModal.js';

import { HeroSection } from './sections/HeroSection.js';
import { StatsSection } from './sections/StatsSection.js';
import { ProgramsSection } from './sections/ProgramsSection.js';
import { QuizSection } from './sections/QuizSection.js';
import { SmartizenSection } from './sections/SmartizenSection.js';
import { GallerySection } from './sections/GallerySection.js';
import { BlogsSection } from './sections/BlogsSection.js';

import { initParticleCanvas } from './utils/particleCanvas.js';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { initCard3DTilt } from './utils/card3dTilt.js';
import { refreshIcons } from './utils/icons.js';

const __wlBoot = () => {
  // 1. Initialize AOS (Animate On Scroll)
  if (typeof window !== 'undefined' && window.AOS) {
    window.AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50
    });
  }

  // 2. Initialize Reading Progress Bar & Back to Top Ring
  initScrollProgressAndBackToTop();

  // 3. Initialize Particle Canvases for atmospheric sections
  initParticleCanvas('hero-particle-canvas', { count: 35, color: 'rgba(249, 87, 56, 0.45)', connectColor: 'rgba(255, 255, 255, 0.05)' });
  initParticleCanvas('award-particle-canvas', { count: 30, color: 'rgba(252, 163, 17, 0.5)', connectColor: 'rgba(252, 163, 17, 0.08)' });
  initParticleCanvas('ai-particle-canvas', { count: 40, color: 'rgba(18, 130, 162, 0.55)', connectColor: 'rgba(249, 87, 56, 0.08)' });
  initParticleCanvas('contact-particle-canvas', { count: 30, color: 'rgba(249, 87, 56, 0.45)', connectColor: 'rgba(255, 255, 255, 0.05)' });

  // 4. Initialize Live Social Proof Activity Stream
  LiveActivity.init('live-activity-container');

  // 5. Initialize Navigation & Modals
  Navbar.init();
  CourseModal.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();
  EventModal.init();
  BlogModal.init();

  // 6. Initialize Page Sections
  HeroSection.init();
  StatsSection.init();
  ProgramsSection.init();
  QuizSection.init();
  SmartizenSection.init();
  GallerySection.init();
  BlogsSection.init();

  // 7. Initialize 3D Card Hover Physics
  initCard3DTilt();

  // 8. Autoplay Background Video Safely
  initBackgroundVideos();

  // 9. Render Lucide Icons
  refreshIcons();
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}

// Autoplay background video helper
function initBackgroundVideos() {
  const videos = document.querySelectorAll('video');
  videos.forEach(v => {
    v.muted = true;
    const playPromise = v.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        const onFirstInteract = () => {
          v.play().catch(() => {});
        };
        window.addEventListener('click', onFirstInteract, { once: true });
        window.addEventListener('scroll', onFirstInteract, { once: true });
        window.addEventListener('touchstart', onFirstInteract, { once: true });
      });
    }
  });
}

// Export for module usage
export {
  DataService,
  Toast,
  LiveActivity,
  Navbar,
  HeroSection,
  ProgramsSection
};
