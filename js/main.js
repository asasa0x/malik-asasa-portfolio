/* ==========================================================================
   Malik Asasa – AI & Machine Learning Engineer
   Live Pakistan Digital Clock (PKT), Lucide Icons, & Scroll Reveal
   ========================================================================== */

(function initPortfolioUI() {
  'use strict';

  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
    lucide.createIcons();
  }

  // 2. Live Sargodha, Pakistan Digital Clock (Initial fallback "--:--" in HTML, updated every second)
  const clockEl = document.getElementById('clock');
  const pkFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  function updatePakistanClock() {
    if (!clockEl) return;
    try {
      const formatted = pkFormatter.format(new Date());
      clockEl.textContent = formatted + ' PKT';
    } catch (_err) {
      clockEl.textContent = '--:--';
    }
  }

  updatePakistanClock();
  window.setInterval(updatePakistanClock, 1000);

  // 3. Dynamic Copyright Year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 4. Progressive Scroll Reveal for Below-the-Fold Sections
  const revealItems = document.querySelectorAll('.reveal-up');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }
})();
