import type { PricingPlan } from "@/types";

export const pricingPlans: PricingPlan[] = [
  {
    id: "preview",
    name: "Free Preview",
    price: 0,
    suffix: "forever",
    description: "Explore every design and make it yours before you spend a thing.",
    features: [
      "Browse all invitation designs",
      "Full animated previews",
      "Customise text, colours and music",
      "Save one draft to your account",
      "Watermarked preview sharing",
    ],
    cta: "Start exploring",
  },
  {
    id: "premium",
    name: "Premium Invitation",
    price: 49,
    suffix: "per invitation",
    description: "One design, unlocked forever — with every detail exactly as you imagined it.",
    features: [
      "Everything in Free Preview",
      "Unlimited drafts & edits",
      "Remove all watermarks",
      "Download high-resolution invitation",
      "Share your personal invitation link",
      "Reopen and edit purchased designs",
      "Choice of licensed music",
    ],
    cta: "Choose a design",
    highlighted: true,
  },
  {
    id: "custom",
    name: "Custom Invitation",
    price: 149,
    suffix: "per invitation",
    description: "A bespoke commission with our studio, from first sketch to final animation.",
    features: [
      "Everything in Premium",
      "Bespoke illustration & monogram",
      "Custom motion design",
      "Two rounds of studio revisions",
      "Personal art director consultation",
      "Matching stationery suite",
    ],
    cta: "Request a commission",
  },
];

export const pricingFaqs = [
  {
    q: "Can I really customise before paying?",
    a: "Yes. Every design opens in the full editor for free. Change the names, wording, typography, colours and music, then preview the finished invitation. You only pay when you are ready to unlock the high-resolution download.",
  },
  {
    q: "What exactly do I receive after purchase?",
    a: "You receive an unlocked, watermark-free digital invitation, a personal sharing link to send to guests, and permanent access from your dashboard. You can return and edit your invitation at any time.",
  },
  {
    q: "Does the price change per design?",
    a: "Each design has its own price — designs range from $24 to $62. The price shown on a design is the one-time price for that invitation. There are no subscriptions or hidden fees.",
  },
  {
    q: "Can I use my invitation for more than one event?",
    a: "Each purchase covers one event and one invitation design. If you are celebrating across several days — a Mehndi, Nikkah and Walima, for example — you can purchase each design separately or ask us about our celebration suite pricing.",
  },
  {
    q: "What is your refund policy?",
    a: "Because invitations are digital and delivered instantly, purchases are generally non-refundable. If something is not right, contact us within 48 hours and our studio will do everything we can to make it beautiful.",
  },
];

export const comparisonFeatures = [
  { label: "Browse the full design gallery", preview: true, premium: true, custom: true },
  { label: "Animated invitation previews", preview: true, premium: true, custom: true },
  { label: "Invitation editor & text customisation", preview: true, premium: true, custom: true },
  { label: "Save drafts", preview: "1 draft", premium: "Unlimited", custom: "Unlimited" },
  { label: "Remove watermark", preview: false, premium: true, custom: true },
  { label: "Download high-resolution invitation", preview: false, premium: true, custom: true },
  { label: "Personal sharing link", preview: false, premium: true, custom: true },
  { label: "Reopen purchased designs", preview: false, premium: true, custom: true },
  { label: "Bespoke illustration & motion", preview: false, premium: false, custom: true },
];
