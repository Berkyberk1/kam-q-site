(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sliding pill behind the sample search tabs. The page's own tab script is untouched:
     this only watches which tab says aria-selected="true". */
  var bar = document.querySelector('.sample-tabs');
  if (bar) {
    var pill = document.createElement('span');
    pill.className = 'tab-pill';
    pill.setAttribute('aria-hidden', 'true');
    bar.insertBefore(pill, bar.firstChild);
    var place = function () {
      var on = bar.querySelector('.stab[aria-selected="true"]');
      if (!on) { return; }
      pill.style.width = on.offsetWidth + 'px';
      pill.style.height = on.offsetHeight + 'px';
      pill.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
    };
    bar.classList.add('has-pill');
    place();
    window.addEventListener('resize', place);
    if (window.MutationObserver) {
      new MutationObserver(place).observe(bar, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    }
  }

  /* 2. Gentle pull on the main hero button. Mouse only, never on touch, off for reduced motion. */
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hero = document.querySelector('.home-hero .cta');
  if (hero && fine && !calm) {
    var btn = hero.querySelector('.btn.d-only') || hero.querySelector('.btn');
    if (btn) {
      btn.classList.add('mag');
      hero.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        if (Math.sqrt(x * x + y * y) < 120) { btn.style.transform = 'translate(' + x * 0.08 + 'px,' + y * 0.14 + 'px)'; }
        else { btn.style.transform = ''; }
      });
      hero.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    }
  }

  /* 3. Download buttons confirm the click. A plain link gives no real progress to show,
     so this says "Download started" rather than faking a bar. Tracking is not touched. */
  var links = document.querySelectorAll('a.btn[href$=".msi"],a.btn[href$=".dmg"]');
  Array.prototype.forEach.call(links, function (a) {
    var original = a.textContent;
    a.addEventListener('click', function () {
      window.setTimeout(function () {
        a.textContent = 'Download started';
        a.classList.add('is-done');
        window.setTimeout(function () { a.textContent = original; a.classList.remove('is-done'); }, 3000);
      }, 250);
    });
  });
})();
