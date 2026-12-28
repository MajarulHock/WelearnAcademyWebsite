/**
 * Live SEO Meta, Analytics (GA4 / Meta Pixel), WhatsApp Quick Templates,
 * and FAQPage JSON-LD Schema injector for all public pages.
 */
(function () {
  if (window.__wlSiteEnhancementsLoaded) return;
  window.__wlSiteEnhancementsLoaded = true;

  function pageKey() {
    const p = (window.location.pathname || '/').toLowerCase();
    if (p.endsWith('/courses.html')) return 'courses';
    if (p.endsWith('/contact.html')) return 'contact';
    if (p.endsWith('/gallery.html')) return 'gallery';
    if (p.endsWith('/social.html')) return 'social';
    if (p.endsWith('/verify.html')) return 'verify';
    return 'home';
  }

  function setMeta(selector, attr, value) {
    if (!value) return;
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  // 1. SEO & Analytics
  fetch(`/data/seoSettings.json?v=${Date.now()}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((seo) => {
      if (!seo) return;
      const pk = pageKey();
      const pm = seo.pages?.[pk];
      // Do not override dynamic course.html SEO set by course-page.js
      if (!(window.location.pathname || '').toLowerCase().endsWith('/course.html') && pm) {
        if (pm.title) document.title = pm.title;
        if (pm.description) setMeta('meta[name="description"]', 'content', pm.description);
        if (pm.keywords) setMeta('meta[name="keywords"]', 'content', pm.keywords);
        if (pm.title) setMeta('meta[property="og:title"]', 'content', pm.title);
        if (pm.description) setMeta('meta[property="og:description"]', 'content', pm.description);
        if (pm.ogImage) setMeta('meta[property="og:image"]', 'content', pm.ogImage);
      }

      if (seo.allowIndexing === false) {
        setMeta('meta[name="robots"]', 'content', 'noindex, nofollow');
      }

      if (seo.googleVerification && !document.querySelector('meta[name="google-site-verification"]')) {
        const m = document.createElement('meta');
        m.name = 'google-site-verification';
        m.content = seo.googleVerification;
        document.head.appendChild(m);
      }

      // GA4 snippet (only if configured)
      if (seo.googleAnalyticsId && /^G-[A-Z0-9]+$/i.test(seo.googleAnalyticsId) && !window.__wlGaLoaded) {
        window.__wlGaLoaded = true;
        const s = document.createElement('script');
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(seo.googleAnalyticsId)}`;
        document.head.appendChild(s);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', seo.googleAnalyticsId);
      }
    })
    .catch(() => {});

  // 2. WhatsApp Quick Message Templates
  fetch(`/data/whatsappTemplates.json?v=${Date.now()}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((wa) => {
      if (!wa || !wa.whatsappNumber) return;
      const num = String(wa.whatsappNumber).replace(/[^\d]/g, '');
      if (!num) return;
      const floatBtn = document.querySelector('.wa-float-btn');
      if (floatBtn && wa.floatingMessage) {
        floatBtn.setAttribute('href', `https://wa.me/${num}?text=${encodeURIComponent(wa.floatingMessage)}`);
      }
      if (pageKey() === 'contact' && wa.contactPageMessage) {
        document.querySelectorAll('[data-contact-whatsapp-btn]').forEach((el) => {
          el.setAttribute('href', `https://wa.me/${num}?text=${encodeURIComponent(wa.contactPageMessage)}`);
        });
      }
      window.__wlWaTemplates = wa;
    })
    .catch(() => {});

  // 3. FAQ JSON-LD Schema Sync
  if (pageKey() === 'home' || pageKey() === 'contact') {
    fetch(`/data/faqsData.json?v=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const items = (data?.items || []).filter((f) => f && f.enabled !== false && f.question && f.answer);
        if (items.length === 0) return;
        const id = 'wl-dynamic-faq-schema';
        let script = document.getElementById(id);
        if (!script) {
          script = document.createElement('script');
          script.id = id;
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        script.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: items.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        });
      })
      .catch(() => {});
  }
})();
