/**
 * WeLearn Academy - Course Detail Page Controller
 * Dynamically loads course data from JSON and hydrates the CourseDetailComponent
 */
import { DataService } from './services/dataService.js?v=20261229c';
import { CourseDetailComponent } from './components/CourseDetailComponent.js';
import { Toast } from './components/Toast.js';
import { Navbar } from './components/Navbar.js?v=20261229b';
import { ApplyModal } from './components/modals/ApplyModal.js';
import { DemoModal } from './components/modals/DemoModal.js';
import { AdminModal } from './components/modals/AdminModal.js?v=20261229b';
import { LiveActivity } from './components/LiveActivity.js';
import { refreshIcons } from './utils/icons.js';
import { initScrollProgressAndBackToTop } from './utils/scrollProgress.js?v=20261229b';
import { initCard3DTilt } from './utils/card3dTilt.js';

const __wlBoot = async () => {
  // 1. Initialize global UI utilities
  if (typeof window !== 'undefined' && window.AOS) {
    window.AOS.init({ duration: 750, easing: 'ease-out-cubic', once: true, offset: 50 });
  }
  initScrollProgressAndBackToTop();
  LiveActivity.init('live-activity-container');
  Navbar.init();
  ApplyModal.init();
  DemoModal.init();
  AdminModal.init();

  // 2. Extract Course ID from URL search param (?id=...), pathname (/course/:id), or hash
  const urlParams = new URLSearchParams(window.location.search);
  let courseId = urlParams.get('id');

  if (!courseId) {
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    if ((pathParts[0] === 'course' || pathParts[0] === 'courses') && pathParts[1]) {
      courseId = pathParts[1].replace('.html', '');
    }
  }

  if (!courseId && window.location.hash) {
    courseId = window.location.hash.replace('#', '');
  }
  if (!courseId) {
    courseId = 'data-analysis'; // Default flagship course
  }

  // 3. Retrieve Course & Related Courses
  const container = document.getElementById('course-detail-container');
  if (!container) return;

  try {
    const course = await DataService.getDetailedCourseById(courseId);
    const allCourses = await DataService.getAllDetailedCourses();
    const related = (allCourses || []).filter(c => c.id !== (course?.id || courseId)).slice(0, 3);

    if (!course) {
      container.innerHTML = `
        <div class="py-24 text-center container-custom">
          <div class="text-6xl mb-4">🔍</div>
          <h2 class="text-3xl font-extrabold text-slate-800">Course Not Found</h2>
          <p class="text-slate-500 text-sm mt-2">The course slug "${courseId}" does not exist in our catalog.</p>
          <a href="/courses.html" class="btn-primary mt-6 inline-flex items-center gap-2">
            <span>Explore All Courses</span>
            <span>➔</span>
          </a>
        </div>
      `;
      return;
    }

    // 4. Update Document SEO, AEO & GEO Meta Tags
    const pageTitle = `${course.title} Syllabus & Certification | WeLearn Academy 2026`;
    const pageDesc = `${course.heroSubtitle || course.shortDesc || course.description} Duration: ${course.duration}. ISO 9001:2015 & E-MAX Certified (Branch: EMAX/EK91131). 1:1 dedicated PC labs with 100% placement support.`;
    const courseUrl = `https://welearnacademy.in/course.html?id=${course.id}`;
    const courseImage = course.heroBadgeIcon || 'https://welearnacademy.in/images/hero_banner2.png';

    document.title = pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', pageDesc);

    // Update Open Graph tags
    const ogTitle = document.getElementById('og-title') || document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);

    const ogDesc = document.getElementById('og-desc') || document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);

    const ogUrl = document.getElementById('og-url') || document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', courseUrl);

    // Update Twitter tags
    const twitterTitle = document.getElementById('twitter-title') || document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', pageTitle);

    const twitterDesc = document.getElementById('twitter-desc') || document.querySelector('meta[name="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute('content', pageDesc);

    // Update Canonical URL
    const canonicalLink = document.getElementById('course-canonical-link') || document.querySelector('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.setAttribute('href', courseUrl);

    // Inject Rich JSON-LD Schema (Course + FAQPage + Breadcrumbs)
    const schemaScript = document.getElementById('course-jsonld-schema');
    if (schemaScript) {
      const courseFaqs = (course.faqs || []).map(f => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.answer
        }
      }));

      const dynamicSchema = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Course",
            "@id": courseUrl,
            "name": course.title,
            "description": course.shortDesc || course.heroSubtitle || course.description,
            "provider": {
              "@type": "EducationalOrganization",
              "name": "WeLearn Academy",
              "url": "https://welearnacademy.in",
              "sameAs": "https://welearnacademy.in"
            },
            "educationalCredentialAwarded": "ISO 9001:2015 & E-MAX INDIA Certified Diploma (EMAX/EK91131)",
            "timeRequired": course.duration || "P6M",
            "hasCourseInstance": {
              "@type": "CourseInstance",
              "courseMode": ["Onsite", "Blended"],
              "courseWorkload": course.duration,
              "location": {
                "@type": "Place",
                "name": "WeLearn Academy Amtala Campus",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": "Top Floor, Mitra Market",
                  "addressLocality": "Amtala, Bishnupur",
                  "addressRegion": "West Bengal",
                  "postalCode": "743503",
                  "addressCountry": "IN"
                }
              }
            },
            "offers": {
              "@type": "Offer",
              "category": "Educational Training",
              "availability": "https://schema.org/InStock",
              "priceCurrency": "INR",
              "price": "0",
              "description": "Flexible monthly installments and free career counseling available"
            }
          },
          {
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://welearnacademy.in/"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Courses",
                "item": "https://welearnacademy.in/courses.html"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": course.shortTitle || course.title,
                "item": courseUrl
              }
            ]
          }
        ]
      };

      if (courseFaqs.length > 0) {
        dynamicSchema["@graph"].push({
          "@type": "FAQPage",
          "@id": `${courseUrl}#faq`,
          "mainEntity": courseFaqs
        });
      }

      schemaScript.textContent = JSON.stringify(dynamicSchema, null, 2);
    }

    // 5. Render Component
    container.innerHTML = CourseDetailComponent.render(course, related);

    // 5b. Expand / Collapse All Syllabus Modules toggle
    const toggleAllBtn = document.getElementById('toggle-all-modules-btn');
    toggleAllBtn?.addEventListener('click', () => {
      const items = container.querySelectorAll('.course-module-item');
      const isExpanded = toggleAllBtn.getAttribute('data-expanded') === 'true';
      const next = !isExpanded;
      items.forEach((d) => {
        if (next) d.setAttribute('open', '');
        else d.removeAttribute('open');
      });
      toggleAllBtn.setAttribute('data-expanded', String(next));
      toggleAllBtn.textContent = next ? 'Collapse All Modules' : 'Expand All Modules';
    });

    // 5c. Copy / Share Course Link button
    const copyBtn = document.getElementById('copy-course-link-btn');
    copyBtn?.addEventListener('click', async () => {
      const shareUrl = `${window.location.origin}/course.html?id=${encodeURIComponent(course.slug || course.id)}`;
      try {
        if (navigator.share) {
          await navigator.share({ title: course.title, text: course.heroSubtitle || course.shortDesc, url: shareUrl });
          return;
        }
      } catch {
        // fallback to clipboard
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        Toast.show('Link Copied!', 'Course link copied to clipboard.', '🔗', 3000);
      } catch {
        Toast.show('Course Link', shareUrl, '🔗', 4000);
      }
    });

    // 5d. Active pill scroll-spy for sticky course sub-navigation
    const subnavLinks = Array.from(container.querySelectorAll('.course-subnav-pill'));
    if (subnavLinks.length > 0) {
      const targets = subnavLinks
        .map((a) => ({ a, el: document.querySelector(a.getAttribute('data-subnav-link')) }))
        .filter((x) => x.el);

      const updateSubnav = () => {
        const y = window.scrollY + 150;
        let active = targets[0];
        for (const t of targets) {
          if (t.el.offsetTop <= y) active = t;
        }
        subnavLinks.forEach((a) => {
          const isAct = active && a === active.a;
          a.classList.toggle('bg-orange-600', Boolean(isAct));
          a.classList.toggle('text-white', Boolean(isAct));
          a.classList.toggle('text-slate-300', !isAct);
        });
      };

      let spyRaf = null;
      window.addEventListener('scroll', () => {
        if (spyRaf !== null) return;
        spyRaf = requestAnimationFrame(() => {
          spyRaf = null;
          updateSubnav();
        });
      }, { passive: true });
      updateSubnav();
    }

    // 6. Handle in-page direct enrollment form submission
    const enrollForm = document.getElementById('course-page-enroll-form');
    enrollForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = enrollForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Submitting...</span>`;

      const formData = {
        fullName: enrollForm.fullName?.value,
        phone: enrollForm.phone?.value,
        email: enrollForm.email?.value,
        courseTitle: enrollForm.courseTitle?.value || course.title,
        batchPreference: enrollForm.batchPreference?.value,
        source: 'Course Detail Page'
      };

      try {
        const res = await DataService.submitAdmission(formData);
        Toast.show(
          'Counseling Request Received!',
          `Ref: ${res.registrationId}. An academic advisor will contact you about ${course.shortTitle || course.title} within 2 hours.`,
          '🎉',
          6000
        );
        enrollForm.reset();
      } catch (err) {
        Toast.show(
          'Submission Error',
          err?.message || 'Something went wrong. Please call helpline +91 6291124527.',
          '⚠️',
          5500
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });

    // 7. Refresh Icons & Visual Effects
    refreshIcons();
    initCard3DTilt();
    if (window.AOS) window.AOS.refresh();

  } catch (error) {
    console.error('Error rendering course page:', error);
    container.innerHTML = `
      <div class="py-24 text-center container-custom">
        <h2 class="text-2xl font-bold text-red-600">Failed to load course details</h2>
        <p class="text-slate-600 mt-2">Please refresh or visit our courses directory.</p>
        <a href="/courses.html" class="btn-primary mt-6 inline-block">View All Courses</a>
      </div>
    `;
  }
};
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', __wlBoot, { once: true });
} else {
  __wlBoot();
}
