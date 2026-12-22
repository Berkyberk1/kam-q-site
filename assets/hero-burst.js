/* Home hero animation: the search window bursts apart, spins and reassembles. Plays once.
   TO TURN IT OFF: change ON to false. The page then shows the still screenshot as before. */
(function () {
  "use strict";
  var ON = true;
  var SPEED = 1.4, END = 11.5; // about 8 seconds
  var fig = document.querySelector('.home-hero .hero-shot'), art = document.querySelector('.home-hero .hero-art');
  if (!ON || !fig || !art) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var img = fig.querySelector('img'), h1 = document.querySelector('.home-hero h1');
  if (!img || !window.requestAnimationFrame) { return; }

  var css = document.createElement('style');
  css.textContent = '.burst-box{position:relative;line-height:0}.burst-box.tall{padding:72px 0}' +
    '.burst-layer{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:5}' +
    '.burst-pc{position:absolute;left:50%;top:50%;background-repeat:no-repeat;border-radius:5px}' +
    '.burst-tag{position:absolute;left:0;top:-9px;transform-origin:left bottom;background:#5b9bff;color:#08152b;font:800 11px/1.6 system-ui,sans-serif;padding:0 8px;border-radius:99px;white-space:nowrap;opacity:0}' +
    '.burst-replay{display:block;margin:4px auto 0;background:none;border:0;color:var(--muted);font:600 14px system-ui,sans-serif;text-decoration:underline;padding:6px 10px;cursor:pointer}';
  document.head.appendChild(css);

  var box = document.createElement('div'); box.className = 'burst-box';
  img.parentNode.insertBefore(box, img); box.appendChild(img);
  var narrow = window.matchMedia('(max-width: 860px)').matches;
  if (narrow && h1) { // on a phone, sit right under the headline
    h1.parentNode.insertBefore(art, h1.nextSibling);
    box.classList.add('tall');
  }
  var replay = document.createElement('button');
  replay.type = 'button'; replay.className = 'burst-replay'; replay.textContent = 'Replay animation';
  replay.style.visibility = 'hidden';
  fig.appendChild(replay);

  var layer, pieces, raf, t0, U = 1, Y = 1;
  var SS = 'assets/shot-search.webp', SP = 'assets/shot-people.webp';

  function piece(src, iw, ih, k, crop, home, a, b, z, tag, kind) {
    var el = document.createElement('div'); el.className = 'burst-pc';
    var w = crop[2] * k * U, h = crop[3] * k * U;
    el.style.cssText = 'width:' + w + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px;' +
      'background-image:url(' + src + ');background-size:' + iw * k * U + 'px ' + ih * k * U + 'px;' +
      'background-position:' + (-crop[0] * k * U) + 'px ' + (-crop[1] * k * U) + 'px';
    var t = null;
    if (tag) { t = document.createElement('span'); t.className = 'burst-tag'; t.textContent = tag; el.appendChild(t); }
    layer.appendChild(el);
    pieces.push({ el: el, home: home, a: a, b: b || a, z: z, tag: t, kind: kind, w: w });
  }

  function build() {
    if (layer) { layer.remove(); }
    layer = document.createElement('div'); layer.className = 'burst-layer'; layer.setAttribute('aria-hidden', 'true');
    box.appendChild(layer); pieces = [];
    U = img.clientWidth / 360;
    Y = (img.clientHeight + (narrow ? 170 : 90)) / 590;
    var S = 360 / 1600;
    // [x, y, scale, rotation, opacity], in units of a 360 wide window
    function cut(c, a, b, tag) {
      var home = [(c[0] + c[2] / 2 - 800) * S, (c[1] + c[3] / 2 - 512.5) * S, 1, 0, 1];
      piece(SS, 1600, 1025, S, c, home, a, b, 1, tag, 'main');
    }
    cut([0, 0, 1600, 44], [-8, -228, .95, -5, 1], [-6, -262, .8, -8, 1]);
    cut([26, 72, 1058, 40], [-40, -192, 1.1, 3, 1], [-48, -230, 1, 5, 1], 'Search');
    cut([1113, 74, 196, 32], [75, -160, 1.5, -8, 1], [120, -228, 1.3, -10, 1]);
    cut([1342, 74, 225, 32], [125, -196, 1.2, 9, 1], [120, -262, 1, 8, 1]);
    cut([28, 137, 1549, 54], [4, 108, .95, -2, 1], [0, 150, .8, -3, 1]);
    for (var i = 0; i < 17; i++) {
      var s = i % 2 ? 1 : -1, top = 195 + 46.5 * i;
      cut([28, top, 1549, Math.min(46.5, 975 - top)], [s * (8 + (i * 7) % 20), 128 + i * 8.6, .92, s * (1 + i % 4), 1],
        [s * (18 + (i * 11) % 30), 172 + i * 6, .68, s * (3 + i % 5), 1], i === 2 ? 'Emails' : null);
    }
    cut([0, 975, 1600, 50], [0, 281, .9, 2, 1], [0, 281, .75, 4, 1]);
    // The People view comes out of the People button
    var P = 330 / 1600, hide = [(1211 - 800) * S, (90 - 512.5) * S, .05, 0, 0];
    function part(c, b, tag, kind) {
      var a = [(c[0] + c[2] / 2 - 800) * P, (c[1] + c[3] / 2 - 546) * P - 25, 1, 0, 1];
      piece(SP, 1600, 1093, P, c, hide, a, b, kind === 'view' ? 3 : 4, tag, kind);
    }
    part([0, 0, 1600, 1093], [0, -20, .6, 0, 0], 'People view', 'view');
    part([27, 194, 519, 812], [-112, -78, 1.15, -6, 1], 'People', 'people');
    part([590, 88, 950, 400], [60, -125, 1.02, 4, 1], 'Activity graph', 'people');
    part([592, 528, 972, 110], [62, 0, 1.05, -4, 1], 'Habits', 'people');
    part([592, 660, 990, 346], [28, 80, 1.3, 3, 1], 'Attachments', 'people');
    var n = 0, total = pieces.length - 1;
    pieces.forEach(function (p) { if (p.kind !== 'view') { p.h = ((n++ * 13) % total) / (total - 1); } });
  }

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { return v * v * (3 - 2 * v); }
  function pop(v) { if (v >= 1) { return 1; } v--; return 1 + 2.4 * v * v * v + 1.4 * v * v; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }

  function frame(t) {
    var burst = clamp((t - 1.0) / .9), split = clamp((t - 4.0) / .9),
        spin = ease(clamp((t - 6.8) / 1)), back = ease(clamp((t - 9.8) / 1.2));
    var solid = t < 1.0 || t >= 11;
    img.style.visibility = solid ? '' : 'hidden';
    layer.style.display = solid ? 'none' : '';
    if (solid) { return; }
    pieces.forEach(function (p) {
      var v = mix(mix(p.home, p.a, pop(burst)), p.b, pop(split));
      var depth = 0;
      if (spin > 0 && p.kind !== 'view') {
        var u = Math.max(0, t - 6.8), ang = p.h * 17 + u * 2.2 + u * u * .9, r = 38 + (1 - p.h) * 115;
        depth = Math.sin(ang);
        v = mix(v, [r * Math.cos(ang), -245 + 490 * p.h + depth * 14,
          Math.min(.62, 200 * U / p.w) * (1 + .22 * depth), Math.cos(ang) * 16, .7 + .3 * (depth + 1) / 2], spin);
      }
      v = mix(v, p.home, back);
      var sc = Math.max(.01, v[2]);
      p.el.style.transform = 'translate(' + v[0] * U + 'px,' + v[1] * Y + 'px) rotate(' + v[3] + 'deg) scale(' + sc + ')';
      p.el.style.opacity = clamp(v[4]);
      p.el.style.zIndex = spin > .5 && back < .6 ? 10 + Math.round(depth * 9) : p.z;
      p.el.style.boxShadow = back < .95 && p.kind !== 'view' ? '0 7px 18px rgba(0,0,0,.4)' : '';
      if (p.tag) {
        p.tag.style.opacity = clamp(p.kind === 'main' ? burst * 2 - 1 : split * 2 - 1) * (1 - back);
        p.tag.style.transform = 'scale(' + Math.min(2.4, 1 / Math.max(.3, sc)) + ')';
      }
    });
  }

  function stop() {
    cancelAnimationFrame(raf);
    img.style.visibility = '';
    if (layer) { layer.remove(); layer = null; }
    replay.style.visibility = 'visible';
  }
  function tick(now) {
    if (t0 === undefined) { t0 = now; }
    var t = (now - t0) / 1000 * SPEED;
    if (t >= END) { stop(); return; }
    frame(t);
    raf = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(raf);
    replay.style.visibility = 'hidden';
    build(); t0 = undefined;
    raf = requestAnimationFrame(tick);
  }
  replay.addEventListener('click', play);
  var width = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== width) { width = window.innerWidth; stop(); } });

  function load(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = ok; i.onerror = no; i.src = src; });
  }
  // Start only once both pictures are in; if either fails, the still screenshot stays.
  Promise.all([load(SS), load(SP)]).then(function () { if (img.clientWidth) { play(); } }, function () {});
})();
