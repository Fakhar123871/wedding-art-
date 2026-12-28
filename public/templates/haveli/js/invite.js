/* Haveli engine: data/invitation.js + js/art.js + js/audio.js = poora card */
(function () {
  'use strict';
  var C = window.INVITATION || {}, ART = window.INVITE_ART;
  var $ = function (id) { return document.getElementById(id); };
  var inv = $('inv'), deck = $('deck'), gate = $('gate');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var day = function (s) { var p = String(s || '').split('-').map(Number); return p[0] ? new Date(p[0], p[1] - 1, p[2]) : null; };
  var fdate = function (s) { var d = day(s); return d ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  var ftime = function (t) { if (!t) return ''; var p = t.split(':').map(Number), h = p[0] % 12 || 12; return h + ':' + String(p[1] || 0).padStart(2, '0') + (p[0] >= 12 ? ' pm' : ' am'); };
  var firstTime = function (e) { return (e.schedule && e.schedule[0] && e.schedule[0].time) || e.time || '00:00'; };
  var at = function (e) { var d = day(e.date); if (!d) return null; var p = firstTime(e).split(':').map(Number); d.setHours(p[0] || 0, p[1] || 0); return d; };
  var stamp = function (d) { var z = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + 'T' + z(d.getHours()) + z(d.getMinutes()) + '00'; };
  var initial = function (s) { return (String(s || '').trim()[0] || '').toUpperCase(); };
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var inDays = function (s) {
    var d = day(s); if (!d) return ''; var n = Math.round((d - today) / 864e5);
    return n > 1 ? 'In ' + n + ' days' : n === 1 ? 'Tomorrow' : n === 0 ? 'Today' : 'With thanks for joining us';
  };

  /* ---------- data ---------- */
  var cp = C.couple || {}, fam = C.families || {}, gf = fam.groom || {}, bf = fam.bride || {}, hosts = C.hosts || {};
  var first = cp.brideFirst ? cp.bride : cp.groom, second = cp.brideFirst ? cp.groom : cp.bride;
  var title = (first || '') + ' & ' + (second || '');
  var occ = C.occasion || 'Wedding';                 // 'Wedding', 'Engagement', 'Mehndi'...
  var q = new URLSearchParams(location.search);
  var guest = (q.get('guest') || '').trim().slice(0, 60);
  var only = (q.get('events') || '').toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var events = (C.events || []).filter(function (e) { return !only.length || only.indexOf(String(e.kind).toLowerCase()) > -1; })
    .slice().sort(function (a, b) { return (at(a) || 0) - (at(b) || 0); });
  var mainEvent = events.filter(function (e) { return e.date === C.mainDate; })[0] || events[0];
  document.title = title + ' - ' + occ + ' invitation';
  $('kick').textContent = occ + ' invitation';

  /* ---------- the cover and the scene behind it ---------- */
  $('defs').innerHTML = ART.defs;
  var ini = function (h) { return h.replace(/\{\{A\}\}/g, esc(initial(first))).replace(/\{\{B\}\}/g, esc(initial(second))); };  // initials
  $('world').innerHTML = ini(ART.world);
  gate.innerHTML = ini(ART.gate);

  /* ---------- pages ---------- */
  var sprig = '<svg class="spr" viewBox="0 0 120 36" aria-hidden="true"><use href="#s-sprig"/></svg>';
  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var P = [];
  var emblem = function (key) { return '<span class="emblem em-' + key + '"><img src="art/em-' + key + '.svg" alt="" loading="lazy"></span>'; };
  var page = function (inner, cls, art) { P.push('<section class="pg"><div class="card"><div class="arch">' + ART.arch + '</div><div class="ct ' + (cls || '') + '">' + (art ? emblem(art) : '') + inner + '</div></div>@NEXT@</section>'); };

  var firstPath = cp.brideFirst ? 'couple.bride' : 'couple.groom', secondPath = cp.brideFirst ? 'couple.groom' : 'couple.bride';

  if (C.message) page('<p class="k">With love</p>' + sprig + '<p class="it" data-ia-field="message">' + esc(C.message) + '</p>' + sprig, '', 'message');

  var daughter = (hosts.relation || 'daughter') !== 'son';
  var pA = daughter ? { full: cp.brideFull, rel: 'daughter', f: bf } : { full: cp.groomFull, rel: 'son', f: gf };
  var pB = daughter ? { full: cp.groomFull, rel: 'son', f: gf } : { full: cp.brideFull, rel: 'daughter', f: bf };
  page((C.bismillah ? '<p class="bis">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><p class="sm" style="font-size:15px">In the name of Allah, the Most Gracious, the Most Merciful</p>' : '') +
    '<p class="k" style="margin-top:6px" data-ia-field="hosts.line">' + esc(hosts.line || pA.f.parents) + '</p>' +
    '<p class="sm">request the pleasure of your company at the ' + esc(occ.toLowerCase()) + ' of their ' + pA.rel + '</p>' +
    '<p class="big" data-ia-field="' + (daughter ? 'couple.brideFull' : 'couple.groomFull') + '">' + esc(pA.full) + '</p><p class="and" style="font-size:28px">with</p>' +
    '<p class="big" data-ia-field="' + (daughter ? 'couple.groomFull' : 'couple.brideFull') + '">' + esc(pB.full) + '</p><p class="sm">' + pB.rel + ' of ' + esc(pB.f.parents) + (pB.f.city ? ', ' + esc(pB.f.city) : '') + '</p>', '', 'names');

  events.forEach(function (e, i) {
    var art = { mehndi: 'mehndi', baraat: 'baraat', walima: 'walima' }[String(e.kind).toLowerCase()] || 'event';
    var ev = 'events[' + i + ']';
    var t = at(e), place = [e.venue, e.address].filter(Boolean).join(', '), qq = encodeURIComponent(place);
    var cal = t ? 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.kind + ' of ' + title) +
      '&dates=' + stamp(t) + '/' + stamp(new Date(+t + 4 * 36e5)) + '&ctz=Asia/Karachi&location=' + qq : '';
    var dateHtml = '<p class="big">' + esc(fdate(e.date)) + '</p>';
    var sch = (e.schedule && e.schedule.length ? e.schedule : [{ time: e.time, label: 'Arrival' }]).filter(function (s) { return s.time || s.label; });
    var schAttr = (e.schedule && e.schedule.length) ? function (j, key) { return ' data-ia-field="' + ev + '.schedule[' + j + '].' + key + '"'; } : function () { return ''; };
    page('<h2 class="fn" data-ia-field="' + ev + '.kind">' + esc(e.kind) + '</h2>' +
      (e.reveal ? '<div class="rv" role="button" tabindex="0" aria-label="Scratch or tap to see the date">' + dateHtml +
        '<div class="rv-heart"><canvas class="rv-canvas" aria-hidden="true"></canvas><span class="rv-label" aria-hidden="true">SCRATCH<br>TO REVEAL</span></div></div>' +
        '<p class="rv-tap"><button type="button" class="rv-tap-btn">Or tap here to see the date</button></p>' : dateHtml) +
      '<ul class="sch">' + sch.map(function (s, j) { return '<li><b' + schAttr(j, 'time') + '>' + esc(ftime(s.time)) + '</b><span' + schAttr(j, 'label') + '>' + esc(s.label) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="big" style="font-size:21px" data-ia-field="' + ev + '.venue">' + esc(e.venue) + '</p><p class="sm" data-ia-field="' + ev + '.address">' + esc(e.address) + '</p>' +
      (e.dress ? '<p class="sm" data-ia-field="' + ev + '.dress"><i>Dress:</i> ' + esc(e.dress) + '</p>' : '') +
      '<div class="lks">' + (function(){
    var mapEnabled = e.mapEnabled !== false;
    var rawMap = (typeof e.map==="string") ? e.map.trim() : "";
    var safeMap = /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(rawMap) || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(rawMap) ? rawMap : "";
    var mapHref = safeMap || (place ? "https://www.google.com/maps/search/?api=1&query=" + qq : "");
    var mapBtn = (mapEnabled && mapHref) ? '<a class="lk" target="_blank" rel="noopener noreferrer" href="'+mapHref.replace(/"/g,"&quot;")+'">Get directions</a>' : '';
    var mapEmbed = '';
    if (mapEnabled && e.showMapEmbed) {
      var embSrc = '';
      if (safeMap && /https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(safeMap)) {
        embSrc = safeMap.indexOf('output=embed')>-1 ? safeMap : (safeMap + (safeMap.indexOf('?')>-1 ? '&' : '?') + 'output=embed');
      } else if (!safeMap && place) {
        embSrc = "https://www.google.com/maps?q=" + qq + "&output=embed";
      }
      if (embSrc && /^https:\/\/(www\.)?google\.[a-z.]+\//i.test(embSrc)) mapEmbed = '<div class="map-embed" style="margin:10px 0 0;border-radius:10px;overflow:hidden"><iframe title="Event location map" src="'+embSrc.replace(/"/g,'&quot;')+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:210px;border:0;display:block"></iframe></div>';
    }
    window.__ia_lastMapEmbed = mapEmbed;
    return mapBtn;
  })() +
      (cal ? '<a class="lk" target="_blank" rel="noopener" href="' + cal + '">Add to calendar</a>' : '') + '</div>' + ((window.__ia_lastMapEmbed)||"") +
      '<p class="when">' + esc(inDays(e.date)) + '</p>', '', art);
  });

  if (C.mainDate) {
    var md = day(C.mainDate), y = md.getFullYear(), m = md.getMonth(), lead = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
    var marks = {}; events.forEach(function (e) { var d = day(e.date); if (d && d.getMonth() === m && d.getFullYear() === y) marks[d.getDate()] = 1; });
    var cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (w) { return '<b>' + w + '</b>'; }).join('');
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var k = 1; k <= n; k++) cells += '<span class="' + (k === md.getDate() ? 'ev main' : marks[k] ? 'ev' : '') + '">' + k + '</span>';
    page('<p class="k">Save the date</p><p class="mon">' + esc(md.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</p><div class="cal">' + cells + '</div>' + sprig +
      '<div class="leg">' + events.map(function (e) { var d = day(e.date); return '<span><b>' + esc(e.kind) + '</b> · ' + esc(d ? d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '') + '</span>'; }).join('') + '</div>', '', 'calendar');
  }

  var R = C.rsvp || {};
  page('<p class="k">Counting the days</p><div class="cd" id="cd"></div>' + sprig +
    (R.enabled && events.length ? '<form class="fm" id="rsvp"><p class="h" style="text-align:center;font-size:26px">Will you join us?</p>' +
      '<input id="rs-name" required maxlength="60" placeholder="Your name" autocomplete="name" value="' + esc(guest) + '">' +
      events.map(function (e, j) { return '<label class="row" for="rs-' + j + '">' + esc(e.kind) + ' <input id="rs-' + j + '" type="number" min="0" max="30" value="0" inputmode="numeric"></label>'; }).join('') +
      '<button type="submit">Send reply</button></form><div class="ok" id="rs-ok" role="status"></div>' : ''), 'top', 'countdown');

  if ((C.contacts || []).length) {
    page('<p class="k">For assistance</p><p class="it">We would be happy to help. Call or WhatsApp:</p>' + sprig + '<div class="ctc">' +
      C.contacts.map(function (c, ci) {
        return '<div><p class="big" style="font-size:21px" data-ia-field="contacts[' + ci + '].name">' + esc(c.name) + '</p><p class="sm" data-ia-field="contacts[' + ci + '].phone">' + esc(c.phone) + '</p><div class="lks">' +
          (c.phone ? '<a class="lk" href="tel:' + esc(String(c.phone).replace(/\s/g, '')) + '">Call</a>' : '') +
          (c.whatsapp ? '<a class="lk fill" target="_blank" rel="noopener" href="https://wa.me/' + encodeURIComponent(c.whatsapp) + '">WhatsApp</a>' : '') + '</div></div>';
      }).join('') + '</div>', '', 'contacts');
  }

  var W = C.wishes || {};
  if (W.enabled) {
    page('<p class="k">Wishes and prayers</p>' + sprig + '<div class="wl" id="wl"></div>' +
      '<form class="fm" id="wish"><input id="w-name" required maxlength="60" placeholder="Your name" value="' + esc(guest) + '">' +
      '<textarea id="w-text" required maxlength="400" placeholder="Write your wish"></textarea>' +
      '<input class="hp" id="w-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">Send wish</button></form><div class="ok" id="w-ok" role="status"></div>', '', 'wishes');
  }

  page('<p class="k">Dua</p>' + sprig + '<p class="it" data-ia-field="dua">' + esc(C.dua) + '</p>' + sprig + '<p class="nm" style="font-size:30px">' + esc(first) + '</p><p class="and">and</p><p class="nm" style="font-size:30px">' + esc(second) + '</p>', '', 'dua');

  deck.innerHTML = P.map(function (h, i) { return h.replace('@NEXT@', i < P.length - 1 ? '<button class="next" type="button" data-next="' + (i + 1) + '" aria-label="Next page">' + arrow + '</button>' : ''); }).join('');

  deck.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-next]');
    if (b) { deck.scrollTo({ top: deck.clientHeight * +b.dataset.next, behavior: reduced ? 'auto' : 'smooth' }); return; }
    var tap = ev.target.closest && ev.target.closest('.rv-tap-btn');
    if (tap) {
      var box = tap.parentElement && tap.parentElement.previousElementSibling;
      if (box && box.classList.contains('rv')) {
        if (window.__haveliReveal) window.__haveliReveal(box); else box.classList.add('open');
      }
      return;
    }
    if (ev.target.closest && ev.target.closest('.rv-heart')) return; // scratch engine handles this
  });
  deck.addEventListener('keydown', function (ev) {
    var rv = ev.target.closest && ev.target.closest('.rv');
    if (rv && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      if (window.__haveliReveal) window.__haveliReveal(rv); else rv.classList.add('open');
    }
  });

  /* ---------- countdown ---------- */
  var target = mainEvent ? at(mainEvent) : null;
  function tick() {
    var cd = $('cd'); if (!cd) return;
    var ms = target ? Math.max(0, target - Date.now()) : 0;
    cd.innerHTML = [[Math.floor(ms / 864e5), 'days'], [Math.floor(ms / 36e5) % 24, 'hours'], [Math.floor(ms / 6e4) % 60, 'minutes'], [Math.floor(ms / 1e3) % 60, 'seconds']]
      .map(function (p) { return '<div><strong>' + p[0] + '</strong><span>' + p[1] + '</span></div>'; }).join('');
  }
  tick(); setInterval(tick, 1000);

  /* ---------- replies & wishes: server ya WhatsApp ---------- */
  function send(cfg, payload, text, form, okEl, thanks) {
    if (cfg.endpoint) {
      return fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { if (!r.ok) throw 0; form.hidden = true; okEl.textContent = thanks; return true; })
        .catch(function () { okEl.textContent = 'Could not send. Please try again.'; return false; });
    }
    form.hidden = true;
    if (cfg.whatsapp) okEl.innerHTML = esc(thanks) + '<div class="lks"><a class="lk fill" target="_blank" rel="noopener" href="https://wa.me/' + encodeURIComponent(cfg.whatsapp) + '?text=' + encodeURIComponent(text) + '">Send on WhatsApp</a></div>';
    else okEl.textContent = thanks;
    return Promise.resolve(true);
  }
  var rf = $('rsvp');
  if (rf) rf.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = $('rs-name').value.trim(), counts = events.map(function (e, j) { return { kind: e.kind, guests: Math.max(0, +$('rs-' + j).value || 0) }; });
    var yes = counts.filter(function (c) { return c.guests > 0; });
    var text = 'Assalam o Alaikum, this is ' + name + ', replying to the ' + occ.toLowerCase() + ' invitation of ' + title + '. ' +
      (yes.length ? yes.map(function (c) { return c.kind + ': ' + c.guests + (c.guests === 1 ? ' guest' : ' guests'); }).join(', ') : 'Sorry, we will not be able to attend.');
    send(R, { name: name, guest: guest, replies: counts }, text, rf, $('rs-ok'), 'Thank you, ' + name + '.');
  });

  var KEY = 'wishes:' + title;
  function drawWishes() {
    var wl = $('wl'); if (!wl) return; var list = [];
    try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    wl.innerHTML = list.slice(-3).reverse().map(function (w) { return '<div><b>' + esc(w.n) + '</b>: ' + esc(w.t) + '</div>'; }).join('');
  }
  drawWishes();
  var wf = $('wish');
  if (wf) wf.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if ($('w-hp').value) return;
    var n = $('w-name').value.trim(), t = $('w-text').value.trim();
    send(W, { name: n, wish: t, guest: guest }, 'Wish for ' + title + ' from ' + n + ': ' + t, wf, $('w-ok'), 'Thank you for your prayers, ' + n + '.').then(function (ok) {
      if (!ok) return; try { var l = JSON.parse(localStorage.getItem(KEY)) || []; l.push({ n: n, t: t }); localStorage.setItem(KEY, JSON.stringify(l.slice(-20))); } catch (e) {} drawWishes();
    });
  });

  /* ---------- audio ---------- */
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 3400); }
  var A = C.audio || {}, vb = $('voiceBtn'), sb = $('songBtn');
  $('voiceLbl').textContent = 'A message from ' + (A.voiceFrom || 'the family');
  if (!A.voice) vb.hidden = true;
  if (!A.song) sb.hidden = true;
  var audio = window.InviteAudio({ song: A.song, voice: A.voice, songStart: A.songStart, songVolume: A.songVolume, title: title }, {
    song: function (on) { sb.classList.toggle('on', on); sb.setAttribute('aria-pressed', String(on)); sb.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); },
    voice: function (st) {
      vb.classList.toggle('playing', st === 'playing'); vb.classList.toggle('loading', st === 'loading');
      vb.setAttribute('aria-label', (st === 'playing' ? 'Pause' : 'Play') + ' the message from ' + (A.voiceFrom || 'the family'));
    },
    progress: function (k, label) { $('prg').style.strokeDashoffset = String(100 - k * 100); $('voiceTm').textContent = label; }
  });

  window.inviteAudio = audio;                          // developer ke liye: console se control
  /* audio file na mile to test ke liye apni file chunne do */
  var pick = $('pick'), pickFor = null;
  function askFile(which) { pickFor = which; toast(which === 'song' ? 'Song file not found. Choose an audio file to try it.' : 'Voice message not found. Choose a recording to try it.'); pick.value = ''; pick.click(); }
  pick.addEventListener('change', function () { var f = pick.files && pick.files[0]; if (f && pickFor) audio.useFile(pickFor, URL.createObjectURL(f)); });
  vb.addEventListener('click', function () { if (audio.missing.voice) askFile('voice'); else audio.toggleVoice(); });
  sb.addEventListener('click', function () { if (audio.missing.song && !sb.classList.contains('on')) askFile('song'); else audio.toggleSong(); });

  /* ---------- opening: cover khulta hai, scene saamne aata hai, naam sone mein ---------- */
  var started = false;
  function petalsFall() {
    if (reduced) return;
    for (var i = 0; i < 18; i++) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('class', 'fall');
      s.innerHTML = '<use href="#s-petal"/>';
      s.style.left = (Math.random() * 100) + '%';
      s.style.width = s.style.height = (12 + Math.random() * 14) + 'px';
      s.style.setProperty('--dx', (Math.random() * 140 - 70) + 'px');
      s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      s.style.animationDuration = (3 + Math.random() * 2.5) + 's';
      s.style.animationDelay = (Math.random() * 1.6) + 's';
      inv.appendChild(s);
      setTimeout(function (el) { el.remove(); }.bind(null, s), 7000);
    }
  }
  function reveal(fast) {
    var go = function (cls, ms) { setTimeout(function () { inv.classList.add(cls); }, ms); };
    if (fast || reduced) {
      inv.classList.add('skipping', 's1', 's2', 'opened');
      setTimeout(function () { gate.hidden = true; inv.classList.remove('skipping'); }, 60);
    } else {
      inv.classList.add('s1'); go('s2', 1100); go('opened', 2300);
      setTimeout(petalsFall, 2200);
      setTimeout(function () { gate.hidden = true; }, 3200);
    }
  }
  function open(fast) {
    if (started) return; started = true;
    audio.playSong();                                  // tap ke andar hi: browser awaaz allow karta hai
    var video = $('openingTrailer');
    var useTrailer = video && !fast && !reduced && typeof video.play === 'function' && !!(video.currentSrc || video.getAttribute('src'));
    if (useTrailer) {
      // Trailer plays once, then stops. Names reveal, then invitation opens.
      inv.classList.add('trailer');
      var finished = false;
      var finish = function () {
        if (finished) return; finished = true;
        video.removeEventListener('error', finish);
        video.removeEventListener('ended', finish);
        try { video.removeEventListener('timeupdate', onTime); } catch (e) {}
        try { video.pause(); } catch (e) {}
        inv.classList.add('video-done', 'names-show', 's1');
        // Names show over frozen final frame, then transition to invitation content (no door animation).
        setTimeout(function () {
          inv.classList.remove('trailer');
          inv.classList.add('opened');
          if (typeof gate !== 'undefined' && gate) gate.hidden = true;
        }, 2600);
      };
      var onTime = function () { if (video.duration && video.currentTime >= video.duration - 0.25) finish(); };
      video.addEventListener('timeupdate', onTime);
      video.addEventListener('error', finish);
      video.addEventListener('ended', finish);
      setTimeout(finish, 30000);
      setTimeout(function stalledStart(){ if(!finished && video.paused && video.currentTime === 0) finish(); }, 4000);                        // safety net: never trap the guest
      var played = video.play();
      if (played && played.catch) played.catch(function () { inv.classList.remove('trailer'); inv.classList.remove('video-done'); reveal(fast); });
    } else {
      reveal(fast);
    }
    if (A.voiceAutoPlay && !audio.missing.voice) setTimeout(function () { audio.playVoice(); }, fast ? 1500 : 4500);
  }
  gate.addEventListener('click', function () { open(false); });
  gate.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(false); } });
  $('tap').addEventListener('click', function () { open(false); });
  $('skip').addEventListener('click', function () { open(true); });

  // Opening name reveal: the couple's own names, so editing them in the
  // editor updates the opening too.
  (function () {
    var nr = $('namesReveal'), cp = C.couple || {};
    if (!nr) return;
    var bride = cp.bride || cp.brideFull || '', groom = cp.groom || cp.groomFull || '';
    if (!bride && !groom) { nr.hidden = true; return; }
    $('nameFirst').textContent = cp.brideFirst ? bride : groom;
    $('nameSecond').textContent = cp.brideFirst ? groom : bride;
  })();

  // Click-to-edit: inside the editor's preview iframe, only elements the
  // engine marks with data-ia-field are reported to the editor. Decorative
  // text has no marker and stays inert.
  if (window.parent && window.parent !== window) {
    document.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-ia-field]') : null;
      if (!el) return;
      ev.preventDefault(); ev.stopPropagation();
      window.parent.postMessage({ type: 'ia:edit', path: el.getAttribute('data-ia-field') }, '*');
    }, true);
  }


  if (location.hash === '#open') open(true);           // admin preview
  var jump = /^#page(\d+)$/.exec(location.hash);       // editor preview: #page3 = teesra page
  if (jump) { open(true); setTimeout(function () { var p = deck.children[+jump[1] - 1]; if (p) deck.scrollTop = p.offsetTop; }, 120); }
})();
