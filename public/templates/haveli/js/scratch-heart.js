/* =====================================================================
   Haveli-only scratch-to-reveal heart (canvas + pointer + petals).
   Not shared with other templates; keeps existing .rv / .big date markup
   and its dynamic data binding.
   ===================================================================== */
(function () {
  'use strict';

  var inv = document.getElementById('inv'), deck = document.getElementById('deck');
  if (!inv || !deck) return;
  var hearts = deck.querySelectorAll('.rv');
  if (!hearts.length) return;

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  /* ---------- full-invitation particle canvas ---------- */
  var pCanvas = document.createElement('canvas');
  pCanvas.className = 'rv-particles';
  pCanvas.setAttribute('aria-hidden', 'true');
  inv.appendChild(pCanvas);
  var pCtx = pCanvas.getContext('2d');

  function sizeParticles() {
    var r = inv.getBoundingClientRect();
    pCanvas.width = Math.max(1, Math.round(r.width * dpr));
    pCanvas.height = Math.max(1, Math.round(r.height * dpr));
  }
  sizeParticles();
  window.addEventListener('resize', sizeParticles);

  var parts = [], raf = 0, last = 0;
  var COLORS = ['#7a1c2a', '#9e3b4c', '#d99aa6', '#c9a45c', '#e8c989'];

  function spawn(x, y, count, burst) {
    if (reduced || !count) return;
    for (var i = 0; i < count; i++) {
      var a = burst ? (Math.PI * 2 * i / count + Math.random() * 0.45) : (Math.random() * Math.PI * 2);
      var sp = burst ? (70 + Math.random() * 140) : (25 + Math.random() * 60);
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (burst ? 90 : 18),
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 8,
        size: burst ? (5 + Math.random() * 6) : (3 + Math.random() * 4),
        color: COLORS[(Math.random() * COLORS.length) | 0],
        flower: Math.random() < 0.28,
        life: 0,
        max: 1400 + Math.random() * 500
      });
    }
    if (parts.length > 90) parts.splice(0, parts.length - 90);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function tick(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pCtx.clearRect(0, 0, pCanvas.width / dpr, pCanvas.height / dpr);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life += dt * 1000;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.vy += 260 * dt;
      p.vx *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      pCtx.save();
      pCtx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.fillStyle = p.color;
      if (p.flower) {
        for (var k = 0; k < 5; k++) {
          var ang = k * Math.PI * 2 / 5;
          pCtx.beginPath();
          pCtx.arc(Math.cos(ang) * p.size * 0.55, Math.sin(ang) * p.size * 0.55, p.size * 0.42, 0, 6.283);
          pCtx.fill();
        }
        pCtx.fillStyle = '#e8c989';
        pCtx.beginPath(); pCtx.arc(0, 0, p.size * 0.28, 0, 6.283); pCtx.fill();
      } else {
        pCtx.beginPath();
        pCtx.moveTo(0, -p.size);
        pCtx.quadraticCurveTo(p.size * 0.8, 0, 0, p.size);
        pCtx.quadraticCurveTo(-p.size * 0.8, 0, 0, -p.size);
        pCtx.fill();
      }
      pCtx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- symmetrical heart path ---------- */
  function heartPath(ctx, w, h) {
    ctx.beginPath();
    ctx.moveTo(w * 0.50, h * 0.96);
    ctx.bezierCurveTo(w * 0.12, h * 0.72, 0, h * 0.46, 0, h * 0.29);
    ctx.bezierCurveTo(0, h * 0.11, w * 0.13, 0, w * 0.285, 0);
    ctx.bezierCurveTo(w * 0.40, 0, w * 0.47, h * 0.08, w * 0.50, h * 0.18);
    ctx.bezierCurveTo(w * 0.53, h * 0.08, w * 0.60, 0, w * 0.715, 0);
    ctx.bezierCurveTo(w * 0.87, 0, w, h * 0.11, w, h * 0.29);
    ctx.bezierCurveTo(w, h * 0.46, w * 0.88, h * 0.72, w * 0.50, h * 0.96);
    ctx.closePath();
  }

  /* Normalized (0..1) heart hit test for the 50% scratch estimate. */
  function insideHeart(nx, ny) {
    var x = Math.abs(nx - 0.5) * 2, y = ny;
    if (y > 0.96 - x * 0.62) return false;
    if (y < 0.30) {
      var t = (x - 0.50) / 0.50;
      var top = 0.05 + Math.sqrt(Math.max(0, 1 - t * t)) * 0.25;
      if (y < top) return false;
    }
    return x <= 1;
  }

  function reveal(rv, burst) {
    if (!rv || rv.classList.contains('open')) return;
    rv.classList.add('open');
    var tap = rv.parentElement && rv.parentElement.querySelector('.rv-tap');
    if (tap) tap.hidden = true;
    var hr = rv.querySelector('.rv-heart');
    if (burst && hr && !reduced) {
      var ir = inv.getBoundingClientRect(), br = hr.getBoundingClientRect();
      spawn(br.left - ir.left + br.width / 2, br.top - ir.top + br.height / 2, 30, true);
    }
  }
  /* Used by invite.js for the accessible "Or tap here..." link and keyboard. */
  window.__haveliReveal = function (rv) { reveal(rv, true); };

  Array.prototype.forEach.call(hearts, function (rv) {
    if (rv.dataset.scratchReady) return;
    rv.dataset.scratchReady = '1';
    var heart = rv.querySelector('.rv-heart'), canvas = rv.querySelector('.rv-canvas'),
        label = rv.querySelector('.rv-label');
    if (!heart || !canvas) return;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var w = 0, h = 0, shown = false, lastPt = null, checks = 0;

    function paint() {
      var rect = heart.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      heartPath(ctx, w, h);
      ctx.shadowColor = 'rgba(74,10,22,.38)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      var g = ctx.createRadialGradient(w * 0.42, h * 0.30, w * 0.04, w * 0.50, h * 0.50, w * 0.78);
      g.addColorStop(0, '#a24355');
      g.addColorStop(0.5, '#7a1c2a');
      g.addColorStop(1, '#4a0a16');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.clip();
      var hl = ctx.createRadialGradient(w * 0.28, h * 0.24, 1, w * 0.28, h * 0.24, w * 0.50);
      hl.addColorStop(0, 'rgba(255,225,210,.30)');
      hl.addColorStop(1, 'rgba(255,225,210,0)');
      ctx.fillStyle = hl;
      ctx.fillRect(0, 0, w, h);
      /* deterministic glitter sparkles */
      var seed = 12345;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 60; i++) {
        var sx = rnd() * w, sy = rnd() * h, sr = 0.5 + rnd() * 1.3;
        ctx.fillStyle = 'rgba(255,240,215,' + (0.25 + rnd() * 0.55).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 6.283); ctx.fill();
        if (i % 9 === 0) {
          ctx.strokeStyle = 'rgba(255,240,215,.45)'; ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy);
          ctx.moveTo(sx, sy - 3); ctx.lineTo(sx, sy + 3);
          ctx.stroke();
        }
      }
      ctx.restore();
      heartPath(ctx, w, h);
      ctx.strokeStyle = '#d9b478';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    paint();
    window.addEventListener('resize', function () { if (!shown) paint(); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { if (!shown) paint(); });
      ro.observe(heart);
    }

    function localPt(ev) {
      var r = heart.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    }
    function fraction() {
      var sw = Math.max(1, Math.round(w / 8)), sh = Math.max(1, Math.round(h / 8));
      var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var cleared = 0, total = 0;
      for (var y = 0; y < sh; y++) for (var x = 0; x < sw; x++) {
        if (!insideHeart((x + 0.5) / sw, (y + 0.5) / sh)) continue;
        var px = Math.min(canvas.width - 1, Math.round((x + 0.5) * canvas.width / sw));
        var py = Math.min(canvas.height - 1, Math.round((y + 0.5) * canvas.height / sh));
        total++;
        if (data[(py * canvas.width + px) * 4 + 3] < 90) cleared++;
      }
      return total ? cleared / total : 0;
    }
    function scratch(a, b) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 26;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x, b.y, 13, 0, 6.283); ctx.fill();
      ctx.restore();
      if (label) label.style.opacity = String(Math.max(0.12, 1 - checks / 12));
      var ir = inv.getBoundingClientRect(), hr = heart.getBoundingClientRect();
      spawn(hr.left - ir.left + b.x, hr.top - ir.top + b.y, 2, false);
      if (++checks % 4 === 0 && fraction() >= 0.5) {
        shown = true;
        reveal(rv, true);
      }
    }
    function done() { shown = true; reveal(rv, true); }
    heart.addEventListener('pointerdown', function (ev) {
      if (shown) return;
      ev.preventDefault(); ev.stopPropagation();
      try { heart.setPointerCapture(ev.pointerId); } catch (e) {}
      lastPt = localPt(ev);
      scratch(lastPt, lastPt);
    });
    heart.addEventListener('pointermove', function (ev) {
      if (shown || !lastPt) return;
      ev.preventDefault(); ev.stopPropagation();
      var p = localPt(ev);
      scratch(lastPt, p);
      lastPt = p;
    });
    function end() { lastPt = null; }
    heart.addEventListener('pointerup', end);
    heart.addEventListener('pointercancel', end);
    heart.addEventListener('click', function (ev) { ev.stopPropagation(); });
    /* Keyboard / accessible link also reveals with the same burst. */
    rv.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); done(); }
    });
    var tapBtn = rv.parentElement && rv.parentElement.querySelector('.rv-tap-btn');
    if (tapBtn) tapBtn.addEventListener('click', done);
  });
})();
