/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Bilal',
    bride: 'Amna',
    groomFull: 'Bilal Ahmed',
    brideFull: 'Amna Siddiqui',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Javed Siddiqui', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Naveed Ahmed', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Javed Siddiqui', city: 'Lahore' }
  },
  message: 'As a new day rises, our families invite you to witness the nikkah and celebrate the wedding of our children.',
  bismillah: true,
  mainDate: '2027-01-23',
  events: [
    {
      kind: 'Nikkah',
      date: '2027-01-22',
      venue: 'Wazir Khan Chowk',
      address: 'Delhi Gate, Walled City, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '11:00', label: 'Nikkah' }, { time: '12:30', label: 'Lunch' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-01-23',
      venue: 'Pearl Continental',
      address: 'Shahrah-e-Quaid-e-Azam, Lahore',
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:30', label: 'Dinner' }, { time: '22:00', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-01-25',
      venue: 'Faletti\'s Hotel',
      address: 'Egerton Road, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Naveed Ahmed', phone: '0300 5550823', whatsapp: '923005550823' },
    { name: 'Javed Siddiqui', phone: '0321 5550945', whatsapp: '923215550945' }
  ],
  dua: 'May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.',
  audio: {
    song: '/audio/golden-hour.wav',   // card khulte hi bajta hai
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
    index.html?guest=Ali%20Khan&events=Nikkah,Baraat
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
