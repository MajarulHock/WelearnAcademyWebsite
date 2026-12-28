/**
 * Confetti & Visual Celebration Helper
 */
export function fireConfetti(options = {}) {
  if (typeof window.confetti === 'function') {
    window.confetti({
      particleCount: options.particleCount || 70,
      spread: options.spread || 65,
      origin: options.origin || { y: 0.6 },
      colors: options.colors || ['#f95738', '#fca311', '#1282a2', '#ffffff']
    });
  }
}

export default fireConfetti;
