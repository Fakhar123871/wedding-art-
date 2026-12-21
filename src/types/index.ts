export type FontFamily =
  | "cormorant"
  | "playfair"
  | "italiana"
  | "cinzel"
  | "jost"
  | "great-vibes";

export type TemplateVariant =
  | "arch"
  | "garden"
  | "mughal"
  | "editorial"
  | "traditional"
  | "noir"
  | "watercolor"
  | "minimal"
  | "pastel";

export type Texture = "grain" | "linen" | "jali" | "wash" | "none";

export type InvitationTheme = {
  background: string;
  ink: string;
  accent: string;
  muted: string;
  line: string;
  variant: TemplateVariant;
  texture: Texture;
  headingFont: FontFamily;
  bodyFont: FontFamily;
};

export type InvitationContent = {
  eyebrow: string;
  bride: string;
  groom: string;
  eventTitle: string;
  date: string;
  dateISO: string;
  time: string;
  venue: string;
  address: string;
  family: string;
  message: string;
  monogram: string;
};

export type Template = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  style: string;
  description: string;
  price: number;
  compareAt?: number;
  featured: boolean;
  premium: boolean;
  bestseller?: boolean;
  isNew?: boolean;
  rating: number;
  reviewCount: number;
  sales: number;
  createdAt: string;
  audio: string;
  content: InvitationContent;
  theme: InvitationTheme;
};

export type Category = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  background: string;
  ink: string;
  accent: string;
  symbol: string;
  image?: string;
  count?: number;
};

export type CanvasElementType = "text" | "image" | "ornament" | "shape" | "icon";

export type CanvasElement = {
  id: string;
  type: CanvasElementType;
  role?: string;
  content?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  rotation: number;
  opacity: number;
  z: number;
  fontSize: number;
  fontFamily: FontFamily;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  letterSpacing: number;
  lineHeight: number;
  color: string;
  textAlign: "left" | "center" | "right";
  shape?: "line" | "rectangle" | "circle" | "arch";
  src?: string;
  icon?: string;
  hidden?: boolean;
};

export type CanvasState = {
  background: string;
  ink: string;
  accent: string;
  muted: string;
  texture: Texture;
  variant: TemplateVariant;
  elements: CanvasElement[];
};

export type Draft = {
  id: string;
  templateId: string;
  name: string;
  updatedAt: string;
  canvas: CanvasState;
  musicId: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  joined: string;
  avatar?: string;
  plan?: "free" | "premium";
};

export type Purchase = {
  id: string;
  templateId: string;
  orderId: string;
  purchasedAt: string;
  amount: number;
  plan: "premium" | "custom";
};

export type Order = {
  id: string;
  customer: string;
  email: string;
  template: string;
  templateId: string;
  amount: number;
  status: "Paid" | "Pending" | "Refunded" | "Failed";
  method: "Card" | "PayPal" | "Apple Pay";
  date: string;
};

export type Toast = {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
};

export type MusicTrack = {
  id: string;
  title: string;
  mood: string;
  duration: string;
  src: string;
  genre: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  event: string;
  location: string;
  rating: number;
  initials: string;
};

export type PricingPlan = {
  id: string;
  name: string;
  price: number;
  suffix: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
};
