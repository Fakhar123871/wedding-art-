
/* Design ki saari art (vector). Koi text image mein nahi; text HTML se upar aata hai. */
(function () {
  var line = '#c29b52';

  var dove =
    '<path d="M50 96 L4 112 Q2 102 8 96 Q0 90 4 82 L48 88 Z" fill="url(#g-plume)" stroke="' + line + '" stroke-width=".8"/>' +
    '<path d="M12 104 L44 96 M10 92 L44 92" stroke="' + line + '" stroke-width=".5" opacity=".6"/>' +
    '<path d="M96 70 C84 44 90 20 108 8 C108 28 118 40 136 46 Z" fill="#ece4d4" stroke="' + line + '" stroke-width=".6"/>' +
    '<path d="M40 92 C52 72 86 62 120 66 C134 56 152 50 166 56 C176 60 180 68 176 74 C170 90 150 104 122 108 C96 112 66 110 40 92 Z" fill="url(#g-plume)" stroke="' + line + '" stroke-width=".8"/>' +
    '<path d="M122 108 C144 104 162 92 172 78 C170 94 150 108 124 111 Z" fill="#d9cdb6" opacity=".55"/>' +
    '<path d="M150 60 C152 68 158 74 166 77" fill="none" stroke="url(#g-gold)" stroke-width="1.6" stroke-linecap="round"/>' +
    '<g class="wing"><path d="M78 74 C64 46 70 16 98 2 C96 22 104 34 120 38 C112 44 116 52 128 56 C116 66 98 74 78 74 Z" fill="url(#g-plume)" stroke="' + line + '" stroke-width=".8"/>' +
    '<path d="M86 66 C80 48 84 30 96 14 M95 68 C92 52 96 38 106 28 M104 68 C104 56 108 48 116 42" fill="none" stroke="' + line + '" stroke-width=".7" opacity=".85"/></g>' +
    '<path d="M60 98 C74 102 90 103 104 101" fill="none" stroke="' + line + '" stroke-width=".6" opacity=".6"/>' +
    '<circle cx="164" cy="63" r="2.6" fill="#3a2a1c"/><circle cx="165" cy="62" r=".8" fill="#fff"/>' +
    '<path d="M175 64 L191 69 L175 73 Z" fill="url(#g-gold)"/>';

  var bow =
    '<path d="M-6 6 C-18 40 -36 72 -30 108 L-18 98 L-8 112 C-6 76 2 40 4 8 Z" fill="url(#g-goldv)" stroke="#8a5d22" stroke-width=".6"/>' +
    '<path d="M6 6 C18 40 36 72 30 108 L18 98 L8 112 C6 76 -2 40 -4 8 Z" fill="url(#g-goldv)" stroke="#8a5d22" stroke-width=".6"/>' +
    '<path d="M0 0 C-26 -46 -86 -52 -88 -14 C-90 18 -38 18 0 0 Z" fill="url(#g-gold)" stroke="#8a5d22" stroke-width=".7"/>' +
    '<path d="M0 0 C26 -46 86 -52 88 -14 C90 18 38 18 0 0 Z" fill="url(#g-gold)" stroke="#8a5d22" stroke-width=".7"/>' +
    '<path d="M0 0 C-30 -26 -64 -32 -68 -12 C-50 -6 -24 -4 0 0 Z" fill="#5a3a10" opacity=".16"/>' +
    '<path d="M0 0 C30 -26 64 -32 68 -12 C50 -6 24 -4 0 0 Z" fill="#5a3a10" opacity=".16"/>' +
    '<path d="M-70 -30 C-56 -40 -36 -36 -22 -22 M70 -30 C56 -40 36 -36 22 -22" fill="none" stroke="#fff3cf" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
    '<rect x="-11" y="-13" width="22" height="26" rx="9" fill="url(#g-gold)" stroke="#8a5d22" stroke-width=".7"/>' +
    '<path d="M-5 -8 C-2 -10 3 -10 5 -7" fill="none" stroke="#fff3cf" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>';

  var leaf = 'M0 0 C3 -5 10 -5 13 0 C10 5 3 5 0 0Z';
  var corner =
    '<path d="M6 62 C6 30 30 6 62 6" fill="none" stroke="currentColor" stroke-width="1.1"/>' +
    '<path d="M14 62 C14 36 36 14 62 14" fill="none" stroke="currentColor" stroke-width=".5" opacity=".7"/>' +
    '<g fill="currentColor">' +
    '<path d="' + leaf + '" transform="translate(8 44) rotate(-75)"/>' +
    '<path d="' + leaf + '" transform="translate(13 30) rotate(-55)"/>' +
    '<path d="' + leaf + '" transform="translate(22 19) rotate(-35)"/>' +
    '<path d="' + leaf + '" transform="translate(34 11) rotate(-15)"/>' +
    '<circle cx="6" cy="6" r="2.6"/><circle cx="62" cy="6" r="1.4"/><circle cx="6" cy="62" r="1.4"/></g>';

  var heart = '<path d="M12 21 C5 15.5 1 11.5 1 7.2 C1 3.7 3.6 1.2 6.9 1.2 C9.1 1.2 11 2.4 12 4.3 C13 2.4 14.9 1.2 17.1 1.2 C20.4 1.2 23 3.7 23 7.2 C23 11.5 19 15.5 12 21Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>';

  var sprig =
    '<path d="M4 20 C40 14 80 14 116 20" fill="none" stroke="currentColor" stroke-width=".9"/>' +
    '<path d="M60 12 L66 18 L60 24 L54 18 Z" fill="currentColor"/>' +
    '<g fill="currentColor" opacity=".9"><path d="' + leaf + '" transform="translate(40 17) rotate(-160)"/><path d="' + leaf + '" transform="translate(80 17) rotate(-20)"/>' +
    '<path d="' + leaf + '" transform="translate(28 18) rotate(160) scale(.8)"/><path d="' + leaf + '" transform="translate(92 18) rotate(20) scale(.8)"/></g>';

  var defs =
    '<linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e2a4"/><stop offset=".4" stop-color="#d6a84e"/><stop offset=".7" stop-color="#a06f2a"/><stop offset="1" stop-color="#e9c873"/></linearGradient>' +
    '<linearGradient id="g-goldv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6bf68"/><stop offset=".55" stop-color="#b9862f"/><stop offset="1" stop-color="#f0d38a"/></linearGradient>' +
    '<linearGradient id="g-goldh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87a30"/><stop offset=".5" stop-color="#f3d690"/><stop offset="1" stop-color="#a87a30"/></linearGradient>' +
    '<linearGradient id="g-plume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e7dfd0"/></linearGradient>' +
    '<symbol id="s-dove" viewBox="0 0 200 140">' + dove + '</symbol>' +
    '<symbol id="s-bow" viewBox="-100 -60 200 180">' + bow + '</symbol>' +
    '<symbol id="s-corner" viewBox="0 0 68 68">' + corner + '</symbol>' +
    '<symbol id="s-heart" viewBox="0 0 24 22">' + heart + '</symbol>' +
    '<symbol id="s-sprig" viewBox="0 0 120 36">' + sprig + '</symbol>';

  window.INVITE_ART = { defs: defs, dove: dove, bow: bow, corner: corner, heart: heart, sprig: sprig };
})();

