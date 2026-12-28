/* =====================================================================
   Shared opening cover for EVERY video template (trailer.mp4 templates).
   ONE implementation — no per-template copies.

   Contract with a template:
     - the template renders <video id="openingTrailer" src="trailer.mp4">
       plus its own names reveal / invitation content;
     - this file adds #voCover (poster still + heading + ring + tap text),
       never autoplays, and starts the video with sound on a real tap;
     - when the video ends the template's OWN end handling runs (frozen
       final frame -> couple names -> invitation content).

   Nothing here is template specific: the poster is derived from the
   template's own video URL (trailer.mp4 -> poster.jpg next to it), and
   the tap is forwarded to the template's own open control (#gate or
   #cover) so each template keeps its own reveal logic.
   ===================================================================== */
(function () {
  'use strict';

  if (window.__videoOpeningCover) return;
  window.__videoOpeningCover = true;

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }

  onReady(function () {
    var inv = document.getElementById('inv');
    var video = document.getElementById('openingTrailer');
    if (!inv || !video) return;
    if (!(video.getAttribute('src') || video.currentSrc)) return;

    // Admin / editor deep links open the invitation straight away: no cover.
    var hash = location.hash || '';
    if (hash === '#open' || /^#page\d+$/.test(hash)) return;

    // The cover is the first visual — never autoplay, never show the gate.
    inv.classList.add('video-mode');
    try { video.preload = 'auto'; video.load(); } catch (e) {}

    // poster = first frame of THIS template's own video, sitting next to it
    // as poster.jpg (generated from trailer.mp4 frame 0).
    var poster = '';
    try {
      var u = new URL(video.currentSrc || video.getAttribute('src'), document.baseURI);
      u.pathname = u.pathname.replace(/[^/]+$/, 'poster.jpg');
      poster = u.href;
    } catch (e) {}

    var cover = document.createElement('div');
    cover.className = 'vo-cover';
    cover.id = 'voCover';
    cover.setAttribute('role', 'button');
    cover.setAttribute('tabindex', '0');
    cover.setAttribute('aria-label', 'Tap to open your invitation');
    cover.innerHTML =
      '<img class="vo-cover__img" alt="" aria-hidden="true">' +
      '<span class="vo-cover__scrim" aria-hidden="true"></span>' +
      '<p class="vo-cover__top">Wedding invitation</p>' +
      '<div class="vo-cover__bottom">' +
        '<span class="vo-cover__ring" aria-hidden="true"></span>' +
        '<p class="vo-cover__tap">Tap to open your invitation</p>' +
      '</div>' +
      '<span class="vo-cover__loader" aria-hidden="true" hidden></span>';

    var img = cover.querySelector('.vo-cover__img');
    if (poster) {
      img.src = poster;
      img.onerror = function () { img.style.display = 'none'; };
    } else {
      img.style.display = 'none';
    }

    var loader = cover.querySelector('.vo-cover__loader');
    inv.appendChild(cover);

    var started = false;
    var dismissed = false;

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      loader.hidden = true;
      cover.classList.add('is-out');
      var drop = function () {
        if (cover.parentNode) cover.parentNode.removeChild(cover);
        try {
          if (!inv.hasAttribute('tabindex')) inv.setAttribute('tabindex', '-1');
          inv.focus({ preventScroll: true });
        } catch (e) {}
      };
      if (reduced) drop();
      else setTimeout(drop, 700);
    }

    // The template's own open control: gate templates use #gate,
    // palace-garden style templates use #cover.
    var trigger = document.getElementById('gate') || document.getElementById('cover');
    var skipBtn = document.getElementById('skip');

    function openTemplate() {
      if (trigger) trigger.click();
    }
    function openDirect() {
      // "open the invitation content directly" — templates bind #skip to a
      // fast open; fall back to the normal control when there is no skip.
      if (skipBtn) skipBtn.click();
      else openTemplate();
    }

    function start() {
      if (started) return;
      started = true;

      // Sound + first frame must be requested inside this real user gesture.
      try { video.muted = false; } catch (e) {}
      try { if (video.currentTime) video.currentTime = 0; } catch (e) {}

      if (reduced) {
        // No video motion: go straight to the invitation content.
        openTemplate();
        dismiss();
        return;
      }

      // Start playback here (gesture-bound, with sound); the template's own
      // open() also calls play() and attaches its end-of-video handling.
      try {
        var p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) {}
      openTemplate();

      if (video.readyState >= 2) { dismiss(); return; }

      loader.hidden = false;
      var done = function () { loader.hidden = true; dismiss(); };
      video.addEventListener('canplay', done, { once: true });
      video.addEventListener('playing', done, { once: true });
      video.addEventListener('error', done, { once: true });
      setTimeout(done, 6000); // never trap the guest behind the cover
    }

    cover.addEventListener('click', start);
    cover.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); start(); }
    });

    // Video failed: open the invitation content directly, no cover.
    var fail = function () {
      if (started) { dismiss(); return; }
      started = true;
      dismiss();
      openDirect();
    };
    video.addEventListener('error', fail);
    if (video.error) setTimeout(fail, 0);
  });
})();
