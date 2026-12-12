export const SITE = {
  name: "Amora-Tea",
  tagline: "Pure Taste · Better Living",
  coupon: "AMORATEA",
  // Portfolio demo: shows a "no real payments" notice and uses sample payment details. Set to false for a real shop.
  demo: true,
  // Read from a low-res design: confirm both values before Phase 4 shipping rules.
  freeShippingAboveUSD: 39,
  address: "123 Chroy Chongva, Phnom Penh, Cambodia",
  phone: "+855 10 369 158",
  email: "hello@amoratea.com",
  hours: "Mon-Sat: 9:00 AM - 7:00 PM",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/", handle: "@amoratea.demo" },
    // IMPORTANT: replace amoratea_demo (here and in payment.proofTo below) with a Telegram username that belongs to YOU,
    // ideally a separate shop account or channel. Until then, order messages go to whoever owns that name.
    { label: "Telegram", href: "https://t.me/amoratea_demo", handle: "@amoratea_demo" },
    { label: "Facebook", href: "https://www.facebook.com/", handle: "amoratea.demo" },
    { label: "Messenger", href: "https://www.messenger.com/", handle: "amoratea.demo" },
  ],
  // Sample payment details for the portfolio demo (the QR image in /public/payments is a sample too, not a real bank code).
  payment: {
    accountName: "DEMO STORE",
    bank: "Demo Bank",
    khr: "000 000 002",
    usd: "000 000 001",
    qr: "/payments/aba-khqr.png",
    qrFull: "/payments/aba-khqr-full.png",
    proofTo: "https://t.me/amoratea_demo",
  },
} as const;

// Brand photography slots. Set to a /public path (e.g. "/images/hero.jpg") once photos are uploaded.
export const IMAGES: { hero: string | null; garden: string | null } = { hero: null, garden: null };

export const NAV = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", menu: "shop" },
  { label: "Tea Collections", href: "/collections", menu: "collections" },
  { label: "Gifts & Sets", href: "/gifts" },
  { label: "Our Story", href: "/our-story" },
  { label: "Blogs", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
] as const;