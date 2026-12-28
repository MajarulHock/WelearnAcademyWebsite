/**
 * Stats Section Controller - Intersection Observer Animated Counters
 */
export class StatsSection {
  static init() {
    const statBoxes = document.querySelectorAll('.stat-counter-box');
    if (!statBoxes.length) return;

    let animated = false;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          statBoxes.forEach(box => {
            const numberEl = box.querySelector('.stat-number');
            if (!numberEl) return;

            const target = parseInt(numberEl.getAttribute('data-target') || '0', 10);
            const suffix = numberEl.getAttribute('data-suffix') || '';
            const prefix = numberEl.getAttribute('data-prefix') || '';
            const duration = 2000;
            const startTime = performance.now();

            function updateNumber(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);

              // Ease out cubic
              const easeProgress = 1 - Math.pow(1 - progress, 3);
              const currentVal = Math.floor(easeProgress * target);

              // Format with commas if >= 1000
              const formattedVal = currentVal.toLocaleString();
              numberEl.textContent = `${prefix}${formattedVal}${suffix}`;

              if (progress < 1) {
                requestAnimationFrame(updateNumber);
              } else {
                numberEl.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
              }
            }

            requestAnimationFrame(updateNumber);
          });
        }
      });
    }, { threshold: 0.25 });

    statBoxes.forEach(box => observer.observe(box));
  }
}

export default StatsSection;
