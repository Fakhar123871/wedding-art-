(function () {
  "use strict";
  var C = window.INVITATION || {};
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var couple = C.couple || {};
  var groomFirst = couple.groom || "";
  var brideFirst = couple.bride || "";
  var groomLast = couple.groomLast || "";
  var brideLast = couple.brideLast || "";
  var groomFull = couple.groomFull || ((groomFirst + " " + groomLast).trim());
  var brideFull = couple.brideFull || ((brideFirst + " " + brideLast).trim());
  var hosts = C.hosts || {};
  var families = C.families || {};
  var brideFamily = families.bride || {};
  var events = Array.isArray(C.events) ? C.events : [];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" })[m]; }); }
  function txt(sel, value) { var el = $(sel); if (el) el.textContent = value || ""; }
  function html(sel, value) { var el = $(sel); if (el) el.innerHTML = value || ""; }
  function fmtDateLong(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    var days = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"];
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return days[d.getDay()] + "\n" + d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }
  function fmtDay(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    return ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"][d.getDay()];
  }
  function fmtDateNum(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }
  function fmtTime(t) {
    if (!t) return "";
    var m = String(t).match(/^(\d{1,2}):(\d{2})/);
    if (!m) return t;
    var h = parseInt(m[1], 10), min = m[2], ampm = h >= 12 ? "PM" : "AM";
    h = h % 12; if (h === 0) h = 12;
    return h + ":" + min + " " + ampm;
  }
  function fmtTimeLower(t) {
    var s = fmtTime(t);
    return s.replace(" AM"," am").replace(" PM"," pm");
  }
  function mapHref(ev) {
    var raw = (typeof ev.map === "string") ? ev.map.trim() : "";
    var safe = /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(raw) || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(raw) ? raw : "";
    if (safe) return safe;
    var q = ((ev.venue || "") + " " + (ev.address || "")).trim();
    return q ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q) : "";
  }

  document.title = (groomFirst || "Groom") + " & " + (brideFirst || "Bride");
  // support both schema-driven hooks and original template hooks
  $$('[data-n="groom"], [data-ia-field="couple.groom"]').forEach(function(el){ el.textContent = groomFirst; });
  $$('[data-n="groomLast"], [data-ia-field="couple.groomLast"]').forEach(function(el){ el.textContent = groomLast; });
  $$('[data-n="bride"], [data-ia-field="couple.bride"]').forEach(function(el){ el.textContent = brideFirst; });
  $$('[data-n="brideLast"], [data-ia-field="couple.brideLast"]').forEach(function(el){ el.textContent = brideLast; });
  $$('[data-n="brideFather"]').forEach(function(el){
    var src = (hosts.line || brideFamily.parents || "").trim();
    el.textContent = src.replace(/^MR\.?\s*&\s*MRS\.?\s*/i, "").trim() || el.textContent;
  });
  var hostEl = $('[data-ia-field="hosts.line"]'); if (hostEl) hostEl.textContent = hosts.line || hostEl.textContent;
  var msgEl = $('[data-ia-field="message"]'); if (msgEl) msgEl.textContent = C.message || msgEl.textContent;
  var vA=$('[data-ia-field="verse.arabic"]'); if(vA) vA.textContent=(C.verse&&C.verse.arabic)||vA.textContent;
  var vT=$('[data-ia-field="verse.translation"]'); if(vT) vT.textContent=(C.verse&&C.verse.translation)||vT.textContent;
  var vS=$('[data-ia-field="verse.source"]'); if(vS) vS.textContent=(C.verse&&C.verse.source)||vS.textContent;
  var duaEl=$('[data-ia-field="dua"]'); if(duaEl) duaEl.textContent=C.dua||duaEl.textContent;

  var seal = $('#seal');
  if (seal) seal.textContent = ((groomFirst[0] || "") + (brideFirst[0] || "")).toUpperCase();

  // Events
  var kinds = ["Mehndi","Baraat","Walima"];
  kinds.forEach(function(kind, i){
    var ev = events[i] || events.find(function(e){ return (e.kind||"").toLowerCase() === kind.toLowerCase(); }) || {};
    txt('[data-ev-kind="'+i+'"]', ev.kind || kind);
    txt('[data-ev-date="'+i+'"]', fmtDateNum(ev.date));
    txt('[data-ev-day="'+i+'"]', fmtDay(ev.date));
    txt('[data-ev-time="'+i+'"]', fmtTime(ev.time || (ev.schedule&&ev.schedule[0]&&ev.schedule[0].time) || ""));
    txt('[data-ev-venue="'+i+'"]', ev.venue || "");
    txt('[data-ev-address="'+i+'"]', ev.address || "");
    // schedule lines
    var schedEl = $('[data-ev-sched="'+i+'"]');
    if (schedEl) {
      var sched = Array.isArray(ev.schedule) ? ev.schedule : [];
      var rest = sched.slice(1);
      schedEl.innerHTML = rest.map(function(it){ return esc(it.label||"") + " " + esc(fmtTimeLower(it.time||"")); }).join("<br>");
    }
    // map (supports data-map-idx and original data-q)
    var map = $('[data-map-idx="'+i+'"]') || $$('[data-q]')[i] || null;
    if (map) {
      var enabled = ev.mapEnabled !== false;
      var href = mapHref(ev);
      if (enabled && href) { map.href = href; map.target = "_blank"; map.rel = "noopener noreferrer"; map.style.display = ""; }
      else { map.removeAttribute("href"); map.style.display = "none"; }
      var existingEmbed = map.parentNode ? map.parentNode.querySelector('[data-ia-map-embed="'+i+'"]') : null;
      if (existingEmbed) existingEmbed.remove();
      if (enabled && ev.showMapEmbed && map.parentNode) {
        var rawMap = (typeof ev.map === "string") ? ev.map.trim() : "";
        var safeMap = /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(rawMap) || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\?/i.test(rawMap) ? rawMap : "";
        var q2 = ((ev.venue||"")+" "+(ev.address||"")).trim();
        var embSrc = "";
        if (safeMap && /https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(safeMap)) embSrc = safeMap.indexOf('output=embed')>-1 ? safeMap : (safeMap + (safeMap.indexOf('?')>-1?'&':'?') + 'output=embed');
        else if (!safeMap && q2) embSrc = "https://www.google.com/maps?q=" + encodeURIComponent(q2) + "&output=embed";
        if (embSrc) {
          var wrap = document.createElement('div'); wrap.setAttribute('data-ia-map-embed', String(i)); wrap.style.cssText='margin:10px 0 0;border-radius:10px;overflow:hidden;';
          var iframe = document.createElement('iframe'); iframe.title='Event location map'; iframe.src=embSrc; iframe.loading='lazy'; iframe.setAttribute('referrerpolicy','no-referrer-when-downgrade'); iframe.style.cssText='width:100%;height:210px;border:0;display:block;';
          wrap.appendChild(iframe); map.parentNode.insertBefore(wrap, map.nextSibling);
        }
      }
    }
    var countEl = $('[data-ev-countdown="'+i+'"]') || $$('[data-d]')[i] || null;
    if (countEl) {
      if (ev.date) {
        var n = Math.ceil((new Date(ev.date+'T00:00:00')-Date.now())/86400000);
        countEl.textContent = n>0 ? ('In '+n+' days') : '';
      } else countEl.textContent = '';
    }
  });

  // Fallback: hydrate original static markup (no data hooks) by section order.
  try {
    var secs = $('#pages > section');
    var evSecs = [secs[3], secs[4], secs[5]]; // mehndi, baraat, walima
    evSecs.forEach(function(sec, i){
      if (!sec) return;
      var ev = events[i] || {};
      var h2 = sec.querySelector('h2'); if (h2 && ev.kind) h2.textContent = ev.kind;
      var bTags = Array.prototype.slice.call(sec.querySelectorAll('b'));
      // bTags: [day/date?, venue, time] varies; use simple heuristics
      // update venue (bold that isn't day/time label)
      // date/day text nodes
      var dayEl = sec.querySelector('[data-ev-day="'+i+'"]');
      var dateEl = sec.querySelector('[data-ev-date="'+i+'"]');
      if (!dayEl && bTags[0] && ev.date) bTags[0].textContent = fmtDay(ev.date).toUpperCase();
      if (!dateEl && bTags[0] && ev.date) {
        // replace the text after <br> in that <p>
        var p = bTags[0].parentNode;
        if (p) { var span = p.querySelector('span'); if(span) span.textContent = fmtDateNum(ev.date); else { /* keep <br> structure */ p.innerHTML = '<b>' + esc(fmtDay(ev.date)) + '</b><br>' + esc(fmtDateNum(ev.date)); } }
      }
      var venueEl = sec.querySelector('[data-ev-venue="'+i+'"]');
      if (!venueEl && bTags[1] && ev.venue) bTags[1].textContent = ev.venue;
      var addrEl = sec.querySelector('[data-ev-address="'+i+'"]');
      if (!addrEl && bTags[1] && ev.address) { var ap = bTags[1].parentNode; if (ap) { var parts = ap.innerHTML.split('<br>'); if (parts.length>1) { parts[parts.length-1] = esc(ev.address); ap.innerHTML = parts.join('<br>'); } } }
      var timeEl = sec.querySelector('[data-ev-time="'+i+'"]');
      if (!timeEl && bTags[2] && (ev.time || (ev.schedule&&ev.schedule[0]))) bTags[2].textContent = fmtTime(ev.time || (ev.schedule&&ev.schedule[0]&&ev.schedule[0].time) || '');
      var schedEl = sec.querySelector('[data-ev-sched="'+i+'"]');
      if (!schedEl && bTags[2]) {
        var sched = Array.isArray(ev.schedule) ? ev.schedule : [];
        var rest = sched.slice(1);
        if (rest.length) { var sp = bTags[2].parentNode; if (sp) { sp.innerHTML = '<b>' + esc(fmtTime(ev.time || (sched[0]&&sched[0].time)||'')) + '</b><br>' + rest.map(function(it){ return esc(it.label||'') + ' ' + esc(fmtTimeLower(it.time||'')); }).join('<br>'); } }
      }
      // baraat date block
      if (i===1 && ev.date) {
        var bd = sec.querySelector('[data-baraat-day]'); if (bd) bd.textContent = fmtDay(ev.date);
        var bdt = sec.querySelector('[data-baraat-date]'); if (bdt) bdt.innerHTML = esc(fmtDateNum(ev.date));
        var heartDiv = sec.querySelector('#heart > div'); if (heartDiv && !bd) { var dd=new Date(ev.date+'T00:00:00'); if(!isNaN(dd.getTime())){ var months=["January","February","March","April","May","June","July","August","September","October","November","December"]; var days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]; heartDiv.innerHTML = days[dd.getDay()]+'<br>'+dd.getDate()+' '+months[dd.getMonth()]+'<br>'+dd.getFullYear(); } }
      }
    });
  } catch(e) {}

  // Baraat reveal special
  var baraat = events[1] || events.find(function(e){ return (e.kind||"").toLowerCase()==='baraat'; }) || {};
  txt('[data-baraat-day]', fmtDay(baraat.date));
  txt('[data-baraat-date]', fmtDateNum(baraat.date));

  // contacts
  var contacts = Array.isArray(C.contacts) ? C.contacts : [];
  var c0 = contacts[0] || {}; var c1 = contacts[1] || {};
  txt('[data-contact0-name]', c0.name || ""); txt('[data-contact0-phone]', c0.phone || "");
  txt('[data-contact1-name]', c1.name || ""); txt('[data-contact1-phone]', c1.phone || "");
  function setTel(sel, phone) { var a=$(sel); if(!a) return; var tel=(phone||"").replace(/[^0-9+]/g,''); if(tel && tel.indexOf('+')!==0){ tel=tel.replace(/^0/,'92'); tel='+'+tel; } a.href = tel ? ('tel:'+tel) : '#'; }
  function setWa(sel, phone) { var a=$(sel); if(!a) return; var wn=(phone||"").replace(/[^0-9]/g,''); if(wn && wn.charAt(0)==='0') wn='92'+wn.slice(1); a.href = wn ? ('https://wa.me/'+wn) : '#'; }
  setTel('[data-contact0-call]', c0.phone); setWa('[data-contact0-wa]', c0.whatsapp || c0.phone);
  setTel('[data-contact1-call]', c1.phone); setWa('[data-contact1-wa]', c1.whatsapp || c1.phone);

  // calendar
  var cal = $('#cal');
  if (cal) {
    var main = C.mainDate || (events[0] && events[0].date) || '2027-02-25';
    var md = new Date(main+'T00:00:00');
    var y = md.getFullYear(), mo = md.getMonth();
    var first = new Date(y,mo,1).getDay();
    var daysIn = new Date(y,mo+1,0).getDate();
    var monthName = ["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"][mo];
    var monthEl = $('[data-cal-month]'); if(monthEl) monthEl.textContent = monthName + ' ' + y;
    var eventDays = events.map(function(e){ var d=new Date((e.date||'')+'T00:00:00'); return isNaN(d.getTime())?null:{day:d.getDate(),month:d.getMonth(),year:d.getFullYear(),kind:e.kind||''}; }).filter(Boolean);
    var cells = ['S','M','T','W','T','F','S'].map(function(d){ return '<span class="h">'+d+'</span>'; }).join('');
    for(var k=0;k<first;k++) cells += '<span></span>';
    for(var day=1; day<=daysIn; day++){
      var hit = eventDays.find(function(ed){ return ed.day===day && ed.month===mo && ed.year===y; });
      if(hit) cells += '<b style="color:var(--blue)">✦'+day+'</b>';
      else cells += '<span>'+day+'</span>';
    }
    cal.innerHTML = cells;
    var calNote = $('[data-cal-note]');
    if (calNote) calNote.innerHTML = eventDays.filter(function(ed){ return ed.month===mo && ed.year===y; }).map(function(ed){ var d=new Date(y,mo,ed.day); var dn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]; return esc(ed.kind)+', '+dn+' '+ed.day+' '+monthName.charAt(0)+monthName.slice(1).toLowerCase().slice(0,2); }).join('<br>');
  }

  // interactions (preserve original)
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

  // Scratch heart
  var c=$('canvas'), x=c && c.getContext ? c.getContext('2d') : null, heart = $('#heart');
  if (c && x && heart) {
    var hpath=new Path2D('M150 265C-60 140 20-30 150 55C280-30 360 140 150 265Z');
    x.fillStyle='#c9a24a';x.fill(hpath);x.save();x.clip(hpath);for(var i=0;i<500;i++){x.fillStyle=i%2?'#fff9':'#8a671c99';x.fillRect(Math.random()*300,Math.random()*270,3,3)}x.restore();
    x.fillStyle='#4a3608';x.font='22px serif';x.textAlign='center';x.fillText('SCRATCH TO REVEAL',150,120);
    c.style.background='none';var back=c.previousElementSibling; if(back) back.style.visibility='hidden';
    var n=0; var done=function(){ var rev=$('#rev'); if(rev) rev.hidden=true; if(back) back.style.visibility=''; c.hidden=true; };
    c.onpointerdown=c.onpointermove=function(e){ if(!e.buttons) return; if(back) back.style.visibility=''; var r=c.getBoundingClientRect(); x.globalCompositeOperation='destination-out'; x.beginPath(); x.arc((e.clientX-r.left)*300/r.width,(e.clientY-r.top)*270/r.height,28,0,7); x.fill(); if(++n>45) done(); };
    var rev=$('#rev'); if(rev){ rev.onclick=done; rev.onkeydown=done; }
  }

  var form = $('#f');
  if (form) form.onsubmit = function(e){ e.preventDefault(); form.reset(); var ok=$('#ok'); if(ok) ok.textContent='Thank you for your wish. (Demo: not saved)'; };
})();
