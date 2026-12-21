/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Fahad',
    bride: 'Rida',
    groomFull: 'Fahad Aslam',
    brideFull: 'Rida Nadeem',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Nadeem Akhtar', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Aslam Pervaiz', city: 'Sheikhupura' },
    bride: { parents: 'Mr. & Mrs. Nadeem Akhtar', city: 'Lahore' }
  },
  message: 'With the morning light and our families\' blessings, we invite you to celebrate our wedding with us.',
  bismillah: true,
  mainDate: '2027-03-27',
  events: [
    {
      kind: 'Mayun',
      date: '2027-03-24',
      venue: 'Akhtar House',
      address: '45 Shadman II, Lahore',
      dress: 'Yellow',
      schedule: [ { time: '16:00', label: 'Ubtan' }, { time: '18:00', label: 'Tea' } ]
    },
    {
      kind: 'Mehndi',
      date: '2027-03-25',
      venue: 'Akhtar House Lawn',
      address: '45 Shadman II, Lahore',
      dress: 'Green and pink',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-03-27',
      venue: 'Royal Palm',
      address: '52 Canal Bank Road, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-03-28',
      venue: 'Hiran Minar Lawns',
      address: 'Sheikhupura',
      schedule: [ { time: '13:00', label: 'Arrival' }, { time: '14:00', label: 'Lunch' } ]
    }
  ],
  contacts: [
    { name: 'Aslam Pervaiz', phone: '0300 5550931', whatsapp: '923005550931' },
    { name: 'Nadeem Akhtar', phone: '0321 5551042', whatsapp: '923215551042' }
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
    index.html?guest=Ali%20Khan&events=Mayun,Mehndi
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
