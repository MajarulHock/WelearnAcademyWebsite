/**
 * WeLearn Academy - Central Data Module & Unified Data Layer
 * Provides clean access to all project data models
 */
import { siteConfig } from './siteConfig.js';
import { stats } from './stats.js';
import { programs, programCategories } from './programs.js';
import { smartizenData } from './smartizen.js';
import { aiPlatforms, aiPillars } from './aiPlatforms.js';
import { corporateFrameworks, corporateSkills } from './corporate.js';
import { bootcamps } from './bootcamps.js';
import { roadmapSteps } from './roadmap.js';
import { assistFeatures } from './assist.js';
import { testimonials } from './testimonials.js';
import { galleryItems, galleryCategories } from './gallery.js';
import { blogs, blogCategories } from './blogs.js';
import { events } from './events.js';
import { faqs } from './faqs.js';
import { liveActivities } from './liveActivities.js';

export {
  siteConfig,
  stats,
  programs,
  programCategories,
  smartizenData,
  aiPlatforms,
  aiPillars,
  corporateFrameworks,
  corporateSkills,
  bootcamps,
  roadmapSteps,
  assistFeatures,
  testimonials,
  galleryItems,
  galleryCategories,
  blogs,
  blogCategories,
  events,
  faqs,
  liveActivities
};

// Global compatibility binding
if (typeof window !== 'undefined') {
  window.WELEARN_DATA = {
    announcement: siteConfig.announcement,
    contact: siteConfig.contact,
    social: siteConfig.social,
    stats,
    programs,
    programCategories,
    smartizen: smartizenData,
    aiPlatforms,
    aiPillars,
    corporateFrameworks,
    corporateSkills,
    bootcamps,
    roadmapSteps,
    assistFeatures,
    testimonials,
    gallery: galleryItems,
    galleryCategories,
    blogs,
    blogCategories,
    events,
    faqs,
    liveActivities
  };
}

export default {
  siteConfig,
  stats,
  programs,
  programCategories,
  smartizenData,
  aiPlatforms,
  aiPillars,
  corporateFrameworks,
  corporateSkills,
  bootcamps,
  roadmapSteps,
  assistFeatures,
  testimonials,
  galleryItems,
  galleryCategories,
  blogs,
  blogCategories,
  events,
  faqs,
  liveActivities
};
