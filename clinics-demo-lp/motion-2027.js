/* Digital Breakpoint - 2027 Luxury Motion Engine (Zero dependencies, prefers-reduced-motion safe) */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');

  // 1. Luxury 2px Scroll Progress Hairline at top of viewport
  var bar = document.createElement('div');
  bar.className = 'scroll-progress-bar';
  bar.setAttribute('aria-hidden', 'true');
  var fill = document.createElement('div');
  fill.className = 'scroll-progress-fill';
  bar.appendChild(fill);
  document.body.appendChild(bar);

  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;

  function updateScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
    fill.style.width = pct.toFixed(2) + '%';

    if (header) {
      header.classList.toggle('is-scrolled', y > 16);
    }

    if (!prefersReduced && window.innerWidth > 900 && parallaxEls.length) {
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax')) || -0.05;
        var offset = Math.max(-28, Math.min(28, y * speed));
        el.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      });
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  // 2. Silky Scroll-Reveal Choreography (Above-the-fold always visible immediately)
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!prefersReduced && 'IntersectionObserver' in window && reveals.length) {
    document.documentElement.classList.add('js-motion');

    // Immediately show elements already in the initial viewport
    reveals.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
      }
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
          if (delay > 0) {
            entry.target.style.transitionDelay = delay + 'ms';
          }
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    reveals.forEach(function (el) {
      if (!el.classList.contains('is-visible')) {
        io.observe(el);
      }
    });
  }

  // 3. Smooth Count-Up Numbers on Scroll ([data-count])
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!prefersReduced && 'IntersectionObserver' in window && counters.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        countIO.unobserve(el);
        var target = parseFloat(el.getAttribute('data-count'));
        var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        if (isNaN(target)) return;
        var startTime = performance.now();
        var duration = 1100;

        function tick(now) {
          var t = Math.min(1, (now - startTime) / duration);
          var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          var val = target * eased;
          el.textContent = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
          if (t < 1) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.35 });

    counters.forEach(function (c) {
      countIO.observe(c);
    });
  }
})();
