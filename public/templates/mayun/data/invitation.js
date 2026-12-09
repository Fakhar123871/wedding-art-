/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Kashif',
    bride: 'Areeba',
    groomFull: 'Kashif Nawaz',
    brideFull: 'Areeba Sohail',
    brideFirst: true   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Sohail Akram', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Nawaz Ali', city: 'Sialkot' },
    bride: { parents: 'Mr. & Mrs. Sohail Akram', city: 'Lahore' }
  },
  message: 'The ubtan is ready and the yellow is on. Our families invite you to the mayun and the wedding celebrations.',
  bismillah: true,
  mainDate: '2027-11-13',
  events: [
    {
      kind: 'Mayun',
      date: '2027-11-10',
      venue: 'Akram House',
      address: '8 Garden Town, Lahore',
      dress: 'Yellow',
      schedule: [ { time: '16:00', label: 'Arrival' }, { time: '16:30', label: 'Ubtan rasm' }, { time: '18:00', label: 'Tea and songs' } ]
    },
    {
      kind: 'Mehndi',
      date: '2027-11-11',
      venue: 'Akram House Lawn',
      address: '8 Garden Town, Lahore',
      dress: 'Green and pink',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-11-13',
      venue: 'Falettis Grand',
      address: 'Egerton Road, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-11-15',
      venue: 'Hotel One',
      address: 'Paris Road, Sialkot',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Nawaz Ali', phone: '0300 5551936', whatsapp: '923005551936' },
    { name: 'Sohail Akram', phone: '0321 5552047', whatsapp: '923215552047' }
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
    index.html?guest=Ali%20Khan&events=Mayun,Mehndi
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
