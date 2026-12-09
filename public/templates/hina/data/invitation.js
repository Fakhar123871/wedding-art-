/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Ahsan',
    bride: 'Laiba',
    groomFull: 'Ahsan Tariq',
    brideFull: 'Laiba Shahid',
    brideFirst: true   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Shahid Mehmood', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Tariq Saleem', city: 'Rawalpindi' },
    bride: { parents: 'Mr. & Mrs. Shahid Mehmood', city: 'Lahore' }
  },
  message: 'The henna is ready, the jhoola is dressed in marigolds. Our families invite you to the mehndi and the wedding.',
  bismillah: true,
  mainDate: '2027-10-16',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-10-14',
      venue: 'Mehmood Haveli',
      address: 'Mohallah Chabuk Sawaran, Walled City, Lahore',
      dress: 'Green, pink and marigold',
      schedule: [ { time: '19:00', label: 'Arrival' }, { time: '20:00', label: 'Henna for the bride' }, { time: '21:00', label: 'Jhoola and songs' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-10-16',
      venue: 'Pearl Continental',
      address: 'Shahrah-e-Quaid-e-Azam, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-10-18',
      venue: 'Pearl Continental',
      address: 'The Mall, Rawalpindi',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Tariq Saleem', phone: '0300 5552158', whatsapp: '923005552158' },
    { name: 'Shahid Mehmood', phone: '0321 5552269', whatsapp: '923215552269' }
  ],
  dua: 'May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.',
  audio: {
    song: '/audio/blush-waltz.wav',   // card khulte hi bajta hai
    songStart: 0,   // gaana kitne second se shuru ho
    songVolume: 0.55,
    voice: '',   // walidain ka paigham
    voiceFrom: 'Ammi and Abbu',
    voiceAutoPlay: false   // true: card khulne ke 4 second baad khud chale
  },
  rsvp: { enabled: true, whatsapp: '923005550123', endpoint: '' },
  wishes: { enabled: true, whatsapp: '923005550123', endpoint: '' }
};
/*
  MEHMAN KA APNA LINK (personal link):
    index.html?guest=Ali%20Khan&events=Mehndi,Baraat
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
