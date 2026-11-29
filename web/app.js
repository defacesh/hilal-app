/* Hilal web — tema, animasyonlar ve küçük etkileşimler (bağımlılık yok) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STORAGE_KEY = 'hilal-web-theme';

  /* ---------------- Tema ---------------- */
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-value]'));
  var metaTheme = document.querySelector('meta[name="theme-color"]');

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
      } catch (e) {}
    }
  }

  themeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setTheme(button.dataset.themeValue, true);
    });
  });

  setTheme(root.dataset.theme === 'fildisi' ? 'fildisi' : 'grafen', false);

  /* ---------------- Kaydırma etkileşimleri ---------------- */
  var progress = document.getElementById('scroll-progress');
  var header = document.querySelector('.site-header');
  var toTop = document.getElementById('to-top');
  var phone = document.querySelector('.phone');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var navTargets = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  function updateActiveNav() {
    if (!navTargets.length) return;
    var y = window.scrollY + 140;
    var current = navTargets[0];

    navTargets.forEach(function (target) {
      if (target.offsetTop <= y) current = target;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', !!current && link.getAttribute('href') === '#' + current.id);
    });
  }

  function updateScroll() {
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      progress.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
    }

    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 420);
    updateActiveNav();

    if (phone && !reduceQuery.matches) {
      var shift = Math.min(22, window.scrollY * 0.04);
      phone.style.transform = 'translateY(' + shift + 'px)';
    }

  }

  function onScroll() {
    updateScroll();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceQuery.matches ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Sayaçlar ---------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  function animateCount(el) {
    var target = Number(el.dataset.count || 0);
    var suffix = el.dataset.suffix || '';
    var start = null;
    var duration = 900;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var p = Math.min(1, (timestamp - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  if (!reduceQuery.matches && 'IntersectionObserver' in window && counters.length) {
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------------- Giriş animasyonları ---------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  var groups = [
    '.feature-grid .reveal',
    '.principles .reveal',
    '.timeline .reveal',
    '.gallery .reveal',
    '.theme-grid .reveal'
  ];

  groups.forEach(function (selector) {
    Array.prototype.slice.call(document.querySelectorAll(selector)).forEach(function (item, index) {
      item.style.transitionDelay = Math.min(index * 70, 420) + 'ms';
    });
  });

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

    revealItems.forEach(function (item) { observer.observe(item); });
    window.setTimeout(revealAll, 1500);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
