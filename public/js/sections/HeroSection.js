/**
 * Hero Section Controller
 */
import { initTypewriter } from '../utils/typewriter.js';
import { initParticleCanvas } from '../utils/particleCanvas.js';

export class HeroSection {
  static init() {
    // 1. Initialize Dynamic Hero Typewriter
    const words = [
      "Future Ready",
      "AI Empowered",
      "Career Certified",
      "Industry Ready",
      "Tech Specialists"
    ];
    initTypewriter('hero-typewriter-text', words);

    // 2. Initialize Ambient Canvas Particles
    initParticleCanvas('hero-particle-canvas', {
      count: 35,
      color: 'rgba(249, 87, 56, 0.45)',
      connectColor: 'rgba(255, 255, 255, 0.05)'
    });
  }
}

export default HeroSection;
