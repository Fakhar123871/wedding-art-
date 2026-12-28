
/* ===== YAHAN APNI DETAILS BHAREIN ===== */
/*
  Har customer ki saari details sirf is file mein hain.
  Naam, dates, venue, voice waghera yahan badlein; design ki files ko haath na lagayein.
  Real website par backend (Laravel/PHP/Node) ye object database se bana kar page mein likh sakta hai.
*/
window.INVITATION = {
  couple: {
    groom: 'Ahmed',
    bride: 'Maryam',
    groomFull: 'Ahmed Javed',
    brideFull: 'Maryam Kamran',
    brideFirst: false            // true karein to dulhan ka naam pehle aayega
  },
  families: {
    groom: { parents: 'Mr. & Mrs. Javed Iqbal', city: 'Lahore' },
    bride: { parents: 'Mr. & Mrs. Kamran Aziz', city: 'Karachi' }
  },
  message: 'With joy in our hearts, our families request the pleasure of your company as we begin our life together.',
  bismillah: true,
  verse: {
    arabic: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا',
    translation: 'And among His signs is that He created for you spouses from among yourselves, that you may find tranquillity in them.',
    source: 'Surah Ar-Rum 30:21'
  },
  mainDate: '2027-04-18',          // ye date calendar par dil (heart) mein ghiri nazar aayegi
  events: [
    { kind: 'Mehndi', date: '2027-04-16', time: '19:00', venue: 'Iqbal Family Lawn', address: 'House 21, Street 4, Model Town, Lahore', dress: 'Yellow and green' },
    { kind: 'Nikkah', date: '2027-04-18', time: '16:00', venue: 'Masjid-e-Noor', address: 'Block C, Model Town, Lahore', dress: '' },
    { kind: 'Baraat', date: '2027-04-18', time: '19:30', venue: 'Royal Palm Marquee', address: 'Canal Bank Road, Lahore', dress: 'Formal' },
    { kind: 'Walima', date: '2027-04-20', time: '20:00', venue: 'Pearl Banquet Hall', address: 'Main Boulevard, Gulberg III, Lahore', dress: '' }
  ],
  dua: 'May Allah bless this union, place love and mercy between them, and keep them together in goodness. Ameen.',
  contact: { name: 'Rayyan Farooq', phone: '0321 4440199' },

  audio: {
    song: '/audio/velvet-night.wav',              // gaana: invitation khulte hi bajta hai, loop mein
    voice: '',    // walidain ka paigham: upar wale mic button se bajta hai
    voiceFrom: '',
    songVolume: 0.6                      // 0 se 1; voice bajte waqt gaana khud dheema ho jata hai
  },

  rsvp: {
    enabled: true,
    whatsapp: '923214440199',            // jawab is WhatsApp number par jayega (country code ke saath, + ke baghair)
    endpoint: ''                         // agar aapka server hai: '/api/rsvp' (JSON POST hoga). Khaali ho to WhatsApp use hoga
  }
};

