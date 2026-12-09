/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Saad',
    bride: 'Mahnoor',
    groomFull: 'Saad Imran',
    brideFull: 'Mahnoor Tariq',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Tariq Javed', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Imran Sheikh', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Tariq Javed', city: 'Lahore' }
  },
  message: 'In the courtyard where our families have always gathered, we invite you to celebrate our wedding with us.',
  bismillah: true,
  mainDate: '2027-03-13',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-03-12',
      venue: 'Javed Haveli',
      address: 'Gali Surjan Singh, Walled City, Lahore',
      dress: 'Yellow, orange and green',
      schedule: [ { time: '19:00', label: 'Arrival' }, { time: '20:30', label: 'Dholki and dances' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-03-13',
      venue: 'Pearl Continental',
      address: 'Shahrah-e-Quaid-e-Azam, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:00', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-03-15',
      venue: 'Nishat Hotel',
      address: 'Main Gulberg, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Imran Sheikh', phone: '0300 5550178', whatsapp: '923005550178' },
    { name: 'Tariq Javed', phone: '0322 5550231', whatsapp: '923225550231' }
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
    index.html?guest=Ali%20Khan&events=Mehndi,Baraat
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
