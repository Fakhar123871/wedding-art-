/* Lifafa design ki saari art, vector mein (kisi bhi screen par sharp). */
(function () {
  var GOLD = '#b8893e';

  /* wax seal ka be-tarteeb kinara: seeded noise se */
  function blob(cx, cy, r, seed) {
    var s = seed || 7, rnd = function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
    var n = 26, pts = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, rr = r * (1 + (rnd() - .5) * .14 + (i % 2 ? .03 : -.02));
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }

  function seal(initials) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<path d="' + blob(60, 62, 54, 11) + '" fill="#3d0711" opacity=".45" transform="translate(2 4)"/>' +
      '<path d="' + blob(60, 60, 54, 11) + '" fill="url(#g-wax)"/>' +
      '<circle cx="60" cy="60" r="38" fill="none" stroke="#4a0912" stroke-width="3" opacity=".55"/>' +
      '<circle cx="60" cy="60" r="38" fill="none" stroke="#d0505f" stroke-width="1" opacity=".45" transform="translate(-1 -1)"/>' +
      '<circle cx="60" cy="60" r="32" fill="url(#g-waxin)"/>' +
      '<use href="#s-sprig" x="30" y="72" width="60" height="18" style="color:#e3b9a0" opacity=".55"/>' +
      '<text x="60" y="68" text-anchor="middle" font-family="Cinzel, serif" font-size="22" font-weight="600" fill="#3d0711" opacity=".55" transform="translate(1 1.5)">' + initials + '</text>' +
      '<text x="60" y="68" text-anchor="middle" font-family="Cinzel, serif" font-size="22" font-weight="600" fill="#e8b9a6" opacity=".9">' + initials + '</text>' +
      '<path d="M26 40 C34 26 50 18 66 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".22"/>' +
      '</svg>';
  }

  /* lifafa: aage ke teen panne (left, right, bottom) */
  var front =
    '<svg viewBox="0 0 290 200" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 0 L150 114 L0 200Z" fill="url(#g-sideL)"/>' +
    '<path d="M290 0 L140 114 L290 200Z" fill="url(#g-sideR)"/>' +
    '<path d="M0 200 L145 92 L290 200Z" fill="url(#g-bottom)"/>' +
    '<path d="M0 200 L145 92 L290 200" fill="none" stroke="#c9ae93" stroke-width=".8"/>' +
    '<path d="M10 200 L145 100 L280 200" fill="none" stroke="' + GOLD + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 5.5" opacity=".85" vector-effect="non-scaling-stroke"/>' +
    '<path d="M22 200 L145 108.5 L268 200" fill="none" stroke="' + GOLD + '" stroke-width=".7" opacity=".6"/>' +
    '</svg>';

  /* upar wala flap: is par sunehri lace */
  var flap =
    '<svg viewBox="0 0 290 126" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 0 H290 L158 118 Q145 128 132 118 Z" fill="url(#g-flap)"/>' +
    '<path d="M0 0 H290 L158 118 Q145 128 132 118 Z" fill="url(#lace)" opacity=".7"/>' +
    '<path d="M12 4 L139 112 Q145 117 151 112 L278 4" fill="none" stroke="' + GOLD + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 5.5" vector-effect="non-scaling-stroke"/>' +
    '<path d="M26 4 L141 102 Q145 106 149 102 L264 4" fill="none" stroke="' + GOLD + '" stroke-width=".7" opacity=".7"/>' +
    '<path d="M0 0 L132 118 Q145 128 158 118 L290 0" fill="none" stroke="#c9ae93" stroke-width=".8"/>' +
    '</svg>';

  /* card ke upar Mughal mehrab (arch) jaali ke saath */
  var arch =
    '<svg viewBox="0 0 340 720" preserveAspectRatio="xMidYMin meet" aria-hidden="true">' +
    '<path d="M0 0 H340 V720 H312 V128 C312 86 262 66 216 54 C190 46 175 30 170 10 C165 30 150 46 124 54 C78 66 28 86 28 128 V720 H0 Z" fill="#efe2cc"/>' +
    '<path d="M0 0 H340 V720 H312 V128 C312 86 262 66 216 54 C190 46 175 30 170 10 C165 30 150 46 124 54 C78 66 28 86 28 128 V720 H0 Z" fill="url(#jaali)"/>' +
    '<path d="M312 720 V128 C312 86 262 66 216 54 C190 46 175 30 170 10 C165 30 150 46 124 54 C78 66 28 86 28 128 V720" fill="none" stroke="' + GOLD + '" stroke-width="1.6"/>' +
    '<path d="M302 720 V130 C302 94 256 76 212 64 C186 56 173 42 170 26 C167 42 154 56 128 64 C84 76 38 94 38 130 V720" fill="none" stroke="' + GOLD + '" stroke-width=".7"/>' +
    '<circle cx="170" cy="8" r="3" fill="' + GOLD + '"/>' +
    '</svg>';

  var defs =
    '<linearGradient id="g-sideL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ecdccc"/><stop offset="1" stop-color="#f4e8db"/></linearGradient>' +
    '<linearGradient id="g-sideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e5d2c0"/><stop offset="1" stop-color="#efe1d2"/></linearGradient>' +
    '<linearGradient id="g-bottom" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f6ece1"/><stop offset="1" stop-color="#eddccb"/></linearGradient>' +
    '<linearGradient id="g-flap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e3d4"/><stop offset="1" stop-color="#f8eee4"/></linearGradient>' +
    '<radialGradient id="g-wax" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#b2283d"/><stop offset=".55" stop-color="#7d1222"/><stop offset="1" stop-color="#4e0914"/></radialGradient>' +
    '<radialGradient id="g-waxin" cx=".6" cy=".7" r=".8"><stop offset="0" stop-color="#8e1a2b"/><stop offset="1" stop-color="#6a0f1d"/></radialGradient>' +
    '<radialGradient id="g-petal" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#c33a4e"/><stop offset=".6" stop-color="#8c1628"/><stop offset="1" stop-color="#550915"/></radialGradient>' +
    '<pattern id="jaali" width="14" height="14" patternUnits="userSpaceOnUse">' +
      '<path d="M7 1.5 C8.3 4.8 9.2 5.7 12.5 7 C9.2 8.3 8.3 9.2 7 12.5 C5.7 9.2 4.8 8.3 1.5 7 C4.8 5.7 5.7 4.8 7 1.5Z" fill="none" stroke="' + GOLD + '" stroke-width=".7"/>' +
      '<circle cx="7" cy="7" r="1.1" fill="' + GOLD + '"/><circle cx="0" cy="0" r="1" fill="' + GOLD + '" opacity=".8"/><circle cx="14" cy="0" r="1" fill="' + GOLD + '" opacity=".8"/>' +
      '<circle cx="0" cy="14" r="1" fill="' + GOLD + '" opacity=".8"/><circle cx="14" cy="14" r="1" fill="' + GOLD + '" opacity=".8"/></pattern>' +
    '<pattern id="lace" width="12" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M6 1 C7 4 8 5 11 6 C8 7 7 8 6 11 C5 8 4 7 1 6 C4 5 5 4 6 1Z" fill="none" stroke="#d6c2a8" stroke-width=".6"/></pattern>' +
    '<symbol id="s-petal" viewBox="0 0 40 40"><path d="M20 2 C32 6 39 18 34 30 C30 38 18 40 10 34 C2 28 4 12 20 2Z" fill="url(#g-petal)"/>' +
      '<path d="M20 6 C18 16 16 26 12 32" fill="none" stroke="#fff" stroke-width=".8" opacity=".22"/></symbol>' +
    '<symbol id="s-sprig" viewBox="0 0 120 36"><path d="M4 18 C40 12 80 12 116 18" fill="none" stroke="currentColor" stroke-width="1"/>' +
      '<path d="M60 9 L66 15 L60 21 L54 15 Z" fill="currentColor"/>' +
      '<g fill="currentColor"><path d="M0 0 C3 -5 10 -5 13 0 C10 5 3 5 0 0Z" transform="translate(40 15) rotate(-160)"/><path d="M0 0 C3 -5 10 -5 13 0 C10 5 3 5 0 0Z" transform="translate(80 15) rotate(-20)"/>' +
      '<circle cx="24" cy="16" r="1.6"/><circle cx="96" cy="16" r="1.6"/></g></symbol>';

  window.INVITE_ART = { defs: defs, seal: seal, front: front, flap: flap, arch: arch, blob: blob };
})();
