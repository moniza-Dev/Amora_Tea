// Static info pages. Placeholder copy: have it reviewed before launch (especially shipping, returns, terms, privacy).
// Note: /account is NOT listed here on purpose. It has its own real page (app/account/page.tsx).
export interface InfoPage { title: string; intro: string; sections: { h: string; p: string }[] }

export const INFO_PAGES: Record<string, InfoPage> = {
  faqs: {
    title: "FAQs", intro: "Quick answers to common questions.",
    sections: [
      { h: "How do I brew my tea?", p: "Every product page lists the best water temperature and steeping time for that tea." },
      { h: "Are your teas organic?", p: "We choose organic and natural teas. Check each product page for ingredients." },
      { h: "Which payment methods do you accept?", p: "You can pay with Cash on Delivery, or with ABA KHQR: scan the QR code, then send us the receipt on Telegram." },
      { h: "Do you deliver outside Phnom Penh?", p: "Yes, we deliver across Cambodia. Delivery fees are on the Shipping Policy page." },
    ],
  },
  "shipping-policy": {
    title: "Shipping Policy", intro: "How and when your order reaches you.",
    sections: [
      { h: "Free shipping", p: "Orders of $39 or more ship free, anywhere in Cambodia." },
      { h: "Delivery fees", p: "Under $39, delivery is $2.00 in Phnom Penh and $2.50 to the provinces." },
    ],
  },
  returns: {
    title: "Return & Refund", intro: "Not happy? Let us know.",
    sections: [
      { h: "Returns", p: "Contact us if there is a problem with your order. Final return terms will be added before launch." },
      { h: "Refunds", p: "Approved refunds go back to your original payment method." },
    ],
  },
  terms: { title: "Terms & Conditions", intro: "Draft terms.", sections: [{ h: "Use of this site", p: "Final terms will be added before launch." }] },
  privacy: { title: "Privacy Policy", intro: "How we treat your data.", sections: [{ h: "Your data", p: "We store only what we need to serve you, such as your email for the newsletter. The final policy will be added before launch." }] },
  track: { title: "Track Order", intro: "Check the status of your orders.", sections: [{ h: "Where to look", p: "Sign in to My Account to see each of your orders and its status: pending, confirmed, shipped or delivered." }] },
};