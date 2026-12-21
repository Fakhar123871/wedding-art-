/* Invitation ka engine: data/invitation.js ka data + js/art.js ki art = poora card. */
(function () {
  'use strict';
  var C = window.INVITATION || {};
  var ART = window.INVITE_ART;
  var $ = function (id) { return document.getElementById(id); };
  var inv = $('inv'), deck = $('deck'), cover = $('cover');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var day = function (s) { var p = String(s || '').split('-').map(Number); return p[0] ? new Date(p[0], p[1] - 1, p[2]) : null; };
  var fdate = function (s) { var d = day(s); return d ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  var ftime = function (t) { if (!t) return ''; var p = t.split(':').map(Number), h = p[0] % 12 || 12; return h + ':' + String(p[1] || 0).padStart(2, '0') + (p[0] >= 12 ? ' pm' : ' am'); };
  var at = function (e) { var d = day(e.date); if (!d) return null; var p = (e.time || '00:00').split(':').map(Number); d.setHours(p[0] || 0, p[1] || 0); return d; };
  var stamp = function (d) { var z = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + 'T' + z(d.getHours()) + z(d.getMinutes()) + '00'; };

  var cp = C.couple || {}, fam = C.families || {}, gf = fam.groom || {}, bf = fam.bride || {};
  var first = cp.brideFirst ? cp.bride : cp.groom, second = cp.brideFirst ? cp.groom : cp.bride;
  var events = (C.events || []).slice().sort(function (a, b) { return (at(a) || 0) - (at(b) || 0); });
  var mainEvent = events.filter(function (e) { return e.date === C.mainDate; }).pop() || events[0];

  /* ---------- art ---------- */
  $('defs').innerHTML = ART.defs;
  $('cnames').textContent = (first || '') + ' & ' + (second || '');
  $('art').innerHTML =
    '<svg viewBox="-20 0 440 300" aria-hidden="true">' +
    '<g class="band"><path pathLength="1" d="M200 140 C170 156 134 130 95 146"/></g>' +
    '<g class="band"><path pathLength="1" d="M200 140 C230 156 266 130 305 146"/></g>' +
    '<g class="dl"><g transform="translate(-19 104.6) scale(.6)">' + ART.dove + '</g></g>' +
    '<g class="dr"><g transform="translate(419 104.6) scale(-.6 .6)">' + ART.dove + '</g></g>' +
    '<g class="bowg"><g transform="translate(200 140) scale(.9)">' + ART.bow + '</g></g>' +
    '</svg>';

  var corners = '<svg class="cn a" aria-hidden="true"><use href="#s-corner"/></svg><svg class="cn b" aria-hidden="true"><use href="#s-corner"/></svg>' +
    '<svg class="cn c" aria-hidden="true"><use href="#s-corner"/></svg><svg class="cn d" aria-hidden="true"><use href="#s-corner"/></svg>';
  var sprig = '<svg class="spr" viewBox="0 0 120 36" aria-hidden="true"><use href="#s-sprig"/></svg>';
  var doves = '<svg class="dv" viewBox="0 0 420 150" aria-hidden="true"><use href="#s-dove" x="10" y="5" width="200" height="140"/><g transform="translate(410 0) scale(-1 1)"><use href="#s-dove" x="0" y="5" width="200" height="140"/></g></svg>';
  var page = function (inner, extra) { return '<section class="pg paper">' + corners + inner + (extra || '') + '</section>'; };

  /* ---------- pages ---------- */
  function calendar(ds) {
    var d = day(ds); if (!d) return '';
    var y = d.getFullYear(), m = d.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), out = '';
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (w) { out += '<b>' + w + '</b>'; });
    for (var i = 0; i < lead; i++) out += '<span></span>';
    for (var k = 1; k <= n; k++) {
      out += k === d.getDate() ? '<span class="on">' + k + '<svg class="hrt" aria-hidden="true"><use href="#s-heart"/></svg></span>' : '<span>' + k + '</span>';
    }
    return '<div class="mon">' + esc(d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</div><div class="cal">' + out + '</div>';
  }

  var P = [];
  P.push(page(
    (C.bismillah ? '<div class="bis">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>' : '') + doves +
    '<p class="nm">' + esc(first) + '</p><div class="amp">&amp;</div><p class="nm">' + esc(second) + '</p>' + sprig +
    '<p class="k">' + esc(mainEvent ? fdate(mainEvent.date) : '') + '</p>',
    '<div class="hint">Scroll down</div>'));
  if (C.verse && C.verse.arabic) {
    P.push(page('<div class="ar">' + esc(C.verse.arabic) + '</div>' + sprig + '<p class="it">' + esc(C.verse.translation) + '</p><p class="k">' + esc(C.verse.source) + '</p>'));
  }
  P.push(page(
    '<p class="it">' + esc(C.message) + '</p>' + sprig +
    '<p class="big">' + esc(cp.groomFull) + '</p><p class="sm">son of ' + esc(gf.parents) + (gf.city ? ', ' + esc(gf.city) : '') + '</p>' +
    '<div class="amp">with</div>' +
    '<p class="big">' + esc(cp.brideFull) + '</p><p class="sm">daughter of ' + esc(bf.parents) + (bf.city ? ', ' + esc(bf.city) : '') + '</p>'));
  if (C.mainDate) P.push(page('<p class="k">Save the date</p>' + calendar(C.mainDate) + sprig + '<p class="big">' + esc(fdate(C.mainDate)) + '</p>'));

  events.forEach(function (e) {
    var t = at(e), q = encodeURIComponent([e.venue, e.address].filter(Boolean).join(', '));
    var cal = t ? 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.kind + ' of ' + first + ' & ' + second) +
      '&dates=' + stamp(t) + '/' + stamp(new Date(+t + 3 * 36e5)) + '&ctz=Asia/Karachi&location=' + q : '';
    P.push(page(
      '<p class="k">You are invited to the</p><h2 class="nm" style="font-size:58px">' + esc(e.kind) + '</h2>' + sprig +
      '<p class="big">' + esc(fdate(e.date)) + '</p><p>' + esc(ftime(e.time)) + '</p>' +
      '<p class="big" style="font-size:22px;margin-top:8px">' + esc(e.venue) + '</p><p class="sm">' + esc(e.address) + '</p>' +
      (e.dress ? '<p class="sm">Dress: ' + esc(e.dress) + '</p>' : '') +
      '<div class="lks">' + (q ? '<a class="lk" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + q + '">Directions</a>' : '') +
      (cal ? '<a class="lk" target="_blank" rel="noopener" href="' + cal + '">Add to calendar</a>' : '') + '</div>'));
  });

  var R = C.rsvp || {};
  P.push(page(
    '<p class="k">Counting the days</p><div class="cd" id="cd"></div>' + sprig +
    (R.enabled && events.length ?
      '<form class="rs" id="rs"><p class="h" style="text-align:center;font-size:26px">Will you join us?</p>' +
      '<input id="rs-name" required placeholder="Your name" autocomplete="name">' +
      events.map(function (e, i) { return '<label for="rs-e' + i + '">' + esc(e.kind) + ' <input id="rs-e' + i + '" type="number" min="0" max="20" value="0" inputmode="numeric" aria-label="Guests for ' + esc(e.kind) + '"></label>'; }).join('') +
      '<button type="submit">Send reply</button></form><div class="rs-ok" id="rs-ok" role="status"></div>' : '')));
  P.push(page(
    doves + '<p class="k">Dua</p><p class="it">' + esc(C.dua) + '</p>' + sprig +
    '<p class="nm" style="font-size:46px">' + esc(first) + ' &amp; ' + esc(second) + '</p>' +
    (C.contact && (C.contact.name || C.contact.phone) ? '<p class="sm">For any questions: ' + esc(C.contact.name) + '<br>' + esc(C.contact.phone) + '</p>' : '')));
  deck.innerHTML = P.join('');

  /* ---------- countdown ---------- */
  var target = mainEvent ? at(mainEvent) : null;
  function tick() {
    var cd = $('cd'); if (!cd) return;
    var ms = target ? Math.max(0, target - Date.now()) : 0;
    var parts = [[Math.floor(ms / 864e5), 'days'], [Math.floor(ms / 36e5) % 24, 'hours'], [Math.floor(ms / 6e4) % 60, 'min'], [Math.floor(ms / 1e3) % 60, 'sec']];
    cd.innerHTML = parts.map(function (p) { return '<div><strong>' + p[0] + '</strong><span>' + p[1] + '</span></div>'; }).join('');
  }
  tick(); setInterval(tick, 1000);

  /* ---------- reply (RSVP) ---------- */
  var form = $('rs');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = $('rs-name').value.trim(), counts = events.map(function (e, i) { return { kind: e.kind, guests: +$('rs-e' + i).value || 0 }; });
    var lines = counts.filter(function (c) { return c.guests > 0; }).map(function (c) { return c.kind + ': ' + c.guests; });
    var ok = $('rs-ok');
    var text = 'Assalam o Alaikum, this is ' + name + '. Reply for ' + first + ' & ' + second + "'s wedding. " + (lines.length ? lines.join(', ') : 'Sorry, we cannot attend.');
    if (R.endpoint) {
      fetch(R.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, replies: counts }) })
        .then(function (r) { if (!r.ok) throw 0; form.hidden = true; ok.textContent = 'Thank you, ' + name + '. Your reply has been sent.'; })
        .catch(function () { ok.textContent = 'Could not send the reply. Please try again.'; });
    } else if (R.whatsapp) {
      form.hidden = true;
      ok.innerHTML = 'Thank you, ' + esc(name) + '.<br><a class="lk" target="_blank" rel="noopener" href="https://wa.me/' + encodeURIComponent(R.whatsapp) + '?text=' + encodeURIComponent(text) + '">Send reply on WhatsApp</a>';
    } else {
      form.hidden = true; ok.textContent = 'Thank you, ' + name + '. Your reply is noted.';
    }
  });

  /* ---------- audio: song + parents' voice ---------- */
  var A = C.audio || {}, songVol = A.songVolume == null ? 0.6 : A.songVolume;
  var song = new Audio(), voice = new Audio(), missing = { song: !A.song, voice: !A.voice }, songOn = true;
  song.loop = true; song.preload = 'auto'; song.volume = songVol;
  voice.preload = 'auto';
  if (A.song) song.src = A.song;
  if (A.voice) voice.src = A.voice;
  song.addEventListener('error', function () { missing.song = true; });
  voice.addEventListener('error', function () { missing.voice = true; });
  $('voiceLbl').textContent = 'A message from ' + (A.voiceFrom || 'the family');
  if (!A.voice) $('voiceBtn').hidden = true;

  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 3200); }

  /* Agar audio file nahi mili, test ke liye apni file chunne ka mauqa */
  var pickFor = null, pick = $('pick');
  function askFile(which) { pickFor = which; toast(which === 'song' ? 'Song file not found. Choose an audio file to try it.' : 'Voice message not found. Choose a recording to try it.'); pick.value = ''; pick.click(); }
  pick.addEventListener('change', function () {
    var f = pick.files && pick.files[0]; if (!f || !pickFor) return;
    var url = URL.createObjectURL(f);
    if (pickFor === 'song') { missing.song = false; song.src = url; songOn = true; setSong(); }
    else { missing.voice = false; voice.src = url; playVoice(); }
  });

  function setSong() {
    var b = $('songBtn');
    b.setAttribute('aria-pressed', String(songOn));
    b.setAttribute('aria-label', songOn ? 'Turn music off' : 'Turn music on');
    if (songOn && !missing.song) song.play().catch(function () {}); else song.pause();
  }
  $('songBtn').addEventListener('click', function () {
    if (!songOn && missing.song) { askFile('song'); return; }
    songOn = !songOn; setSong();
  });

  function playVoice() {
    song.volume = Math.min(songVol, 0.12);
    voice.currentTime = 0;
    voice.play().then(function () { $('voiceBtn').classList.add('playing'); }).catch(function () { song.volume = songVol; });
  }
  function stopVoice() { voice.pause(); $('voiceBtn').classList.remove('playing'); song.volume = songVol; $('prg').style.strokeDashoffset = 100; }
  $('voiceBtn').addEventListener('click', function () {
    if (missing.voice) { askFile('voice'); return; }
    if (voice.paused) playVoice(); else stopVoice();
  });
  voice.addEventListener('timeupdate', function () { if (voice.duration) $('prg').style.strokeDashoffset = 100 - voice.currentTime / voice.duration * 100; });
  voice.addEventListener('ended', stopVoice);

  /* ---------- opening ---------- */
  function open(fast) {
    if (inv.classList.contains('opening')) return;
    if (fast) inv.classList.add('skipping');
    inv.classList.add('opening');
    if (songOn && !missing.song) song.play().catch(function () {});
    setTimeout(function () { cover.hidden = true; inv.classList.add('opened'); inv.classList.remove('skipping'); deck.focus && deck.setAttribute('tabindex', '-1'); }, fast || reduced ? 60 : 2700);
  }
  cover.addEventListener('click', function (ev) { open(ev.target.id === 'skip'); });
  cover.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(false); } });

  /* Admin preview: index.html#open se card seedha khula dikhe */
  if (location.hash === '#open') open(true);
})();
