/*
  CUSTOMER KI SAARI DETAILS SIRF IS FILE MEIN.
  Design ki files (css/js) har customer ke liye same rehti hain.
  Dynamic website mein server yahi object database se bana kar likhe:
    <script>window.INVITATION = {...}</script>
*/
window.INVITATION = {
  couple: {
    groom: 'Hassan', bride: 'Alizeh',
    groomFull: 'Hassan Rashid', brideFull: 'Alizeh Farooq',
    brideFirst: false
  },
  hosts: {
    line: 'Mr. & Mrs. Farooq Ahmed',            // jo invite kar rahe hain
    relation: 'daughter'                        // 'daughter' ya 'son'
  },
  families: {
    groom: { parents: 'Mr. & Mrs. Rashid Mehmood', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Farooq Ahmed', city: 'Islamabad' }
  },
  message: 'With joy in our hearts, our families invite you to share in the celebration of our wedding.',
  bismillah: true,
  mainDate: '2027-02-06',

  events: [
    { kind: 'Mehndi', date: '2027-02-05', venue: 'The Mehmood Family Lawn', address: 'House 14, Street 3, Model Town, Lahore',
      dress: 'Shades of yellow and green',
      schedule: [ { time: '19:00', label: 'Arrival' }, { time: '21:00', label: 'Rasm-e-hina' }, { time: '22:00', label: 'Dinner' } ] },
    { kind: 'Baraat', date: '2027-02-06', venue: 'Royal Palm Golf & Country Club', address: '52 Canal Bank Road, Lahore',
      reveal: true,                              // date "tap to reveal" ke peeche chhupi rahegi
      schedule: [ { time: '19:30', label: 'Arrival of the Baraat' }, { time: '20:00', label: 'Nikkah' }, { time: '20:30', label: 'Dinner' }, { time: '22:00', label: 'Rukhsati' } ] },
    { kind: 'Walima', date: '2027-02-07', venue: 'Crystal Hall', address: 'Upper Mall, Lahore',
      schedule: [ { time: '20:00', label: 'Arrival' }, { time: '21:30', label: 'Dinner' } ] }
  ],

  contacts: [
    { name: 'Rashid Mehmood', phone: '0300 5550123', whatsapp: '923005550123' },
    { name: 'Farooq Ahmed',  phone: '0321 5550456', whatsapp: '923215550456' }
  ],
  dua: 'May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.',

  audio: {
    song: '/audio/velvet-night.wav',               // card khulte hi bajta hai
    songStart: 0,                         // gaana kitne second se shuru ho
    songVolume: 0.55,
    voice: '',     // walidain ka paigham
    voiceFrom: 'Ammi and Abbu',
    voiceAutoPlay: false                  // true: card khulne ke 4 second baad khud chale
  },

  rsvp:   { enabled: true, whatsapp: '923005550123', endpoint: '' },
  wishes: { enabled: true, whatsapp: '923005550123', endpoint: '' }
};
/*
  MEHMAN KA APNA LINK (personal link):
    index.html?guest=Ali%20Khan&events=Mehndi,Walima
  Is se card par "Dear Ali Khan" likha aayega aur sirf Mehndi aur Walima dikhenge.
*/
