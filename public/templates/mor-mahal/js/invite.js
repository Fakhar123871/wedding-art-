(function(){
  var C = window.INVITATION || {};
  var couple = C.couple || {};
  var groom = couple.groom || 'Zayan';
  var bride = couple.bride || 'Abira';
  var groomLast = couple.groomLast || (couple.groomFull||'').trim().split(/\s+/).slice(-1)[0] || '';
  var brideLast = couple.brideLast || (couple.brideFull||'').trim().split(/\s+/).slice(-1)[0] || '';
  var brideFather = (C.hosts && C.hosts.line) || '';
  var NAMES={groom:groom, groomLast:groomLast, bride:bride, brideLast:brideLast, brideFather:brideFather.toUpperCase()};
  document.querySelectorAll('[data-n]').forEach(function(e){ var v=NAMES[e.dataset.n]; if(v!=null && v!=='') e.textContent=v; });
  document.title = groom + ' & ' + bride;

  var $=function(s){return document.querySelector(s)},S=[].slice.call(document.querySelectorAll('section')),P=$('#pages');
  var io=new IntersectionObserver(function(e){e.forEach(function(x){ if(x.isIntersecting) x.target.classList.add('on'); });},{root:P,threshold:.5});
  var doorOpened=false;
  function openDoor(){
    if(doorOpened) return; doorOpened=true;
    $('#door').classList.add('open');S.forEach(function(s){io.observe(s);});
    for(var i=0;i<28;i++){(function(){var p=document.createElement('b');p.className='petal';p.style.left=Math.random()*95+'%';p.style.animationDelay=.6+Math.random()*2+'s';$('#app').append(p);setTimeout(function(){p.remove();},7000)})()}
    setTimeout(function(){$('#door').hidden=true;},3000);
    try{ if(window.__mmAudio && window.__mmAudio.playSong) window.__mmAudio.playSong(); }catch(e){}
    var A=C.audio||{};
    if(A.voiceAutoPlay && window.__mmAudio && window.__mmAudio.playVoice && A.voice) setTimeout(function(){ window.__mmAudio.playVoice(); }, 4200);
  }
  $('#door').onclick=openDoor;
  $('#next').onclick=function(){P.scrollBy({top:P.clientHeight,behavior:'smooth'});};
  P.onscroll=function(){$('#next').hidden=P.scrollTop>P.scrollHeight-P.clientHeight*1.5;};

  // Apply data-driven content to existing DOM where possible
  var events = Array.isArray(C.events)?C.events:[];
  function ev(kind){ return events.find(function(e){return (e.kind||'').toLowerCase()===kind;}) || null; }
  function fmtLong(d){ if(!d) return ''; var dt=new Date(d+'T00:00:00'); if(isNaN(dt)) return d; return dt.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); }
  function dayUp(d){ var dt=new Date(d+'T00:00:00'); return isNaN(dt)?'':dt.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(); }

  // Update host line + message
  var hostB = document.querySelector('section:nth-of-type(3) b');
  if(hostB && C.hosts && C.hosts.line) hostB.textContent = C.hosts.line.toUpperCase();
  var hostMsg = document.querySelector('section:nth-of-type(3) p em');
  if(hostMsg && C.message) hostMsg.textContent = C.message;

  // Events: update by finding sections containing h2 Mehndi/Baraat/Walima
  S.forEach(function(sec){
    var h2 = sec.querySelector('h2'); if(!h2) return;
    var label = (h2.textContent||'').trim().toLowerCase();
    var e = ev(label);
    if(!e) return;
    // date line: first <p> with <b>DAY</b><br>date
    var ps = sec.querySelectorAll('p');
    ps.forEach(function(p){
      var b = p.querySelector('b');
      if(b && /monday|tuesday|wednesday|thursday|friday|saturday|sunday/i.test(b.textContent||'')){
        b.textContent = dayUp(e.date);
        var br = b.nextSibling; // text node after br
        // replace text after <br>
        var htmlP = p.innerHTML;
        p.innerHTML = '<b>'+dayUp(e.date)+'</b><br>'+fmtLong(e.date);
      }
    });
    // venue/address: p that has b + br + address text (not schedule)
    ps.forEach(function(p){
      var b=p.querySelector('b'); if(!b) return;
      var txt=(b.textContent||'').trim();
      if(/monday|tuesday|wednesday|thursday|friday|saturday|sunday/i.test(txt)) return;
      if(/pm|am|d{1,2}:d{2}/i.test(p.textContent||'') && /arrival|dinner|nikkah|rukhsati|hina|rasm/i.test(p.textContent||'')) return;
      // likely venue block
      if(e.venue || e.address){
        b.textContent = (e.venue||txt).toUpperCase();
        var parts = p.innerHTML.split('<br>');
        if(parts.length>=2) { parts[1] = e.address || parts[1]; p.innerHTML = parts.join('<br>'); }
      }
    });
    // schedule block
    if(Array.isArray(e.schedule) && e.schedule.length){
      ps.forEach(function(p){
        if(/arrival|dinner|nikkah|rukhsati|hina|rasm/i.test(p.textContent||'')){
          var time = e.time ? e.time : (e.schedule[0] && e.schedule[0].time ? '' : '');
          var html = '';
          // keep first line as time if exists
          var firstB = p.querySelector('b');
          var mainTime = firstB ? firstB.textContent : '';
          html += '<b>' + mainTime + '</b><br>' + e.schedule.map(function(s){ return (s.label||'') + (s.time? ' ' + s.time : ''); }).join('<br>');
          p.innerHTML = html;
        }
      });
    }
    // map link
    var a = sec.querySelector('a.b[data-q]');
    if(a){ var q = e.map || ((e.venue||'')+' '+(e.address||'')); a.dataset.q = q; a.href = e.map || ('https://maps.google.com/?q='+encodeURIComponent(q)); }
    // countdown
    var small = sec.querySelector('small[data-d]');
    if(small && e.date) small.setAttribute('data-d', e.date);
  });

  // baraat heart date
  var baraat = ev('baraat') || ev('nikkah') || events[1];
  if(baraat && baraat.date){
    var bd=new Date(baraat.date+'T00:00:00');
    var heartDiv = document.querySelector('#heart div');
    if(heartDiv && !isNaN(bd)) heartDiv.innerHTML = bd.toLocaleDateString('en-US',{weekday:'long'})+'<br>'+bd.toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'<br>'+bd.getFullYear();
  }

  // map links
  document.querySelectorAll('[data-q]').forEach(function(a){ var q=a.dataset.q||''; a.href = q.indexOf('http')===0 ? q : ('https://maps.google.com/?q='+encodeURIComponent(q)); a.target='_blank';a.rel='noopener'; });
  // countdowns
  document.querySelectorAll('[data-d]').forEach(function(e){ var d=e.getAttribute('data-d'); if(!d) return; var n=Math.ceil((new Date(d+'T00:00:00')-Date.now())/864e5); e.textContent=n>0?'In '+n+' days':''; });

  // Calendar (data-driven)
  var cal = $('#cal');
  if(cal){
    var refDate = (C.mainDate) || (events[0]&&events[0].date) || '2027-02-24';
    var rd=new Date(refDate+'T00:00:00'); var mon=rd.getMonth(), yr=rd.getFullYear();
    var first=new Date(yr,mon,1).getDay(); var days=new Date(yr,mon+1,0).getDate();
    var monthName=rd.toLocaleDateString('en-US',{month:'long',year:'numeric'}).toUpperCase();
    var monthLabel = cal.previousElementSibling; if(monthLabel && monthLabel.tagName==='B') monthLabel.textContent = monthName;
    var marks={}; events.forEach(function(ev){ if(!ev.date) return; var ed=new Date(ev.date+'T00:00:00'); if(ed.getMonth()===mon&&ed.getFullYear()===yr) marks[ed.getDate()]=ev.kind||'Event'; });
    cal.innerHTML=['S','M','T','W','T','F','S'].map(function(d){return '<span class="h">'+d+'</span>';}).join('') + Array(first).fill('<span></span>').join('') + Array.from({length:days},function(_,i){ var d=i+1; return marks[d]?'<b style="color:var(--blue)">?'+d+'</b>':'<span>'+d+'</span>'; }).join('');
    var sum = cal.nextElementSibling;
    if(sum && sum.tagName==='P'){ sum.innerHTML = events.filter(function(ev){return ev.date;}).map(function(ev){ var ed=new Date(ev.date+'T00:00:00'); return (ev.kind||'Event')+', '+ed.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'}); }).join('<br>'); }
  }

  // Contacts
  var contacts = Array.isArray(C.contacts)?C.contacts:[];
  var contactSec = Array.prototype.find.call(S, function(sec){ return /for assistance/i.test(sec.textContent||''); });
  if(contactSec && contacts.length){
    // remove old contact paragraphs after intro
    var ps = Array.prototype.slice.call(contactSec.querySelectorAll('p'));
    ps.forEach(function(p){ if(p.querySelector('a.b') || /\d{7,}/.test(p.textContent||'')) p.remove(); });
    var wrap = document.createElement('div');
    wrap.innerHTML = contacts.map(function(c){ var phone=(c.phone||'').replace(/[^0-9+]/g,''); var wa=(c.whatsapp||phone||'').replace(/[^0-9]/g,''); var tel=phone.startsWith('+')?phone:('+92'+phone.replace(/^0/,'')); return '<p style="font-size:4.5cqw;margin-top:1.5cqh">'+(c.name||'')+'<br>'+(c.phone||'')+'<br>'+(phone?'<a class="b" href="tel:'+tel+'">Call</a> ':'')+(wa?'<a class="b" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp</a>':'')+'</p>'; }).join('');
    contactSec.appendChild(wrap);
  }

  // Dua / ending
  if(C.dua){ var dua = document.querySelector('.end p em'); if(dua) dua.textContent = C.dua; }

  // scratch heart
  var c=$('canvas'),x=c.getContext('2d'),h=new Path2D('M150 265C-60 140 20-30 150 55C280-30 360 140 150 265Z');
  x.fillStyle='#c9a24a';x.fill(h);x.save();x.clip(h);for(var i=0;i<500;i++){x.fillStyle=i%2?'#fff9':'#8a671c99';x.fillRect(Math.random()*300,Math.random()*270,3,3)}x.restore();
  x.fillStyle='#4a3608';x.font='22px serif';x.textAlign='center';x.fillText('SCRATCH TO REVEAL',150,120);
  c.style.background='none';var back=c.previousElementSibling;back.style.visibility='hidden';
  var n=0;var burst=function(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;var a=$('#app').getBoundingClientRect(),r=$('#heart').getBoundingClientRect();
  for(var i=0;i<60;i++){(function(){var f=document.createElement('span');f.textContent=['?','?','?','?','?'][Math.floor(Math.random()*5)];f.style.cssText='position:absolute;z-index:6;pointer-events:none;left:'+(r.x-a.x+r.width/2)+'px;top:'+(r.y-a.y+r.height/2)+'px;font-size:'+(4+Math.random()*5)+'cqw';$('#app').append(f);
  var t=Math.random()*6.28,d=a.width*(.2+Math.random()*.45),xx=Math.cos(t)*d,yy=Math.sin(t)*d;
  f.animate([{translate:'-50% -50%',scale:.2,opacity:1},{translate:xx+'px '+yy+'px',scale:1.2,rotate:'200deg',opacity:1,offset:.45},{translate:(xx*1.15)+'px '+(yy+a.height*.3)+'px',rotate:'420deg',opacity:0}],{duration:2200+Math.random()*1200,delay:Math.random()*300,easing:'ease-out',fill:'both'}).onfinish=function(){f.remove();};})()}};
  var done=function(){if(c.hidden)return;burst();$('#rev').hidden=true;back.style.visibility='';c.hidden=true;};
  c.onpointerdown=c.onpointermove=function(e){if(!e.buttons)return;back.style.visibility='';var r=c.getBoundingClientRect();x.globalCompositeOperation='destination-out';x.beginPath();x.arc((e.clientX-r.left)*300/r.width,(e.clientY-r.top)*270/r.height,28,0,7);x.fill();if(++n>45)done();};
  $('#rev').onclick=$('#rev').onkeydown=done;
  $('#f').onsubmit=function(e){e.preventDefault();e.target.reset();$('#ok').textContent='Thank you for your wish.';};

  function petal(){if(P.scrollTop>P.clientHeight*.6||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var e=document.createElement('b'),k=2.4+Math.random()*2.4;e.className='petal';e.style.left=Math.random()*96+'%';e.style.width=k+'cqw';e.style.height=k*1.2+'cqw';
  e.style.background=['#9e1b32','#c9405a','#e8a0ab','#f4c6cc'][Math.random()*4|0];e.style.animationDuration=4+Math.random()*3+'s';$('#app').append(e);setTimeout(function(){e.remove();},7200)}
  for(var i=0;i<8;i++)setTimeout(petal,i*250);setInterval(petal,230);

  // AUDIO (independent voice + background music)
  var A=C.audio||{};
  var vb=$('#voiceBtn'), sb=$('#songBtn');
  var voiceLbl=$('#voiceLbl'); if(voiceLbl) voiceLbl.textContent='A message from ' + (A.voiceFrom || 'the family');
  var audio = window.InviteAudio ? window.InviteAudio({song:A.song, voice:A.voice, songStart:A.songStart, songVolume:A.songVolume, title:groom+' & '+bride}, {
    song:function(on){ sb.classList.toggle('on', !!on); sb.setAttribute('aria-pressed', String(!!on)); sb.setAttribute('aria-label', on?'Turn music off':'Turn music on'); },
    voice:function(st){ vb.classList.toggle('playing', st==='playing'); vb.classList.toggle('loading', st==='loading'); },
    progress:function(){}
  }) : null;
  if(!audio){
    var sA=new Audio(); sA.loop=true; if(A.song) sA.src=A.song; sA.volume=typeof A.songVolume==='number'?A.songVolume:0.55;
    var vA=new Audio(); if(A.voice) vA.src=A.voice; var sWanted=false;
    audio={missing:{song:!A.song,voice:!A.voice}, playSong:function(){ if(!A.song) return Promise.resolve(false); sWanted=true; return sA.play().then(function(){sb.classList.add('on'); return true;}).catch(function(){return false;}); }, toggleSong:function(){ if(sWanted){sWanted=false;sA.pause();sb.classList.remove('on');return Promise.resolve(false);} sWanted=true; if(A.song&&!sA.src) sA.src=A.song; return sA.play().then(function(){sb.classList.add('on');return true;}).catch(function(){return false;}); }, toggleVoice:function(){ if(!A.voice && !vA.src) return Promise.resolve(false); if(vA.paused){ sA.pause(); return vA.play().then(function(){vb.classList.add('playing'); return true;}).catch(function(){return false;}); } vA.pause(); vb.classList.remove('playing'); if(sWanted) sA.play().catch(function(){}); return Promise.resolve(true); }, playVoice:function(){ if(!A.voice && !vA.src) return Promise.resolve(false); sA.pause(); return vA.play().then(function(){vb.classList.add('playing');return true;}).catch(function(){return false;}); }, useFile:function(which,url){ if(which==='song'){A.song=url;sA.src=url;sWanted=true;return sA.play().then(function(){sb.classList.add('on');return true;}).catch(function(){return false;}); } A.voice=url; vA.src=url; sA.pause(); return vA.play().then(function(){vb.classList.add('playing');return true;}).catch(function(){return false;}); } };
    vA.addEventListener('ended', function(){ vb.classList.remove('playing'); if(sWanted) sA.play().catch(function(){}); });
  }
  window.__mmAudio = audio;
  var pick=document.getElementById('pick'), pickFor=null;
  function askFile(which){ pickFor=which; if(pick){ pick.value=''; pick.click(); } }
  if(pick) pick.addEventListener('change', function(){ var f=pick.files&&pick.files[0]; if(f&&pickFor&&audio.useFile) audio.useFile(pickFor, URL.createObjectURL(f)); });
  if(vb) vb.addEventListener('click', function(){ if(audio.missing && audio.missing.voice && !A.voice && !audio.voice?.src) { askFile('voice'); return; } audio.toggleVoice(); });
  if(sb) sb.addEventListener('click', function(){ if(audio.missing && audio.missing.song && !A.song && !sb.classList.contains('on')) { askFile('song'); return; } audio.toggleSong(); });
})();