/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Talha',
    bride: 'Sana',
    groomFull: 'Talha Mansoor',
    brideFull: 'Sana Iqbal',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Iqbal Hussain', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Mansoor Ahmed', city: 'Gujranwala' },
    bride: { parents: 'Mr. & Mrs. Iqbal Hussain', city: 'Lahore' }
  },
  message: 'The dholak is out and the songs have started. Join our families for the dholki nights and the wedding.',
  bismillah: true,
  mainDate: '2027-02-27',
  events: [
    {
      kind: 'Dholki',
      date: '2027-02-21',
      venue: 'Iqbal House',
      address: '33 Wapda Town, Lahore',
      dress: 'Something bright',
      schedule: [ { time: '20:00', label: 'Chai and dholak' }, { time: '21:00', label: 'Tappay and songs' }, { time: '22:30', label: 'Dinner' } ]
    },
    {
      kind: 'Mehndi',
      date: '2027-02-25',
      venue: 'Iqbal House Lawn',
      address: '33 Wapda Town, Lahore',
      dress: 'Yellow and green',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-02-27',
      venue: 'Emporium Marquee',
      address: 'Abdul Haque Road, Johar Town, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-03-01',
      venue: 'Royal Palace Marquee',
      address: 'G.T. Road, Gujranwala',
      schedule: [ { time: '13:00', label: 'Arrival' }, { time: '14:00', label: 'Lunch' } ]
    }
  ],
  contacts: [
    { name: 'Mansoor Ahmed', phone: '0300 5551714', whatsapp: '923005551714' },
    { name: 'Iqbal Hussain', phone: '0321 5551825', whatsapp: '923215551825' }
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
