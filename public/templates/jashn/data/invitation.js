/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Ali',
    bride: 'Hiba',
    groomFull: 'Ali Raza',
    brideFull: 'Hiba Khalid',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Khalid Mahmood', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Raza Hussain', city: 'Multan' },
    bride: { parents: 'Mr. & Mrs. Khalid Mahmood', city: 'Lahore' }
  },
  message: 'The lights are up and the celebrations have begun. Our families invite you to share the joy of our wedding.',
  bismillah: true,
  mainDate: '2027-04-24',
  events: [
    {
      kind: 'Dholki',
      date: '2027-04-21',
      venue: 'Mahmood House',
      address: '12 Johar Town, Lahore',
      dress: 'Bright colours',
      schedule: [ { time: '20:00', label: 'Dholki and songs' }, { time: '22:30', label: 'Dinner' } ]
    },
    {
      kind: 'Mehndi',
      date: '2027-04-23',
      venue: 'Mahmood House Lawn',
      address: '12 Johar Town, Lahore',
      dress: 'Green and yellow',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Fireworks and dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-04-24',
      venue: 'Expo Centre Marquee',
      address: 'Johar Town, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:30', label: 'Nikkah' }, { time: '21:15', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-04-26',
      venue: 'Ramada Hotel',
      address: 'Abdali Road, Multan',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Raza Hussain', phone: '0300 5551150', whatsapp: '923005551150' },
    { name: 'Khalid Mahmood', phone: '0321 5551263', whatsapp: '923215551263' }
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
    index.html?guest=Ali%20Khan&events=Dholki,Mehndi
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
