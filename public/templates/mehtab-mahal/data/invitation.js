/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Zain',
    bride: 'Mehreen',
    groomFull: 'Zain ul Abideen',
    brideFull: 'Mehreen Aftab',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Aftab Ahmed', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Abid Hussain', city: 'Karachi' },
    bride: { parents: 'Mr. & Mrs. Aftab Ahmed', city: 'Karachi' }
  },
  message: 'Under a full moon and a sky of lanterns, our families invite you to the wedding of their children.',
  bismillah: true,
  mainDate: '2027-06-19',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-06-17',
      venue: 'Ahmed Residence',
      address: 'Khayaban-e-Shamsheer, DHA Phase 5, Karachi',
      dress: 'Yellow and orange',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Mehndi rasm' }, { time: '22:30', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-06-19',
      venue: 'Mohatta Palace Lawns',
      address: 'Clifton, Karachi',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '20:00', label: 'Arrival of the Baraat' }, { time: '20:45', label: 'Nikkah' }, { time: '21:30', label: 'Sky lanterns and dinner' }, { time: '23:00', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-06-20',
      venue: 'Movenpick Hotel',
      address: 'Club Road, Karachi',
      schedule: [ { time: '20:30', label: 'Arrival' }, { time: '22:00', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Abid Hussain', phone: '0300 5551590', whatsapp: '923005551590' },
    { name: 'Aftab Ahmed', phone: '0321 5551603', whatsapp: '923215551603' }
  ],
  dua: 'May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.',
  audio: {
    song: '/audio/velvet-night.wav',   // card khulte hi bajta hai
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
