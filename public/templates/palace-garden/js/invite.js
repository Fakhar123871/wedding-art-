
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
  var corners = '<svg class="cn a" aria-hidden="true"><use href="#s-corner"/></svg><svg class="cn b" aria-hidden="true"><use href="#s-corner"/></svg>' +
    '<svg class="cn c" aria-hidden="true"><use href="#s-corner"/></svg><svg class="cn d" aria-hidden="true"><use href="#s-corner"/></svg>';
  var sprig = '<svg class="spr" viewBox="0 0 120 36" aria-hidden="true"><use href="#s-sprig"/></svg>';
  var doves = '<svg class="dv" viewBox="0 0 420 150" aria-hidden="true"><use href="#s-dove" x="10" y="5" width="200" height="140"/><g transform="translate(410 0) scale(-1 1)"><use href="#s-dove" x="0" y="5" width="200" height="140"/></g></svg>';
  var page = function (inner, extra, bg) { return bg ? '<section class="pg scene ' + bg + '"><div class="in">' + inner + '</div>' + (extra || '') + '</section>' : ''; };
  var looks = { mehndi: 'yellow', nikkah: 'green', baraat: 'maroon', walima: 'white' };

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
  if (C.verse && C.verse.arabic) {
    P.push(page('<div class="ar">' + esc(C.verse.arabic) + '</div>' + sprig + '<p class="it">' + esc(C.verse.translation) + '</p><p class="k">' + esc(C.verse.source) + '</p>', '', 'white'));
  }
  P.push(page(
    '<p class="it">' + esc(C.message) + '</p>' + sprig +
    '<p class="big">' + esc(cp.groomFull) + '</p><p class="sm">son of ' + esc(gf.parents) + (gf.city ? ', ' + esc(gf.city) : '') + '</p>' +
    '<div class="amp">with</div>' +
    '<p class="big">' + esc(cp.brideFull) + '</p><p class="sm">daughter of ' + esc(bf.parents) + (bf.city ? ', ' + esc(bf.city) : '') + '</p>', '', 'cream'));
  if (C.mainDate) P.push(page('<p class="k">Save the date</p>' + calendar(C.mainDate) + sprig + '<p class="big">' + esc(fdate(C.mainDate)) + '</p>', '', 'cream'));

  events.forEach(function (e) {
    var t = at(e), q = encodeURIComponent([e.venue, e.address].filter(Boolean).join(', '));
    var cal = t ? 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.kind + ' of ' + first + ' & ' + second) +
      '&dates=' + stamp(t) + '/' + stamp(new Date(+t + 3 * 36e5)) + '&ctz=Asia/Karachi&location=' + q : '';
    P.push(page(
      '<p class="k">You are invited to the</p><h2 class="nm" style="font-size:58px">' + esc(e.kind) + '</h2>' + sprig +
      '<p class="big">' + esc(fdate(e.date)) + '</p><p>' + esc(ftime(e.time)) + '</p>' +
      '<p class="big" style="font-size:22px;margin-top:8px">' + esc(e.venue) + '</p><p class="sm">' + esc(e.address) + '</p>' +
      (e.dress ? '<p class="sm">Dress: ' + esc(e.dress) + '</p>' : '') +
      '<div class="lks">' + (function(){
    var mapEnabled = e.mapEnabled !== false;
    var rawMap = (typeof e.map==="string") ? e.map.trim() : "";
    var safeMap = /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(rawMap) || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(rawMap) ? rawMap : "";
    var mapHref = safeMap || (q ? "https://www.google.com/maps/search/?api=1&query=" + q : "");
    var mapBtn = (mapEnabled && mapHref) ? '<a class="lk" target="_blank" rel="noopener noreferrer" href="'+mapHref.replace(/"/g,"&quot;")+'">Directions</a>' : '';
    var mapEmbed = '';
    if (mapEnabled && e.showMapEmbed) {
      var embSrc = '';
      if (safeMap && /https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(safeMap)) {
        embSrc = safeMap.indexOf('output=embed')>-1 ? safeMap : (safeMap + (safeMap.indexOf('?')>-1 ? '&' : '?') + 'output=embed');
      } else if (!safeMap && q) {
        embSrc = "https://www.google.com/maps?q=" + q + "&output=embed";
      }
      if (embSrc && /^https:\/\/(www\.)?google\.[a-z.]+\//i.test(embSrc)) mapEmbed = '<div class="map-embed" style="margin:10px 0 0;border-radius:10px;overflow:hidden"><iframe title="Event location map" src="'+embSrc.replace(/"/g,'&quot;')+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:210px;border:0;display:block"></iframe></div>';
    }
    window.__ia_lastMapEmbed = mapEmbed;
    return mapBtn;
  })() +
      (cal ? '<a class="lk" target="_blank" rel="noopener" href="' + cal + '">Add to calendar</a>' : '') + '</div>' + ((window.__ia_lastMapEmbed)||""), '', looks[String(e.kind).toLowerCase()] || 'cream'));
  });

  var R = C.rsvp || {};
  var target0 = mainEvent && at(mainEvent);
  P.push(page(
    (target0 ? '<p class="k">Counting the days</p><div class="cd" id="cd"></div>' + sprig : '') +
    (R.enabled && events.length ?
      '<form class="rs" id="rs"><p class="h" style="text-align:center;font-size:26px">Will you join us?</p>' +
      '<input id="rs-name" required placeholder="Your name" autocomplete="name">' +
      events.map(function (e, i) { return '<label for="rs-e' + i + '">' + esc(e.kind) + ' <input id="rs-e' + i + '" type="number" min="0" max="20" value="0" inputmode="numeric" aria-label="Guests for ' + esc(e.kind) + '"></label>'; }).join('') +
      '<button type="submit">Send reply</button></form><div class="rs-ok" id="rs-ok" role="status"></div>' : ''), '', 'pink'));
  P.push(page(
    doves + '<p class="k">Dua</p><p class="it">' + esc(C.dua) + '</p>' + sprig +
    '<p class="nm" style="font-size:46px">' + esc(first) + ' &amp; ' + esc(second) + '</p>' +
    (C.contact && (C.contact.name || C.contact.phone) ? '<p class="sm">For any questions: ' + esc(C.contact.name) + '<br>' + esc(C.contact.phone) + '</p>' : ''), '', 'pink'));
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
      form.hidden = true; ok.textContent = 'Your reply was not sent: the WhatsApp number is not set yet.';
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
  if (!A.song) $('songBtn').style.visibility = 'hidden';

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
  var started = false;
  function open(fast) {
    if (started) return; started = true;
    if (inv.classList.contains('opening')) return;
    var video = document.getElementById('openingTrailer');
    var useTrailer = video && !fast && !reduced && typeof video.play === 'function' && !!(video.currentSrc || video.getAttribute('src'));
    var reveal = function () {
      if (fast) inv.classList.add('skipping');
      inv.classList.add('opening');
      if (songOn && !missing.song) song.play().catch(function () {});
      setTimeout(function () { cover.hidden = true; inv.classList.add('opened'); inv.classList.remove('skipping'); deck.focus && deck.setAttribute('tabindex', '-1'); }, fast || reduced ? 60 : 1100);
    };
    if (useTrailer) {
      inv.classList.add('trailer');
      var finished = false;
      var finish = function () {
        if (finished) return; finished = true;
        video.removeEventListener('error', finish);
        video.removeEventListener('ended', finish);
        try { video.removeEventListener('timeupdate', onTime); } catch(e) {}
        try { video.pause(); } catch (e) {}
        inv.classList.add('video-done');
        var invData = window.INVITATION || {};
        var cp = invData.couple || {};
        var bride = cp.brideFull || cp.bride || '';
        var groom = cp.groomFull || cp.groom || '';
        var first = cp.brideFirst ? bride : groom;
        var sec = cp.brideFirst ? groom : bride;
        var nf = document.getElementById('nameFirst'), ns = document.getElementById('nameSecond'), nk = document.getElementById('namesK');
        if (nf) nf.textContent = first;
        if (ns) ns.textContent = sec;
        if (nk) nk.textContent = (invData.occasion || 'Wedding') + ' invitation';
        var hasNames = (first || sec) && document.getElementById('namesReveal');
        setTimeout(function () {
          if (hasNames) inv.classList.add('names-show', 's1');
          // Frozen final frame + names visible, then transition directly into invitation content.
          setTimeout(function () {
            inv.classList.remove('trailer');
            inv.classList.add('opened');
            var gateEl = document.getElementById('gate'); if (gateEl) gateEl.hidden = true;
            var coverEl = document.getElementById('cover'); if (coverEl && !coverEl.classList.contains('keep')) { coverEl.style.opacity = '0'; coverEl.style.pointerEvents = 'none'; }
          }, hasNames ? 2600 : 400);
        }, 350);
      };
      var onTime = function () { if (video.duration && video.currentTime >= video.duration - 0.25) finish(); };
      video.addEventListener('timeupdate', onTime);
      video.addEventListener('error', finish);
      video.addEventListener('ended', finish);
      setTimeout(finish, 30000);
      setTimeout(function stalledStart(){ if(!finished && video.paused && video.currentTime === 0) finish(); }, 4000);
      var played = video.play();
      if (played && played.catch) played.catch(function () { inv.classList.remove('trailer'); inv.classList.remove('video-done'); reveal(); });
    } else {
      reveal();
    }
  }
  cover.addEventListener('click', function (ev) { open(ev.target.id === 'skip'); });
  cover.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(false); } });

  /* Admin preview: index.html#open se card seedha khula dikhe */

  if (location.hash === '#open') open(true);
})();

