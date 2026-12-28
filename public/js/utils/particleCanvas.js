/**
 * Interactive Ambient Canvas Particle Generator
 */
export function initParticleCanvas(canvasId, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
  let height = canvas.height = canvas.parentElement?.clientHeight || 500;

  const count = options.count || 30;
  const particleColor = options.color || 'rgba(249, 87, 56, 0.4)';
  const connectColor = options.connectColor || 'rgba(255, 255, 255, 0.05)';
  const maxDistance = options.maxDistance || 120;

  const particles = [];

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      radius: Math.random() * 2.2 + 1,
      baseRadius: Math.random() * 2.2 + 1
    });
  }

  let mouse = { x: -1000, y: -1000 };

  const handleResize = () => {
    if (!canvas.parentElement) return;
    width = canvas.width = canvas.parentElement.clientWidth || window.innerWidth;
    height = canvas.height = canvas.parentElement.clientHeight || 500;
  };

  const handleMouseMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  };

  const handleMouseLeave = () => {
    mouse.x = -1000;
    mouse.y = -1000;
  };

  window.addEventListener('resize', handleResize, { passive: true });
  canvas.parentElement?.addEventListener('mousemove', handleMouseMove, { passive: true });
  canvas.parentElement?.addEventListener('mouseleave', handleMouseLeave);

  let animationFrameId;

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      // Mouse proximity interaction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        p.radius = p.baseRadius * 1.6;
      } else {
        p.radius = p.baseRadius;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = particleColor;
      ctx.fill();

      // Connect adjacent particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist2 = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist2 < maxDistance) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = connectColor;
          ctx.lineWidth = 1 - dist2 / maxDistance;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(draw);
  }

  draw();

  return {
    destroy() {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.parentElement?.removeEventListener('mousemove', handleMouseMove);
      canvas.parentElement?.removeEventListener('mouseleave', handleMouseLeave);
    }
  };
}

export default initParticleCanvas;
