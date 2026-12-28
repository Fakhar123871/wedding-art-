(function () {
  "use strict";
  var C = window.INVITATION || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function txt(sel, val) { $$(sel).forEach(function (el) { el.textContent = val == null ? "" : String(val); }); }
  function html(sel, val) { $$(sel).forEach(function (el) { el.innerHTML = val == null ? "" : String(val); }); }
  function attr(sel, name, val) { $$(sel).forEach(function (el) { if (val == null || val === "") el.removeAttribute(name); else el.setAttribute(name, val); }); }

  var couple = C.couple || {};
  var groom = couple.groom || "Arham";
  var bride = couple.bride || "Zoya";
  var groomLast = couple.groomLast || "";
  var brideLast = couple.brideLast || "";
  var groomFull = couple.groomFull || (groom + (groomLast ? " " + groomLast : ""));
  var brideFull = couple.brideFull || (bride + (brideLast ? " " + brideLast : ""));

  // Names (hero + closing + any data-n spans)
  $$("[data-n='groom']").forEach(function (el) { el.textContent = groom; });
  $$("[data-n='bride']").forEach(function (el) { el.textContent = bride; });
  $$("[data-n='groomLast']").forEach(function (el) { el.textContent = groomLast; });
  $$("[data-n='brideLast']").forEach(function (el) { el.textContent = brideLast; });
  var seal = $("#seal");
  if (seal) seal.textContent = (groom[0] || "") + (bride[0] || "");
  document.title = groom + " & " + bride;

  // Hosts / message
  var hosts = C.hosts || {};
  txt('[data-ia-field="hosts.line"]', hosts.line || "");
  txt('[data-ia-field="message"]', C.message || "");

  // Verse
  var verse = C.verse || {};
  txt('[data-ia-field="verse.arabic"]', verse.arabic || "");
  txt('[data-ia-field="verse.translation"]', verse.translation || "");
  txt('[data-ia-field="verse.source"]', verse.source || "");

  // Dua
  txt('[data-ia-field="dua"]', C.dua || "");

  // Events
  var events = Array.isArray(C.events) ? C.events : [];
  function pad(n){ return (n<10?"0":"") + n; }
  function parseDate(d){ if(!d) return null; var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(String(d)); if(!m) return null; return new Date(+m[1], +m[2]-1, +m[3]); }
  var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var MON3 = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function fmtDateLong(d){ var dt=parseDate(d); if(!dt) return String(d||""); return dt.getDate()+" "+MONTHS[dt.getMonth()]+" "+dt.getFullYear(); }
  function fmtDay(d){ var dt=parseDate(d); return dt ? DAYS[dt.getDay()].toUpperCase() : ""; }
  function fmtTime(t){
    if(!t) return "";
    var m=/^([0-9]{1,2}):([0-9]{2})$/.exec(String(t)); if(!m) return String(t);
    var h=+m[1], min=m[2], am=h>=12?"PM":"AM"; h=h%12; if(h===0) h=12; return h+":"+min+" "+am;
  }
  function fmtScheduleTime(t){
    var s = fmtTime(t);
    return s.replace(" AM"," am").replace(" PM"," pm");
  }

  events.forEach(function (ev, i) {
    txt('[data-ia-field="events['+i+'].kind"]', ev.kind || "");
    var v = $('[data-ev-venue="'+i+'"]');
    if (v) {
      // keep family name styling for mehndi venue if it uses groomLast
      if (i === 0 && groomLast && /family lawn/i.test(String(ev.venue||""))) {
        v.innerHTML = 'THE <span data-n="groomLast" style="text-transform:uppercase">'+esc(groomLast)+'</span> FAMILY LAWN';
      } else {
        v.textContent = ev.venue || "";
      }
    }
    var a = $('[data-ev-addr="'+i+'"]');
    if (a) a.textContent = ev.address || "";
    var day = $('[data-ev-day="'+i+'"]');
    if (day) day.textContent = fmtDay(ev.date);
    var date = $('[data-ev-date="'+i+'"]');
    if (date) date.textContent = fmtDateLong(ev.date);
    var tb = $('[data-ev-time="'+i+'"]');
    if (tb) tb.textContent = fmtTime(ev.time || (ev.schedule && ev.schedule[0] && ev.schedule[0].time) || "");
    var sb = $('[data-ev-schedule="'+i+'"]');
    if (sb) {
      var sched = Array.isArray(ev.schedule) ? ev.schedule : [];
      // first item is often the start time shown as bold line; remaining as schedule lines
      var rest = sched.slice(1);
      if (rest.length) {
        sb.innerHTML = rest.map(function(it){ return esc(it.label || "") + " " + esc(fmtScheduleTime(it.time||"")); }).join("<br>");
      } else {
        sb.innerHTML = "";
      }
    }
    // map link
    var map = $('[data-map-idx="'+i+'"]');
    if (map) {
      var q = ((ev.venue||"") + " " + (ev.address||"")).trim();
      var rawMap = (typeof ev.map === "string") ? ev.map.trim() : "";
      var safeMap = /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(rawMap) || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(rawMap) ? rawMap : "";
      var mapEnabled = ev.mapEnabled !== false;
      var mapUrl = safeMap || (q ? "https://maps.google.com/?q=" + encodeURIComponent(q) : "");
      map.setAttribute("data-q", q);
      if (mapEnabled && mapUrl) {
        map.href = mapUrl;
        map.target = "_blank"; map.rel = "noopener noreferrer";
        map.style.display = "";
      } else {
        map.removeAttribute("href");
        map.style.display = "none";
      }
      // optional embed
      var existingEmbed = map.parentNode ? map.parentNode.querySelector('[data-ia-map-embed="'+i+'"]') : null;
      if (existingEmbed) existingEmbed.remove();
      if (mapEnabled && ev.showMapEmbed && map.parentNode) {
        var embSrc = "";
        if (safeMap && /https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(safeMap)) {
          embSrc = safeMap.indexOf('output=embed')>-1 ? safeMap : (safeMap + (safeMap.indexOf('?')>-1 ? '&' : '?') + 'output=embed');
        } else if (!safeMap && q) {
          embSrc = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";
        }
        if (embSrc && /^https:\/\/(www\.)?google\.[a-z.]+\//i.test(embSrc)) {
          var wrap = document.createElement('div');
          wrap.setAttribute('data-ia-map-embed', String(i));
          wrap.style.cssText = 'margin:10px 0 0;border-radius:10px;overflow:hidden;';
          var iframe = document.createElement('iframe');
          iframe.title = 'Event location map';
          iframe.src = embSrc;
          iframe.loading = 'lazy';
          iframe.setAttribute('referrerpolicy','no-referrer-when-downgrade');
          iframe.style.cssText = 'width:100%;height:210px;border:0;display:block;';
          wrap.appendChild(iframe);
          map.parentNode.insertBefore(wrap, map.nextSibling);
        }
      }
    }
    // countdown / small date
    var small = document.querySelector('[data-d][data-ev-small="'+i+'"]');
  });

  // also wire any data-d elements by matching dates in order
  var dEls = $$('[data-d]');
  var datedEvents = events.filter(function(e){ return e && e.date; });
  // existing markup uses data-d on mehndi(0) and walima(2)
  dEls.forEach(function(el, idx){
    // try to map by known positions: first is mehndi, second walima in original
    var ev = idx === 0 ? events[0] : idx === 1 ? events[2] : datedEvents[idx];
    if (ev && ev.date) el.setAttribute('data-d', ev.date);
  });

  // Baraat reveal
  var baraat = events[1] || {};
  var revDate = $('[data-ev-revealdate="1"]');
  if (revDate) {
    var dt = parseDate(baraat.date);
    if (dt) revDate.innerHTML = DAYS[dt.getDay()] + "<br>" + dt.getDate() + " " + MONTHS[dt.getMonth()] + "<br>" + dt.getFullYear();
  }
  var heart = $("#heart");
  if (heart) heart.style.display = baraat.reveal === false ? "none" : "";
  var revTap = $("#rev");
  if (revTap) revTap.style.display = baraat.reveal === false ? "none" : "";

  // Calendar
  var cal = $("#cal");
  var calTitle = $("[data-cal-title]");
  var calSummary = $("[data-cal-summary]");
  var calBase = parseDate(C.mainDate) || parseDate((events[1]||{}).date) || parseDate((events[0]||{}).date) || new Date(2027,1,1);
  var calMonth = calBase.getMonth();
  var calYear = calBase.getFullYear();
  if (calTitle) calTitle.textContent = MONTHS[calMonth].toUpperCase() + " " + calYear;
  var eventDays = events.map(function(e){ var d=parseDate(e.date); return d ? {d:d, kind:e.kind||""} : null; }).filter(Boolean);
  var eventDaySet = {};
  eventDays.forEach(function(x){ if(x.d.getMonth()===calMonth && x.d.getFullYear()===calYear) eventDaySet[x.d.getDate()]=true; });
  var first = new Date(calYear, calMonth, 1).getDay();
  var daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  if (cal) {
    var cells = ['S','M','T','W','T','F','S'].map(function(d){ return '<span class="h">'+d+'</span>'; }).join('');
    for(var i=0;i<first;i++) cells += '<span></span>';
    for(var dayn=1; dayn<=daysInMonth; dayn++){
      if(eventDaySet[dayn]) cells += '<b style="color:var(--blue)">✦'+dayn+'</b>';
      else cells += '<span>'+dayn+'</span>';
    }
    cal.innerHTML = cells;
  }
  if (calSummary) {
    calSummary.innerHTML = eventDays.filter(function(x){ return x.d.getMonth()===calMonth && x.d.getFullYear()===calYear; }).map(function(x){
      var dn = DAYS[x.d.getDay()].slice(0,3);
      return esc(x.kind) + ', ' + dn + ' ' + x.d.getDate() + ' ' + MON3[x.d.getMonth()];
    }).join('<br>');
  }

  // Contacts
  var contacts = Array.isArray(C.contacts) ? C.contacts : [];
  var c0 = contacts[0] || {};
  txt('[data-ia-field="contacts[0].name"]', c0.name || "");
  txt('[data-ia-field="contacts[0].phone"]', c0.phone || "");
  var call = $('[data-contact-call]');
  if (call) {
    var tel = (c0.phone || "").replace(/[^0-9+]/g,'');
    if (tel && tel.indexOf('+') !== 0) { tel = tel.replace(/^0/, '92'); tel = '+' + tel; }
    call.href = tel ? ('tel:' + tel) : '#';
  }
  var wa = $('[data-contact-wa]');
  if (wa) {
    var wn = (c0.whatsapp || c0.phone || "").replace(/[^0-9]/g,'');
    if (wn && wn.charAt(0) === '0') wn = '92' + wn.slice(1);
    wa.href = wn ? ('https://wa.me/' + wn) : '#';
  }

  // Navigation / interactions (preserve original)
  var S = $$('section'), P = $('#pages');
  var io = new IntersectionObserver(function(e){ e.forEach(function(x){ if(x.isIntersecting) x.target.classList.add('on'); }); }, {root:P,threshold:0.5});
  var door = $('#door');
  if (door) door.onclick = function(){
    door.classList.add('open');
    S.forEach(function(s){ io.observe(s); });
    for(var i=0;i<28;i++){ var p=document.createElement('b'); p.className='petal'; p.style.left=Math.random()*95+'%'; p.style.animationDelay=(0.6+Math.random()*2)+'s'; $('#app').appendChild(p); (function(pp){ setTimeout(function(){ pp.remove(); },7000); })(p); }
    setTimeout(function(){ door.hidden=true; },3000);
  };
  var next = $('#next');
  if (next) next.onclick = function(){ if(P) P.scrollBy({top:P.clientHeight,behavior:'smooth'}); };
  if (P) P.onscroll = function(){ if(next) next.hidden = P.scrollTop > P.scrollHeight - P.clientHeight*1.5; };

  // Map links: render() already set href/visibility; just enforce safe target attrs.
  $$('[data-map-idx]').forEach(function(a){
    if (a.getAttribute('href')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });

  // Countdown
  $$('[data-d]').forEach(function(e){
    var d = e.getAttribute('data-d');
    if(!d) return;
    var n = Math.ceil((new Date(d+'T00:00')-Date.now())/86400000);
    e.textContent = n>0 ? ('In '+n+' days') : '';
  });

  // Scratch heart
  var c = $('canvas'), x = c && c.getContext ? c.getContext('2d') : null;
  if (c && x && typeof Path2D !== 'undefined') {
    var h = new Path2D('M150 265C-60 140 20-30 150 55C280-30 360 140 150 265Z');
    x.fillStyle = '#9db4df'; x.fill(h); x.save(); x.clip(h);
    for(var i=0;i<500;i++){ x.fillStyle = i%2 ? '#fff9' : '#6f8cc999'; x.fillRect(Math.random()*300,Math.random()*270,3,3); }
    x.restore();
    x.fillStyle = '#34496f'; x.font = '22px serif'; x.textAlign = 'center'; x.fillText('SCRATCH TO REVEAL',150,120);
    c.style.background = 'none';
    var back = c.previousElementSibling;
    if (back) back.style.visibility = 'hidden';
    var n = 0;
    var done = function(){ if(back) back.style.visibility=''; c.hidden=true; };
    c.onpointerdown = c.onpointermove = function(e){ if(!e.buttons) return; if(back) back.style.visibility=''; var r=c.getBoundingClientRect(); x.globalCompositeOperation='destination-out'; x.beginPath(); x.arc((e.clientX-r.left)*300/r.width,(e.clientY-r.top)*270/r.height,28,0,7); x.fill(); if(++n>45) done(); };
    var rev = $('#rev'); if (rev) { rev.onclick = done; rev.onkeydown = done; }
    if (baraat.reveal === false) done();
  }

  // Wishes
  var f = $('#f');
  if (f) f.onsubmit = function(e){ e.preventDefault(); e.target.reset(); var ok=$('#ok'); if(ok) ok.textContent='Thank you for your wish. (Demo: not saved)'; };
  var wishes = C.wishes || {};
  var wishSection = $('#f') ? $('#f').closest('section') : null;
  if (wishSection) wishSection.style.display = wishes.enabled === false ? 'none' : '';

  // Click-to-edit: post field path to parent editor
  window.__iaEditBound = true;
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var el = t && t.closest ? t.closest('[data-ia-field]') : null;
    if (!el) return;
    var path = el.getAttribute('data-ia-field');
    if (!path) return;
    try {
      window.parent.postMessage({ type: 'ia:edit', path: path }, '*');
      ev.preventDefault();
      ev.stopPropagation();
    } catch (e) {}
  }, true);
})();
