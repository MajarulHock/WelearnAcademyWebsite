/**
 * Programs Section Controller - Career Pathways Carousel
 * Renders the high-converting 13-course auto-sliding carousel matching home-course.png
 */
import { CareerPathwaysCarousel } from '../components/CareerPathwaysCarousel.js';

export class ProgramsSection {
  static async init(containerId = 'programs') {
    await CareerPathwaysCarousel.init(containerId);
  }
}

export default ProgramsSection;

