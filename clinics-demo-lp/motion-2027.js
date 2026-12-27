/* Digital Breakpoint - 2027 Luxury + Tech Motion Engine v2
   Zero dependencies, prefers-reduced-motion safe */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');

  // 1. Scroll Progress Hairline + Sticky Header Elevation
  var bar = document.createElement('div');
  bar.className = 'scroll-progress-bar';
  bar.setAttribute('aria-hidden', 'true');
  var fill = document.createElement('div');
  fill.className = 'scroll-progress-fill';
  bar.appendChild(fill);
  document.body.appendChild(bar);

  var ticking = false;
  function updateScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
    fill.style.width = pct.toFixed(2) + '%';
    if (header) header.classList.toggle('is-scrolled', y > 10);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  // 2. Scroll Reveal Observer
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-revealed'); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        if (delay > 0) {
          setTimeout(function () { el.classList.add('is-revealed'); }, delay);
        } else {
          el.classList.add('is-revealed');
        }
        revealObs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(function (el) { revealObs.observe(el); });
  }

  // 3. Proof Number Count-Up
  var countEls = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!prefersReduced && countEls.length && 'IntersectionObserver' in window) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var raw = el.getAttribute('data-count');
        var endVal = parseFloat(raw);
        if (isNaN(endVal) || endVal === 0) {
          countObs.unobserve(el);
          return;
        }
        var isFloat = raw.indexOf('.') !== -1;
        var start = performance.now();
        var duration = 850;
        function tick(now) {
          var p = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          var cur = endVal * eased;
          el.textContent = isFloat ? cur.toFixed(1) : String(Math.round(cur));
          if (p < 1) window.requestAnimationFrame(tick);
          else el.textContent = raw;
        }
        window.requestAnimationFrame(tick);
        countObs.unobserve(el);
      });
    }, { threshold: 0.3 });
    countEls.forEach(function (el) { countObs.observe(el); });
  }

  // 4. Live Tech Overlay Cycling Loop (Hero)
  var liveFeeds = Array.prototype.slice.call(document.querySelectorAll('[data-live-feed]'));
  liveFeeds.forEach(function (feed) {
    var items = Array.prototype.slice.call(feed.querySelectorAll('.live-event'));
    if (items.length < 2) return;
    var activeIdx = 0;
    function setActiveEvent(i) {
      items.forEach(function (it, idx) {
        it.classList.toggle('is-active', idx === i);
      });
    }
    setActiveEvent(0);
    if (!prefersReduced) {
      setInterval(function () {
        activeIdx = (activeIdx + 1) % items.length;
        setActiveEvent(activeIdx);
      }, 2800);
    }
  });

  // 5. Mouse-Tracking Border Spotlight on Dark Obsidian Surfaces
  if (!prefersReduced) {
    var spotEls = Array.prototype.slice.call(document.querySelectorAll('[data-spotlight]'));
    spotEls.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        el.style.setProperty('--mx', x.toFixed(1) + 'px');
        el.style.setProperty('--my', y.toFixed(1) + 'px');
      });
    });
  }
})();
