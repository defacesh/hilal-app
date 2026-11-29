/* Hilal web — tema, giriş animasyonları ve küçük yardımcılar (bağımlılık yok) */
(function () {
  'use strict';

  var root = document.documentElement;
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-value]'));
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var lightQuery = window.matchMedia('(prefers-color-scheme: light)');
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STORAGE_KEY = 'hilal-web-theme';

  function isLight() {
    var theme = root.dataset.theme;
    return theme === 'fildisi' || (theme === 'dynamic' && lightQuery.matches);
  }

  function syncMetaColor() {
    if (!metaTheme) return;
    metaTheme.setAttribute('content', isLight() ? '#F7F3E8' : '#0F1115');
  }

  function setTheme(value, persist) {
    var valid = ['grafen', 'fildisi', 'dynamic'].indexOf(value) !== -1;
    var theme = valid ? value : 'grafen';

    root.dataset.theme = theme;

    themeButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.themeValue === theme));
    });

    if (persist !== false) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        /* gizli mod / depolama kapalı olabilir */
      }
    }

    syncMetaColor();
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setTheme(button.dataset.themeValue, true);
    });
  });

  if (typeof lightQuery.addEventListener === 'function') {
    lightQuery.addEventListener('change', function () {
      if (root.dataset.theme === 'dynamic') syncMetaColor();
    });
  }

  setTheme(root.dataset.theme || 'grafen', false);

  /* Scroll giriş animasyonları */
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

    // Tam sayfa çıktı / yazdırma / observer tetiklenmezse içerik kaybolmasın.
    window.setTimeout(revealAll, 1500);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
