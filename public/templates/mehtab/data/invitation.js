/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  occasion: 'Wedding',   // 'Wedding', 'Engagement', 'Mehndi', 'Walima'... (card par '<occasion> invitation')
  couple: {
    groom: 'Hassan',
    bride: 'Alizeh',
    groomFull: 'Hassan Javed',
    brideFull: 'Alizeh Shah',
    brideFirst: false   // true: dulhan ka naam pehle
  },
  hosts: { line: 'Mr. & Mrs. Kamran Shah', relation: 'daughter' },
  families: {
    groom: { parents: 'Mr. & Mrs. Javed Iqbal', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Kamran Shah', city: 'Islamabad' }
  },
  message: 'On a night lit by the full moon, our families invite you to celebrate the wedding of their children.',
  bismillah: true,
  mainDate: '2027-05-22',
  events: [
    {
      kind: 'Mehndi',
      date: '2027-05-20',
      venue: 'Shah Residence',
      address: 'F-7/3, Islamabad',
      dress: 'Yellow and green',
      schedule: [ { time: '19:30', label: 'Arrival' }, { time: '21:00', label: 'Mehndi rasm' }, { time: '22:00', label: 'Dinner' } ]
    },
    {
      kind: 'Baraat',
      date: '2027-05-22',
      venue: 'Lahore Fort, Diwan-e-Aam lawns',
      address: 'Walled City, Lahore',
      reveal: true,   // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:15', label: 'Nikkah' }, { time: '21:00', label: 'Dinner under the moon' }, { time: '22:30', label: 'Rukhsati' } ]
    },
    {
      kind: 'Walima',
      date: '2027-05-23',
      venue: 'Pearl Continental',
      address: 'Shahrah-e-Quaid-e-Azam, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ]
    }
  ],
  contacts: [
    { name: 'Javed Iqbal', phone: '0300 5551370', whatsapp: '923005551370' },
    { name: 'Kamran Shah', phone: '0321 5551481', whatsapp: '923215551481' }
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
