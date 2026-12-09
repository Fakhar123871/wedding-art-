/* Alamgiri design ki saari art (vector): raat, qila, pital ki keelon wale darwaze,
   laaltainon wala Mughal baagh aur roshan masjid. Koi text image mein nahi. */
(function () {
  var seed = 9;
  var rnd = function () { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  var f = function (n) { return Math.round(n * 10) / 10; };
  var MARBLE = '#f3e3c8', GOLD = '#e2b45a';

  /* ---------------- the world behind the gate ---------------- */
  function lantern(x, y, s) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')">' +
      '<circle class="flick" cy="-18" r="24" fill="url(#g-lamp)"/>' +
      '<rect x="-1.2" y="-6" width="2.4" height="6" fill="#3b2414"/>' +
      '<path d="M-6 -30 L6 -30 L8 -18 L6 -6 L-6 -6 L-8 -18 Z" fill="#ffd98a" stroke="#6b4423" stroke-width="1"/>' +
      '<path d="M0 -30 V-6 M-4 -29 L-5.5 -7 M4 -29 L5.5 -7" stroke="#b07a3a" stroke-width=".6"/>' +
      '<path d="M-8 -30 L0 -39 L8 -30 Z" fill="#6b4423"/><circle cy="-40" r="1.6" fill="#6b4423"/></g>';
  }
  function hanging(x, len, s) {
    return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + len + '" stroke="#8a6a3a" stroke-width=".8"/>' + lantern(x, len + 40 * s, s);
  }

  var stars = '';
  for (var i = 0; i < 80; i++) {
    var sx = rnd() * 400, sy = rnd() * 400, sr = .35 + rnd() * 1.1;
    stars += '<circle' + (i % 6 === 0 ? ' class="tw" style="animation-delay:' + f(rnd() * 3) + 's"' : '') + ' cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(sr) + '" fill="#fff6dc" opacity="' + f(.4 + rnd() * .6) + '"/>';
  }

  function minaret(x) {
    return '<rect x="' + (x - 7) + '" y="330" width="14" height="175" fill="url(#g-lit)"/>' +
      '<rect x="' + (x - 7) + '" y="330" width="4" height="175" fill="#000" opacity=".12"/>' +
      '<rect x="' + (x - 11) + '" y="380" width="22" height="5" fill="#f1d3a6"/><rect x="' + (x - 11) + '" y="440" width="22" height="5" fill="#f1d3a6"/>' +
      '<rect x="' + (x - 9) + '" y="318" width="18" height="12" fill="#f4d9b0"/>' +
      '<path d="M' + (x - 10) + ' 318 C' + (x - 10) + ' 304 ' + (x - 3) + ' 298 ' + x + ' 291 C' + (x + 3) + ' 298 ' + (x + 10) + ' 304 ' + (x + 10) + ' 318 Z" fill="url(#g-lit)"/>' +
      '<line x1="' + x + '" y1="291" x2="' + x + '" y2="283" stroke="' + GOLD + '" stroke-width="1.2"/>';
  }
  function dome(cx, w, top, base) {
    return '<path d="M' + (cx - w) + ' ' + base + ' C' + (cx - w - 1) + ' ' + (base - (base - top) * .55) + ' ' + (cx - w * .45) + ' ' + (top + (base - top) * .3) + ' ' + cx + ' ' + top +
      ' C' + (cx + w * .45) + ' ' + (top + (base - top) * .3) + ' ' + (cx + w + 1) + ' ' + (base - (base - top) * .55) + ' ' + (cx + w) + ' ' + base + ' Z" fill="url(#g-lit)"/>' +
      '<path d="M' + (cx - w) + ' ' + base + ' C' + (cx - w - 1) + ' ' + (base - (base - top) * .55) + ' ' + (cx - w * .45) + ' ' + (top + (base - top) * .3) + ' ' + cx + ' ' + top + ' L' + cx + ' ' + base + ' Z" fill="#000" opacity=".1"/>' +
      '<line x1="' + cx + '" y1="' + top + '" x2="' + cx + '" y2="' + (top - 16) + '" stroke="' + GOLD + '" stroke-width="1.4"/><circle cx="' + cx + '" cy="' + (top - 18) + '" r="2" fill="' + GOLD + '"/>';
  }
  function smallArch(x, w, h) {
    return '<path d="M' + x + ' 505 V' + (505 - h) + ' C' + x + ' ' + (505 - h - 8) + ' ' + (x + w / 2) + ' ' + (505 - h - 12) + ' ' + (x + w / 2) + ' ' + (505 - h - 16) +
      ' C' + (x + w / 2) + ' ' + (505 - h - 12) + ' ' + (x + w) + ' ' + (505 - h - 8) + ' ' + (x + w) + ' ' + (505 - h) + ' V505 Z" fill="#ffc777" opacity=".8"/>';
  }

  var mosque =
    '<ellipse cx="200" cy="470" rx="250" ry="130" fill="url(#g-glow)"/>' +
    minaret(62) + minaret(338) +
    dome(130, 26, 378, 422) + dome(270, 26, 378, 422) +
    '<rect x="152" y="408" width="96" height="14" fill="#f1d3a6"/>' + dome(200, 48, 338, 412) +
    '<rect x="105" y="420" width="190" height="85" fill="url(#g-lit)"/>' +
    (function () { var s = ''; for (var x = 106; x < 294; x += 8) s += '<rect x="' + x + '" y="415" width="5" height="6" fill="#f4d9b0"/>'; return s; })() +
    '<rect x="165" y="392" width="70" height="113" fill="#f6dcb2"/>' +
    '<path d="M178 505 V455 C178 432 192 420 200 408 C208 420 222 432 222 455 V505 Z" fill="#ffcf86"/>' +
    '<path d="M184 505 V458 C184 440 194 430 200 421 C206 430 216 440 216 458 V505 Z" fill="#ffe7b0" opacity=".7"/>' +
    smallArch(116, 16, 22) + smallArch(140, 16, 22) + smallArch(244, 16, 22) + smallArch(268, 16, 22) +
    '<rect x="40" y="505" width="320" height="14" fill="#c79a74"/>';

  var trees = '';
  [[16, 1.1], [40, .9], [384, 1.1], [360, .9], [88, .6], [312, .6]].forEach(function (t) {
    trees += '<ellipse cx="' + t[0] + '" cy="' + (518 - 38 * t[1]) + '" rx="' + f(10 * t[1]) + '" ry="' + f(44 * t[1]) + '" fill="#0a1916"/>';
  });

  var petals = '';
  for (var p = 0; p < 46; p++) {
    var t = Math.pow(rnd(), .8), py = 525 + t * 335, hw = 40 + t * 120, px = 200 + (rnd() * 2 - 1) * hw * .9, ps = 1 + t * 3;
    petals += '<ellipse cx="' + f(px) + '" cy="' + f(py) + '" rx="' + f(ps * 1.3) + '" ry="' + f(ps * .8) + '" fill="' + (rnd() > .5 ? '#b3182f' : '#d23a4f') + '" transform="rotate(' + f(rnd() * 180) + ' ' + f(px) + ' ' + f(py) + ')"/>';
  }

  var lamps = '';
  [.12, .3, .54, .84].forEach(function (t) {
    var y = 520 + t * 340, hw = 40 + t * 120 + 12 + t * 20, s = .45 + t * 1.5;
    lamps += lantern(200 - hw, y, s) + lantern(200 + hw, y, s);
  });

  var world =
    '<svg class="world-svg" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="400" height="860" fill="url(#g-sky)"/>' + stars +
    '<defs><radialGradient id="g-moonglow"><stop offset="0" stop-color="#fff1c8" stop-opacity=".22"/><stop offset="1" stop-color="#fff1c8" stop-opacity="0"/></radialGradient><mask id="m-moon"><circle cx="284" cy="96" r="18" fill="#fff"/><circle cx="292" cy="90" r="16" fill="#000"/></mask></defs><circle cx="284" cy="96" r="46" fill="url(#g-moonglow)"/><circle cx="284" cy="96" r="18" fill="#fff1c8" mask="url(#m-moon)"/>' +
    mosque + trees +
    '<rect x="0" y="515" width="400" height="9" fill="#2a1712"/>' +
    '<rect x="0" y="524" width="400" height="336" fill="#0d1f18"/>' +
    '<path d="M160 524 L240 524 L360 860 L40 860 Z" fill="url(#g-path)"/>' +
    '<path d="M160 524 L40 860 M240 524 L360 860" stroke="#e0915c" stroke-width="1.4" opacity=".5"/>' +
    '<path d="M194 524 L206 524 L232 860 L168 860 Z" fill="url(#g-water)"/>' +
    '<path d="M198 540 L202 540 L206 640 L194 640 Z" fill="#ffd590" opacity=".35"/>' +
    petals + lamps +
    hanging(34, 60, .7) + hanging(78, 26, .55) + hanging(366, 60, .7) + hanging(322, 26, .55) +
    '</svg>';

  /* ---------------- the fort gate ---------------- */
  var ARCH = 'M120 700 V420 C120 362 164 332 200 286 C236 332 280 362 280 420 V700 Z';
  var OUTER = 'M0 60 H72 V200 H328 V60 H400 V860 H0 Z';

  function door(x0, side) {
    var s = '<rect x="' + x0 + '" y="280" width="80" height="420" fill="url(#g-wood)"/>';
    s += '<rect x="' + (x0 + 4) + '" y="290" width="72" height="404" fill="none" stroke="#2a1409" stroke-width="2"/>';
    for (var px = x0 + 16; px < x0 + 80; px += 16) s += '<line x1="' + px + '" y1="282" x2="' + px + '" y2="698" stroke="#2a1409" stroke-width=".8" opacity=".6"/>';
    [380, 500, 620].forEach(function (by) { s += '<rect x="' + x0 + '" y="' + by + '" width="80" height="7" fill="#24130a"/>'; });
    for (var sy = 300; sy < 690; sy += 20) for (var sx2 = x0 + 10; sx2 < x0 + 78; sx2 += 15) s += '<circle cx="' + sx2 + '" cy="' + sy + '" r="2.3" fill="url(#g-brass)"/>';
    var hx = side === 'l' ? x0 + 70 : x0 + 10;
    s += '<circle cx="' + hx + '" cy="530" r="7" fill="none" stroke="url(#g-brass)" stroke-width="2.4"/><circle cx="' + hx + '" cy="522" r="2.6" fill="url(#g-brass)"/>';
    s += '<rect x="' + x0 + '" y="280" width="80" height="420" fill="url(#g-doorshade' + side + ')"/>';
    return s;
  }

  function chhatri(cx, y) {
    return '<rect x="' + (cx - 30) + '" y="' + (y + 32) + '" width="60" height="8" fill="#9c4128"/>' +
      '<rect x="' + (cx - 24) + '" y="' + (y + 14) + '" width="4" height="18" fill="#c4613d"/><rect x="' + (cx - 2) + '" y="' + (y + 14) + '" width="4" height="18" fill="#c4613d"/><rect x="' + (cx + 20) + '" y="' + (y + 14) + '" width="4" height="18" fill="#c4613d"/>' +
      '<rect x="' + (cx - 28) + '" y="' + (y + 10) + '" width="56" height="5" fill="' + MARBLE + '"/>' +
      '<path d="M' + (cx - 24) + ' ' + (y + 10) + ' C' + (cx - 24) + ' ' + (y - 6) + ' ' + (cx - 8) + ' ' + (y - 14) + ' ' + cx + ' ' + (y - 22) + ' C' + (cx + 8) + ' ' + (y - 14) + ' ' + (cx + 24) + ' ' + (y - 6) + ' ' + (cx + 24) + ' ' + (y + 10) + ' Z" fill="' + MARBLE + '"/>' +
      '<line x1="' + cx + '" y1="' + (y - 22) + '" x2="' + cx + '" y2="' + (y - 34) + '" stroke="' + GOLD + '" stroke-width="1.6"/>';
  }
  function tower(x0, w) {
    var s = '<rect x="' + x0 + '" y="60" width="' + w + '" height="800" fill="url(#g-tower)"/>';
    [200, 330, 460, 590].forEach(function (y) { s += '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="4" fill="' + MARBLE + '" opacity=".75"/>'; });
    [262, 392, 522].forEach(function (y) {
      var cx = x0 + w / 2;
      s += '<path d="M' + (cx - 11) + ' ' + (y + 34) + ' V' + (y + 6) + ' C' + (cx - 11) + ' ' + (y - 2) + ' ' + (cx - 4) + ' ' + (y - 6) + ' ' + cx + ' ' + (y - 12) + ' C' + (cx + 4) + ' ' + (y - 6) + ' ' + (cx + 11) + ' ' + (y - 2) + ' ' + (cx + 11) + ' ' + (y + 6) + ' V' + (y + 34) + ' Z" fill="#5c1f10" opacity=".55" stroke="' + MARBLE + '" stroke-width="1" stroke-opacity=".7"/>';
    });
    for (var mx = x0 + 2; mx < x0 + w - 6; mx += 12) s += '<path d="M' + mx + ' 62 V52 C' + mx + ' 47 ' + (mx + 4) + ' 44 ' + (mx + 5) + ' 41 C' + (mx + 6) + ' 44 ' + (mx + 10) + ' 47 ' + (mx + 10) + ' 52 V62 Z" fill="#8c3820"/>';
    return s + chhatri(x0 + w / 2, 6);
  }
  function rosette(cx, cy, r) {
    var s = '<g transform="translate(' + cx + ' ' + cy + ')" fill="none" stroke="' + MARBLE + '" stroke-width="1.2">';
    for (var k = 0; k < 8; k++) s += '<ellipse rx="' + (r * .32) + '" ry="' + (r * .9) + '" transform="rotate(' + (k * 22.5) + ')"/>';
    return s + '<circle r="' + (r * .25) + '" fill="' + GOLD + '" stroke="none"/></g>';
  }

  var courses = '';
  for (var cy = 220; cy < 860; cy += 26) courses += '<line x1="0" y1="' + cy + '" x2="400" y2="' + cy + '" stroke="#3a1208" stroke-width=".7" opacity=".35"/>';
  for (var cy2 = 220, row = 0; cy2 < 700; cy2 += 26, row++) for (var cx2 = (row % 2) * 24; cx2 < 400; cx2 += 48) courses += '<line x1="' + cx2 + '" y1="' + cy2 + '" x2="' + cx2 + '" y2="' + (cy2 + 26) + '" stroke="#3a1208" stroke-width=".6" opacity=".25"/>';

  var parapet = '';
  for (var mx2 = 74; mx2 < 326; mx2 += 14) parapet += '<path d="M' + mx2 + ' 202 V190 C' + mx2 + ' 185 ' + (mx2 + 5) + ' 182 ' + (mx2 + 6) + ' 178 C' + (mx2 + 7) + ' 182 ' + (mx2 + 12) + ' 185 ' + (mx2 + 12) + ' 190 V202 Z" fill="#9a4126"/>';

  var strings = '';
  for (var gx = 132; gx <= 268; gx += 12) {
    var y0 = 302 + Math.pow((gx - 200) / 80, 2) * 105, len = 50 + rnd() * 70, col = rnd() > .5;
    strings += '<line x1="' + gx + '" y1="' + f(y0) + '" x2="' + gx + '" y2="' + f(y0 + len) + '" stroke="#7a4a1a" stroke-width=".5"/>';
    for (var d = 0; d < len; d += 6) strings += '<circle cx="' + gx + '" cy="' + f(y0 + d) + '" r="2.1" fill="' + ((d / 6 + (col ? 1 : 0)) % 2 ? '#ff9a1f' : '#ffc23d') + '"/>';
    strings += '<circle class="flick" cx="' + gx + '" cy="' + f(y0 + len + 4) + '" r="5" fill="url(#g-lamp)"/><circle cx="' + gx + '" cy="' + f(y0 + len + 4) + '" r="1.6" fill="#fff3c4"/>';
  }

  function urn(cx) {
    var s = '<path d="M' + (cx - 14) + ' 700 C' + (cx - 20) + ' 680 ' + (cx - 16) + ' 664 ' + (cx - 10) + ' 660 H' + (cx + 10) + ' C' + (cx + 16) + ' 664 ' + (cx + 20) + ' 680 ' + (cx + 14) + ' 700 Z" fill="#c9a37a" stroke="#6b4423" stroke-width=".8"/>';
    for (var k = 0; k < 14; k++) { var a = k / 14 * Math.PI, rr = 10 + rnd() * 9; s += '<circle cx="' + f(cx + Math.cos(a) * rr * 1.3) + '" cy="' + f(658 - Math.sin(a) * rr) + '" r="' + f(3 + rnd() * 2.5) + '" fill="' + ['#c21f3a', '#f2f0e6', '#e55a6c', '#ffb347'][k % 4] + '"/>'; }
    return s + '<path d="M' + (cx - 16) + ' 660 Q' + cx + ' 640 ' + (cx + 16) + ' 660" fill="#1f4a2a" opacity=".8"/>';
  }

  var gate =
    '<svg class="gate-svg" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<g class="whole">' +
    '<rect x="118" y="276" width="164" height="430" fill="#1a0b05"/>' +
    '<g class="dl">' + door(120, 'l') + '</g><g class="dr">' + door(200, 'r') + '</g>' +
    '<path d="' + OUTER + ' ' + ARCH + '" fill="url(#g-sand)" fill-rule="evenodd"/>' +
    '<g clip-path="url(#c-wall)">' + courses + '</g>' +
    parapet +
    '<rect x="88" y="208" width="224" height="504" fill="#b5553a" opacity=".55"/>' +
    '<path d="M88 208 H312 V712 H88 Z ' + ARCH + '" fill="url(#g-pishtaq)" fill-rule="evenodd"/>' +
    '<rect x="96" y="216" width="208" height="488" fill="none" stroke="' + MARBLE + '" stroke-width="3"/>' +
    '<rect x="102" y="222" width="196" height="476" fill="none" stroke="' + MARBLE + '" stroke-width=".8" opacity=".8"/>' +
    '<rect x="102" y="228" width="196" height="14" fill="' + MARBLE + '" opacity=".9"/>' +
    (function () { var s = ''; for (var x = 108; x < 296; x += 12) s += '<path d="M' + x + ' 235 l4 -4 l4 4 l-4 4 Z" fill="#9c4128"/>'; return s; })() +
    '<path d="' + ARCH + '" fill="none" stroke="' + MARBLE + '" stroke-width="4"/>' +
    '<path d="M110 704 V420 C110 356 158 322 200 272 C242 322 290 356 290 420 V704" fill="none" stroke="' + MARBLE + '" stroke-width="1.2" opacity=".8"/>' +
    rosette(140, 290, 16) + rosette(260, 290, 16) +
    tower(0, 72) + tower(328, 72) +
    strings +
    '<g><path d="M96 455 h8 v20 h-8 Z" fill="#2a160c"/>' + '<g class="wl">' + '<circle class="flick" cx="100" cy="485" r="60" fill="url(#g-lamp)" opacity=".55"/></g>' + '<path d="M93 470 L107 470 L109 484 L107 498 L93 498 L91 484 Z" fill="#ffd98a" stroke="#6b4423"/></g>' +
    '<g><path d="M296 455 h8 v20 h-8 Z" fill="#2a160c"/>' + '<circle class="flick" cx="300" cy="485" r="60" fill="url(#g-lamp)" opacity=".55"/>' + '<path d="M293 470 L307 470 L309 484 L307 498 L293 498 L291 484 Z" fill="#ffd98a" stroke="#6b4423"/></g>' +
    '<rect x="0" y="700" width="400" height="22" fill="#c46a45"/><rect x="0" y="700" width="400" height="2" fill="#f0b48a"/>' +
    '<rect x="0" y="722" width="400" height="24" fill="#b05c3a"/><rect x="0" y="722" width="400" height="2" fill="#e8a27a"/>' +
    '<rect x="0" y="746" width="400" height="26" fill="#9c4f31"/><rect x="0" y="746" width="400" height="2" fill="#d99269"/>' +
    '<rect x="0" y="772" width="400" height="88" fill="#5d2516"/>' +
    '<ellipse cx="200" cy="740" rx="230" ry="150" fill="url(#g-glow)" opacity=".55"/>' +
    urn(52) + urn(348) +
    '</g></svg>';

  /* ---------------- card mehrab: lal patthar, sang-e-marmar ki inlay ---------------- */
  var SP = 'M0 0 H340 V720 H312 V128 C312 86 262 66 216 54 C190 46 175 30 170 10 C165 30 150 46 124 54 C78 66 28 86 28 128 V720 H0 Z';
  var arch =
    '<svg viewBox="0 0 340 720" preserveAspectRatio="xMidYMin meet" aria-hidden="true">' +
    '<path d="' + SP + '" fill="url(#g-cardsand)"/>' +
    '<path d="' + SP + '" fill="url(#inlay)"/>' +
    '<path d="M312 720 V128 C312 86 262 66 216 54 C190 46 175 30 170 10 C165 30 150 46 124 54 C78 66 28 86 28 128 V720" fill="none" stroke="' + MARBLE + '" stroke-width="3"/>' +
    '<path d="M303 720 V130 C303 94 256 76 212 64 C186 56 173 42 170 26 C167 42 154 56 128 64 C84 76 37 94 37 130 V720" fill="none" stroke="#c99a4a" stroke-width="1"/>' +
    rosette(52, 40, 10) + rosette(288, 40, 10) +
    '<circle cx="170" cy="8" r="3.4" fill="' + GOLD + '"/></svg>';

  var defs =
    '<linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050822"/><stop offset=".42" stop-color="#121844"/><stop offset=".56" stop-color="#2b2557"/><stop offset=".62" stop-color="#4a2f52"/></linearGradient>' +
    '<radialGradient id="g-glow"><stop offset="0" stop-color="#ffc46b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="g-lamp"><stop offset="0" stop-color="#fff6d6"/><stop offset=".25" stop-color="#ffcf70" stop-opacity=".8"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="g-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c0a6"/><stop offset="1" stop-color="#ffe0ad"/></linearGradient>' +
    '<linearGradient id="g-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2e1c"/><stop offset="1" stop-color="#9c4a2b"/></linearGradient>' +
    '<linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#28336a"/><stop offset="1" stop-color="#4a5da0"/></linearGradient>' +
    '<linearGradient id="g-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e2614"/><stop offset=".45" stop-color="#b4512f"/><stop offset=".8" stop-color="#c9643b"/><stop offset="1" stop-color="#7a2c18"/></linearGradient>' +
    '<linearGradient id="g-pishtaq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f3a20"/><stop offset=".6" stop-color="#c25e38"/><stop offset="1" stop-color="#d77a4c"/></linearGradient>' +
    '<linearGradient id="g-tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a1d0e"/><stop offset=".3" stop-color="#a8482a"/><stop offset=".7" stop-color="#b9573a"/><stop offset="1" stop-color="#5e2011"/></linearGradient>' +
    '<linearGradient id="g-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e1c0d"/><stop offset=".6" stop-color="#6b3418"/><stop offset="1" stop-color="#82431f"/></linearGradient>' +
    '<linearGradient id="g-doorshadel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>' +
    '<linearGradient id="g-doorshader" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>' +
    '<radialGradient id="g-brass" cx=".35" cy=".3"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#7a5414"/></radialGradient>' +
    '<linearGradient id="g-cardsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e3620"/><stop offset=".35" stop-color="#ad4a2b"/><stop offset="1" stop-color="#9a3e24"/></linearGradient>' +
    '<clipPath id="c-wall"><path d="M0 200 H400 V700 H0 Z ' + ARCH + '" clip-rule="evenodd"/></clipPath>' +
    '<pattern id="inlay" width="16" height="16" patternUnits="userSpaceOnUse">' +
      '<path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="none" stroke="#f3e3c8" stroke-width=".7" opacity=".55"/><circle cx="8" cy="8" r="1" fill="#e2b45a"/></pattern>' +
    '<symbol id="s-petal" viewBox="0 0 40 40"><path d="M20 2 C32 6 39 18 34 30 C30 38 18 40 10 34 C2 28 4 12 20 2Z" fill="#b3182f"/><path d="M20 2 C32 6 39 18 34 30 C28 22 24 12 20 2Z" fill="#d23a4f" opacity=".7"/></symbol>' +
    '<symbol id="s-sprig" viewBox="0 0 120 36"><path d="M4 18 C40 12 80 12 116 18" fill="none" stroke="currentColor" stroke-width="1"/>' +
      '<path d="M60 9 L66 15 L60 21 L54 15 Z" fill="currentColor"/>' +
      '<g fill="currentColor"><path d="M0 0 C3 -5 10 -5 13 0 C10 5 3 5 0 0Z" transform="translate(40 15) rotate(-160)"/><path d="M0 0 C3 -5 10 -5 13 0 C10 5 3 5 0 0Z" transform="translate(80 15) rotate(-20)"/>' +
      '<circle cx="24" cy="16" r="1.6"/><circle cx="96" cy="16" r="1.6"/></g></symbol>';

  window.INVITE_ART = { defs: defs, world: world, gate: gate, arch: arch };
})();
