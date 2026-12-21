/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Usman',
    bride: 'Aiza',
    groomFull: 'Usman Farooq',
    brideFull: 'Aiza Hassan',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Hassan Raza', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Farooq Ali', city: 'Faisalabad' },
    bride: { parents: 'Mr. & Mrs. Hassan Raza', city: 'Lahore' }
  },
  message: 'Bring your brightest colours and your loudest songs. Our families invite you to a night of mehndi, music and marigolds.',
  bismillah: true,
  mainDate: '2027-02-20',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-02-18',
      venue: 'Raza House Lawn',
      address: '7 Main Boulevard, DHA Phase 5, Lahore',
      dress: 'Marigold yellow, orange and pink',
      schedule: [ { time: '19:30', label: 'Arrival and dholki' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '21:45', label: 'Dances' }, { time: '22:30', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-02-20',
      venue: 'Avari Hotel',
      address: '87 Shahrah-e-Quaid-e-Azam, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-02-22',
      venue: 'Serena Hotel',
      address: 'Club Road, Faisalabad',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Farooq Ali', phone: '0300 5550612', whatsapp: '923005550612' },
    { name: 'Hassan Raza', phone: '0333 5550734', whatsapp: '923335550734' }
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
