/* ============================================================
   PRIME LOGISTICS CARGO — SHARED NAV SCRIPT
   Handles hamburger menu on all pages. Mobile-safe.
   ============================================================ */

(function () {
  'use strict';

  function initNav() {
    var hamburger = document.getElementById('navHamburger');
    var navLinks  = document.getElementById('navLinks');
    var overlay   = document.getElementById('navOverlay');

    if (!hamburger || !navLinks) return;

    /* ---------- helpers ---------- */
    function openMenu() {
      hamburger.classList.add('open');
      navLinks.classList.add('open');
      if (overlay) overlay.classList.add('visible');
      document.body.style.overflow = 'hidden'; // prevent background scroll
    }

    function closeMenu() {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      if (overlay) overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }

    function toggleMenu() {
      if (navLinks.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    /* ---------- hamburger button ---------- */
    hamburger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu();
    });

    /* touch support for mobile */
    hamburger.addEventListener('touchend', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu();
    }, { passive: false });

    /* ---------- overlay tap to close ---------- */
    if (overlay) {
      overlay.addEventListener('click', closeMenu);
      overlay.addEventListener('touchend', function (e) {
        e.preventDefault();
        closeMenu();
      }, { passive: false });
    }

    /* ---------- nav links — close menu THEN navigate ---------- */
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function (e) {
        // Let the default click navigation happen, just close the menu visually
        closeMenu();
      });
    });

    /* ---------- close on ESC ---------- */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- init lucide icons safely ---------- */
  function initIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  /* Run after DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initNav();
      /* Lucide may still be loading (defer), so wait a tick */
      setTimeout(initIcons, 100);
    });
  } else {
    initNav();
    setTimeout(initIcons, 100);
  }
})();
