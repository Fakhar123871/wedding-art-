/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Haris',
    bride: 'Noor',
    groomFull: 'Haris Jamil',
    brideFull: 'Noor ul Ain Asif',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Asif Kamal', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Jamil Akhtar', city: 'Islamabad' },
    bride: { parents: 'Mr. & Mrs. Asif Kamal', city: 'Islamabad' }
  },
  message: 'With hearts full of gratitude, our families invite you to celebrate the wedding of their children.',
  bismillah: true,
  mainDate: '2027-04-03',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-04-01',
      venue: 'Kamal Residence',
      address: 'E-7, Islamabad',
      dress: 'Pastels',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Nikkah',
      date: '2027-04-02',
      venue: 'Faisal Mosque',
      address: 'Shah Faisal Avenue, Islamabad',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '16:30', label: 'Nikkah' }, { time: '17:30', label: 'Hi-tea' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-04-03',
      venue: 'Serena Hotel',
      address: 'Khayaban-e-Suhrawardy, Islamabad',
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-04-04',
      venue: 'Marriott Hotel',
      address: 'Aga Khan Road, Islamabad',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Jamil Akhtar', phone: '0300 5552370', whatsapp: '923005552370' },
    { name: 'Asif Kamal', phone: '0321 5552481', whatsapp: '923215552481' }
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
