/**
 * Navbar, Active Link Highlighting, Organized Scroll-Spy & Mobile Drawer Component
 */
import { refreshIcons } from '../utils/icons.js';

export class Navbar {
  static init() {
    const navbar = document.getElementById('main-nav');
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const closeDrawer = document.getElementById('close-drawer');

    function updateNavbar() {
      if (!navbar) return;
      if (window.scrollY > 60) {
        navbar.classList.add('bg-[#050811]/95', 'border-white/10', 'shadow-2xl', 'backdrop-blur-md');
        navbar.classList.remove('bg-[#050b10]', 'border-transparent');
      } else {
        navbar.classList.add('bg-[#050b10]', 'border-transparent');
        navbar.classList.remove('bg-[#050811]/95', 'border-white/10', 'shadow-2xl', 'backdrop-blur-md');
      }
    }

    const desktopLinks = Array.from(navbar?.querySelectorAll('nav a') || []).filter(
      (a) => !a.closest('.absolute')
    );
    const mobileLinks = Array.from(mobileDrawer?.querySelectorAll('nav a') || []);

    desktopLinks.forEach((a) => a.classList.add('wl-nav-link'));
    mobileLinks.forEach((a) => a.classList.add('wl-mobile-nav-link'));

    function linkMatchesKey(a, key) {
      const href = (a.getAttribute('href') || '').toLowerCase();
      const spySec = (a.getAttribute('data-spy-section') || '').toLowerCase();
      const k = (key || '#hero').toLowerCase();

      if (spySec && spySec === k) return true;
      if (href === k) return true;
      if (k === '#hero' && (href === '#' || href === '/' || href === '#hero')) return true;
      if (k === '#programs' && href.includes('/courses')) return true;
      if (k === '/courses.html' && href.includes('/courses')) return true;
      if (k === '/contact.html' && href.includes('/contact')) return true;
      return false;
    }

    function setActiveKey(key) {
      desktopLinks.forEach((a) => {
        const active = linkMatchesKey(a, key);
        a.classList.toggle('wl-nav-active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      mobileLinks.forEach((a) => {
        a.classList.toggle('wl-mobile-nav-active', linkMatchesKey(a, key));
      });
    }

    const path = (window.location.pathname || '/').toLowerCase();
    const isHome = path === '/' || path === '/index.html';
    const isCourses = path.startsWith('/course');
    const isContact = path.startsWith('/contact');

    if (isCourses) {
      setActiveKey('/courses.html');
      window.addEventListener('scroll', updateNavbar, { passive: true });
      updateNavbar();
    } else if (isContact) {
      setActiveKey('/contact.html');
      window.addEventListener('scroll', updateNavbar, { passive: true });
      updateNavbar();
    } else if (isHome) {
      // Strictly ordered top-to-bottom homepage sections matching the header left-to-right!
      const orderedKeys = ['#hero', '#about', '#programs', '#placement', '#testimonials', '#contact'];
      const spyTargets = orderedKeys
        .map((key) => ({ key, el: document.querySelector(key) }))
        .filter((item) => item.el);

      let lockSpyUntil = 0;

      function updateScrollSpy() {
        if (Date.now() < lockSpyUntil) return;
        const navOffset = (navbar?.offsetHeight || 72) + 100;
        const scrollY = window.scrollY;

        if (scrollY < 140) {
          setActiveKey('#hero');
          return;
        }

        const nearBottom =
          window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom && spyTargets.length > 0) {
          setActiveKey(spyTargets[spyTargets.length - 1].key);
          return;
        }

        // Pick the last section in document order whose top has passed the navbar
        let currentKey = '#hero';
        for (const item of spyTargets) {
          const top = item.el.getBoundingClientRect().top + scrollY;
          if (scrollY + navOffset >= top) {
            currentKey = item.key;
          }
        }
        setActiveKey(currentKey);
      }

      [...desktopLinks, ...mobileLinks].forEach((a) => {
        a.addEventListener('click', () => {
          const href = a.getAttribute('href') || '#';
          if (href === '#') {
            setActiveKey('#hero');
            lockSpyUntil = Date.now() + 700;
          } else if (href.startsWith('#')) {
            setActiveKey(href);
            lockSpyUntil = Date.now() + 700;
          }
        });
      });

      let rafId = null;
      const onScroll = () => {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          updateNavbar();
          updateScrollSpy();
        });
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      window.addEventListener('load', () => {
        updateNavbar();
        updateScrollSpy();
      }, { once: true });
      window.addEventListener('hashchange', () => {
        if (window.location.hash) setActiveKey(window.location.hash);
      });

      updateNavbar();
      if (window.location.hash) setActiveKey(window.location.hash);
      else updateScrollSpy();
    }

    // Mobile Drawer Handlers
    mobileToggle?.addEventListener('click', () => {
      mobileDrawer?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    });

    const hideDrawer = () => {
      mobileDrawer?.classList.add('hidden');
      document.body.style.overflow = '';
    };

    closeDrawer?.addEventListener('click', hideDrawer);
    mobileDrawer?.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) hideDrawer();
    });
    document.querySelectorAll('.drawer-link').forEach((link) => {
      link.addEventListener('click', hideDrawer);
    });

    refreshIcons();
  }
}

export default Navbar;
