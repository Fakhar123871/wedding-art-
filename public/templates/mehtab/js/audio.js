/*
  Audio engine: gaana + walidain ki voice.
  - Gaana sirf mehman ke tap ke baad shuru hota hai (browsers tap ke baghair awaaz nahi chalne dete).
  - Voice chalte waqt gaana aahista dheema hota hai, voice khatam hone par wapas aata hai.
    iPhone par volume code se nahi badalta, wahan gaana ruk kar baad mein wahin se chalta hai.
  - App/tab band ya minimize ho to dono ruk jate hain, wapas aane par gaana phir chalta hai.
  - Lock screen / notification par shaadi ka naam dikhta hai (Media Session).
*/
window.InviteAudio = function (cfg, ui) {
  'use strict';
  cfg = cfg || {};
  var song = new Audio(), voice = new Audio();
  var vol = cfg.songVolume == null ? 0.55 : +cfg.songVolume;
  var start = +cfg.songStart || 0;
  var missing = { song: !cfg.song, voice: !cfg.voice };
  var state = { songOn: true, songWanted: false, ducked: false, hiddenSong: false, hiddenVoice: false };

  var probe = new Audio(); probe.volume = 0.5;
  var canFade = Math.abs(probe.volume - 0.5) < 0.01;   // iOS par false

  song.preload = 'auto'; voice.preload = 'metadata';
  if (cfg.song) song.src = cfg.song;
  if (cfg.voice) voice.src = cfg.voice;
  song.addEventListener('error', function () { missing.song = true; ui.song(false); });
  voice.addEventListener('error', function () { missing.voice = true; ui.voice('idle'); });

  /* gaana songStart se loop ho */
  song.addEventListener('ended', function () { song.currentTime = start; if (state.songWanted && !state.ducked) song.play().catch(function () {}); });

  var fades = new WeakMap();
  function fade(el, to, ms, done) {
    if (!canFade) { if (done) done(); return; }
    cancelAnimationFrame(fades.get(el));
    var from = el.volume, t0 = performance.now();
    var step = function (now) {
      var k = Math.min(1, (now - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fades.set(el, requestAnimationFrame(step)); else if (done) done();
    };
    fades.set(el, requestAnimationFrame(step));
  }

  function playSong() {
    if (missing.song || !state.songOn) return Promise.resolve(false);
    state.songWanted = true;
    if (song.currentTime < start) { try { song.currentTime = start; } catch (e) {} }
    if (canFade) song.volume = state.ducked ? Math.min(vol, 0.08) : 0;
    if (state.ducked && !canFade) return Promise.resolve(true);
    return song.play().then(function () {
      if (!state.ducked) fade(song, vol, 1200);
      ui.song(true); return true;
    }).catch(function () { ui.song(false); return false; });
  }
  function stopSong() {
    state.songWanted = false;
    fade(song, 0, 400, function () { song.pause(); });
    if (!canFade) song.pause();
    ui.song(false);
  }

  function duck() {
    state.ducked = true;
    if (canFade) fade(song, Math.min(vol, 0.08), 500); else song.pause();
  }
  function unduck() {
    state.ducked = false;
    if (!state.songWanted || missing.song) return;
    if (canFade) fade(song, vol, 1400); else song.play().catch(function () {});
  }

  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function tick() {
    var d = voice.duration;
    ui.progress(d ? voice.currentTime / d : 0, d ? fmt(voice.currentTime) + ' / ' + fmt(d) : '');
  }
  voice.addEventListener('timeupdate', tick);
  voice.addEventListener('loadedmetadata', tick);
  voice.addEventListener('waiting', function () { if (!voice.paused) ui.voice('loading'); });
  voice.addEventListener('playing', function () { ui.voice('playing'); });
  voice.addEventListener('pause', function () { if (!voice.ended && !document.hidden) { ui.voice('paused'); unduck(); } });
  voice.addEventListener('ended', function () { voice.currentTime = 0; ui.voice('idle'); ui.progress(0, ''); unduck(); });

  function playVoice() {
    if (missing.voice) return Promise.resolve(false);
    duck();
    ui.voice('loading');
    return voice.play().then(function () { return true; }).catch(function () { ui.voice('idle'); unduck(); return false; });
  }
  function toggleVoice() { if (voice.paused) return playVoice(); voice.pause(); return Promise.resolve(true); }

  /* tab/app chhupne par rok do, wapas aane par gaana phir chalao */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      state.hiddenSong = !song.paused; state.hiddenVoice = !voice.paused;
      song.pause(); if (!voice.paused) voice.pause();
    } else {
      if (state.hiddenVoice) playVoice();
      else if (state.hiddenSong && state.songWanted) song.play().catch(function () {});
    }
  });

  if ('mediaSession' in navigator && cfg.title) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: cfg.title, artist: 'Wedding invitation' });
      navigator.mediaSession.setActionHandler('play', function () { state.songOn = true; playSong(); });
      navigator.mediaSession.setActionHandler('pause', function () { stopSong(); });
    } catch (e) {}
  }

  return {
    missing: missing,
    song: song, voice: voice, canFade: canFade,
    playSong: playSong,
    toggleSong: function () { if (state.songWanted) { state.songOn = false; stopSong(); return Promise.resolve(false); } state.songOn = true; return playSong(); },
    playVoice: playVoice,
    toggleVoice: toggleVoice,
    useFile: function (which, url) {
      missing[which] = false;
      if (which === 'song') { song.src = url; start = 0; state.songOn = true; return playSong(); }
      voice.src = url; return playVoice();
    }
  };
};
