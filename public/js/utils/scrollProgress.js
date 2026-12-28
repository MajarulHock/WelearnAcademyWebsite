/**
 * Scroll Reading Progress Bar & Back to Top Controller
 * Drives both the top linear bar and the concentric circular progress ring smoothly.
 */
export function initScrollProgressAndBackToTop() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const circle = backToTopBtn?.querySelector('.progress-ring__circle');

  const getCircumference = () => {
    const r = circle ? parseFloat(circle.getAttribute('r') || '25') : 25;
    return 2 * Math.PI * r;
  };

  let circumference = getCircumference();

  if (circle) {
    circle.style.strokeDasharray = `${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;
  }

  let rafId = null;

  function updateProgress() {
    rafId = null;
    const docEl = document.documentElement;
    const scrollTop = Math.max(0, window.scrollY ?? window.pageYOffset ?? docEl.scrollTop ?? 0);
    const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);

    // Clamp to [0, 1] and snap cleanly to 1 within 1px of bottom so the ring always closes completely
    let ratio = 0;
    if (maxScroll > 0) {
      ratio = scrollTop >= maxScroll - 1 ? 1 : Math.min(1, Math.max(0, scrollTop / maxScroll));
    }

    const percent = ratio * 100;

    if (progressBar) {
      progressBar.style.width = `${percent.toFixed(2)}%`;
    }

    if (circle) {
      circumference = getCircumference();
      circle.style.strokeDasharray = `${circumference}`;
      const offset = circumference * (1 - ratio);
      circle.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }

    if (backToTopBtn) {
      if (scrollTop > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
      backToTopBtn.setAttribute('aria-valuenow', `${Math.round(percent)}`);
    }
  }

  function scheduleUpdate() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(updateProgress);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('load', scheduleUpdate, { once: true });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => scheduleUpdate());
    ro.observe(document.documentElement);
    if (document.body) ro.observe(document.body);
  }

  // Initial sync
  updateProgress();

  backToTopBtn?.addEventListener('click', () => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
}

export default initScrollProgressAndBackToTop;
