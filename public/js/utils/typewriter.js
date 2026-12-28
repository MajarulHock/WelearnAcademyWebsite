/**
 * Dynamic Hero Typewriter Utility
 */
export function initTypewriter(elementId, words = [], options = {}) {
  const el = typeof elementId === 'string' ? document.getElementById(elementId) : elementId;
  if (!el || !words.length) return;

  const typeSpeed = options.typeSpeed || 110;
  const deleteSpeed = options.deleteSpeed || 60;
  const pauseEnd = options.pauseEnd || 2200;
  const pauseStart = options.pauseStart || 400;

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let speed = typeSpeed;
  let timeoutId;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      el.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      speed = deleteSpeed;
    } else {
      el.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      speed = typeSpeed;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      speed = pauseEnd;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      speed = pauseStart;
    }

    timeoutId = setTimeout(type, speed);
  }

  type();

  return {
    stop() {
      clearTimeout(timeoutId);
    }
  };
}

export default initTypewriter;
