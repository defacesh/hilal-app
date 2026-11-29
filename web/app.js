/* Hilal web — tema, kayıt çubuğu ve giriş animasyonları (bağımlılık yok) */
(function () {
  'use strict';

  var root = document.documentElement;
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-value]'));
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STORAGE_KEY = 'hilal-web-theme';

  function setTheme(value, persist) {
    var theme = value === 'fildisi' ? 'fildisi' : 'grafen';
    root.dataset.theme = theme;

    themeButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.themeValue === theme));
    });

    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'fildisi' ? '#F7F3E8' : '#0F1115');
    }

    if (persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        /* depolama kapalı olabilir */
      }
    }
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setTheme(button.dataset.themeValue, true);
    });
  });

  setTheme(root.dataset.theme === 'fildisi' ? 'fildisi' : 'grafen', false);

  /* Sayfa kaydırma ilerlemesi */
  var progress = document.getElementById('scroll-progress');

  function updateProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* Scroll giriş animasyonları — JS/observer çalışmazsa içerik görünür kalır */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function revealAll() {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  if (!('IntersectionObserver' in window) || reduceQuery.matches) {
    revealAll();
  } else {
    root.classList.add('js-reveal');

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });

    window.setTimeout(revealAll, 1500);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
