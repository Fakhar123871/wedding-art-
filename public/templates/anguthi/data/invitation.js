/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Engagement',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Saad',
    bride: 'Maham',
    groomFull: 'Saad Rafiq',
    brideFull: 'Maham Zubair',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Zubair Ahmed', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Rafiq Hussain', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Zubair Ahmed', city: 'Lahore' }
  },
  message: 'Two families, one promise. Please join us as our children exchange rings and begin their journey together.',
  bismillah: true,
  mainDate: '2027-02-20',
  events: [
    {
      kind: 'Mangni',
      date: '2027-02-20',
      venue: 'Zubair Residence',
      address: 'Gulberg III, Lahore',
      dress: 'Emerald and ivory',
      schedule: [ { time: '18:00', label: 'Arrival' }, { time: '19:00', label: 'Ring ceremony' }, { time: '19:45', label: 'Mithai and photos' } ]
    },
    {
      kind: 'Dinner',
      date: '2027-02-20',
      venue: 'Avari Hotel',
      address: 'Mall Road, Lahore',
      schedule: [ { time: '21:00', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Rafiq Hussain', phone: '0300 5553190', whatsapp: '923005553190' },
    { name: 'Zubair Ahmed', phone: '0322 5554821', whatsapp: '923225554821' }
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
    index.html?guest=Ali%20Khan&events=Mangni,Dinner
  Is se card par "Dear Ali Khan" likha aayega aur sirf wohi functions dikhenge.
*/
