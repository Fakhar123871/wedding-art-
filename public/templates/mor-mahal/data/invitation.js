/*
  Mor Mahal invitation data.
  Edit this file to personalise the invitation content.
*/
window.INVITATION = {
  occasion: "Wedding",
  couple: {
    groom: "Zayan",
    bride: "Abira",
    groomFull: "Zayan Mehmood",
    brideFull: "Abira Ahmed",
    brideFirst: false
  },
  hosts: {
    line: "Mr. & Mrs. Farooq Ahmed",
    relation: "daughter"
  },
  families: {
    groom: { parents: "Mr. & Mrs. Mehmood", city: "Lahore" },
    bride: { parents: "Mr. & Mrs. Farooq Ahmed", city: "Lahore" }
  },
  message: "request the pleasure of your gracious presence at the wedding ceremony of their beloved daughter",
  bismillah: true,
  mainDate: "2027-02-25",
  events: [
    {
      kind: "Mehndi",
      date: "2027-02-24",
      venue: "The Mehmood Family Lawn",
      address: "House 14, Street 3, Model Town, Lahore",
      map: "https://maps.google.com/?q=House+14+Street+3+Model+Town+Lahore",
      dress: "",
      schedule: [
        { time: "19:00", label: "Arrival" },
        { time: "21:00", label: "Rasm-e-hina" },
        { time: "22:00", label: "Dinner" }
      ]
    },
    {
      kind: "Baraat",
      date: "2027-02-25",
      venue: "Noor Mahal Banquet",
      address: "Main Boulevard, Gulberg, Lahore",
      map: "https://maps.google.com/?q=Noor+Mahal+Banquet+Gulberg+Lahore",
      dress: "",
      schedule: [
        { time: "19:30", label: "Arrival of the Baraat" },
        { time: "20:30", label: "Nikkah" },
        { time: "22:00", label: "Dinner" },
        { time: "23:30", label: "Rukhsati" }
      ]
    },
    {
      kind: "Walima",
      date: "2027-02-26",
      venue: "Crystal Hall",
      address: "Upper Mall, Lahore",
      map: "https://maps.google.com/?q=Crystal+Hall+Upper+Mall+Lahore",
      dress: "",
      schedule: [
        { time: "20:00", label: "Arrival" },
        { time: "21:30", label: "Dinner" }
      ]
    }
  ],
  contacts: [
    { name: "Rashid Mehmood", phone: "0300 1234567", whatsapp: "923001234567" },
    { name: "Farooq Ahmed", phone: "0321 7654321", whatsapp: "923217654321" }
  ],
  dua: "May Allah bless you both.",
  audio: {
    song: "/audio/golden-hour.wav",
    songStart: 0,
    songVolume: 0.55,
    voice: "",
    voiceFrom: "The family",
    voiceAutoPlay: false
  },
  rsvp: { enabled: true, whatsapp: "", endpoint: "" },
  wishes: { enabled: true, whatsapp: "", endpoint: "" }
};
