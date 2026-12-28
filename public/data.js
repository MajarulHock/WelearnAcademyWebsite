/**
 * WeLearn Academy - Global Data Store Entrypoint
 * Re-exports modular datasets from ./data/index.js for universal compatibility.
 */
import {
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
} from './data/index.js';

// Global namespace binding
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

export default window.WELEARN_DATA;
