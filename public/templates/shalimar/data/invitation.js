/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Hamza',
    bride: 'Zoya',
    groomFull: 'Hamza Qureshi',
    brideFull: 'Zoya Malik',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Adnan Malik', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Khalid Qureshi', city: 'Karachi' },
    bride: { parents: 'Mr. & Mrs. Adnan Malik', city: 'Lahore' }
  },
  message: 'Under the lamps of a garden night, our families invite you to celebrate the wedding of their children.',
  bismillah: true,
  mainDate: '2027-04-10',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-04-08',
      venue: 'The Malik Residence',
      address: '21-B Gulberg III, Lahore',
      dress: 'Green and gold',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi ceremony' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Nikkah',
      date: '2027-04-09',
      venue: 'Badshahi Mosque',
      address: 'Walled City, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '17:00', label: 'Nikkah' }, { time: '18:00', label: 'Hi-tea' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-04-10',
      venue: 'Shalimar Lawn Marquee',
      address: 'G.T. Road, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival of the Baraat' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-04-11',
      venue: 'Royal Palm',
      address: '52 Canal Bank Road, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Khalid Qureshi', phone: '0300 5550311', whatsapp: '923005550311' },
    { name: 'Adnan Malik', phone: '0321 5550422', whatsapp: '923215550422' }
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
    index.html?guest=Ali%20Khan&events=Mehndi,Nikkah
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
