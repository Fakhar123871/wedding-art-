export type EngagementTemplate = {
  id: string;
  title: string;
  category: string;
  image: string;
  alt: string;
};

export const engagementTemplates: EngagementTemplate[] = [
  {
    id: "blush-ring",
    title: "Blush Ring",
    category: "Engagement",
    image: "/engagement/templates/05-blush-ring.webp",
    alt: "Blush and gold engagement invitation template with a ring box",
  },
  {
    id: "noor-mehrab",
    title: "Noor Mehrab",
    category: "Nikah",
    image: "/engagement/templates/01-noor-mehrab.webp",
    alt: "Noor Mehrab nikah invitation template with a gold mehrab arch",
  },
  {
    id: "shahi-maroon",
    title: "Shahi Maroon",
    category: "Barat",
    image: "/engagement/templates/02-shahi-maroon.webp",
    alt: "Shahi Maroon barat invitation template",
  },
  {
    id: "zamarud",
    title: "Zamarud",
    category: "Walima",
    image: "/engagement/templates/03-zamarud.webp",
    alt: "Zamarud walima invitation template with emerald and gold",
  },
  {
    id: "genda-phool",
    title: "Genda Phool",
    category: "Mehndi",
    image: "/engagement/templates/04-genda-phool.webp",
    alt: "Genda Phool mehndi and mayun invitation template with marigolds",
  },
  {
    id: "chand-tara",
    title: "Chand Tara",
    category: "Aqiqa",
    image: "/engagement/templates/06-chand-tara.webp",
    alt: "Chand Tara aqiqa invitation template",
  },
  {
    id: "gulnar",
    title: "Gulnar",
    category: "Birthday",
    image: "/engagement/templates/07-gulnar.webp",
    alt: "Gulnar birthday invitation template",
  },
  {
    id: "ameen-qalam",
    title: "Ameen Qalam",
    category: "Bismillah",
    image: "/engagement/templates/08-ameen-qalam.webp",
    alt: "Ameen Qalam bismillah invitation template",
  },
  {
    id: "sukoon",
    title: "Sukoon",
    category: "Quran Khwani",
    image: "/engagement/templates/09-sukoon.webp",
    alt: "Sukoon Quran Khwani invitation template",
  },
  {
    id: "teen-din",
    title: "Teen Din",
    category: "Full Wedding",
    image: "/engagement/templates/10-teen-din.webp",
    alt: "Teen Din full wedding invitation template",
  },
  {
    id: "sage-arch",
    title: "Sage Arch",
    category: "Nikah",
    image: "/engagement/templates/11-sage-arch.webp",
    alt: "Sage Arch modern nikah invitation template",
  },
  {
    id: "noir-gold",
    title: "Noir Gold",
    category: "Nikah",
    image: "/engagement/templates/12-noir-gold.webp",
    alt: "Noir Gold modern nikah invitation template",
  },
  {
    id: "wine-monogram",
    title: "Wine Monogram",
    category: "Barat",
    image: "/engagement/templates/13-wine-monogram.webp",
    alt: "Wine Monogram modern barat invitation template",
  },
  {
    id: "editorial",
    title: "Editorial",
    category: "Barat",
    image: "/engagement/templates/14-editorial.webp",
    alt: "Editorial modern barat invitation template",
  },
  {
    id: "emerald-glass",
    title: "Emerald Glass",
    category: "Walima",
    image: "/engagement/templates/15-emerald-glass.webp",
    alt: "Emerald Glass modern walima invitation template",
  },
  {
    id: "arch-trio",
    title: "Arch Trio",
    category: "Walima",
    image: "/engagement/templates/16-arch-trio.webp",
    alt: "Arch Trio modern walima invitation template",
  },
  {
    id: "marigold",
    title: "Marigold",
    category: "Mehndi",
    image: "/engagement/templates/17-marigold.webp",
    alt: "Marigold modern mehndi invitation template",
  },
  {
    id: "pop-gradient",
    title: "Pop Gradient",
    category: "Mehndi",
    image: "/engagement/templates/18-pop-gradient.webp",
    alt: "Pop Gradient modern mehndi invitation template",
  },
];

export const engagementCategories = Array.from(new Set(engagementTemplates.map((template) => template.category)));
