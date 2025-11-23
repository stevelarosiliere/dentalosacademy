export const PAYMENT_FREQUENCIES = ["monthly", "yearly"]

export const PRICING_TIERS = [
  {
    id: "free",
    name: "Free",
    price: {
      monthly: "Free",
      yearly: "Not Available",
    },
    description: "For hobbyists and personal projects",
    features: [
      "200 monthly tokens for video cloning",
      "Basic voice cloning",
      "Standard video templates",
      "Basic analytics",
    ],
    cta: "Get Started",
  },
  {
    id: "pro",
    name: "Pro",
    price: {
      monthly: 40,
      yearly: "Not Available",
    },
    description: "For content creators and small teams",
    features: [
      "5 voice clones",
      "5,000 video character tokens",
      "10,000 text to speech tokens",
      "YouTube analytics tracker",
      "Access to play in creator games",
      "Access to creator academy",
      "Early access to new features",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: {
      monthly: 99,
      yearly: "Not Available",
    },
    description: "For large organizations and agencies",
    features: [
      "Everything in Pro",
      "Custom voice models",
      "20,000 video cloning tokens",
      "100,000 text to speech tokens",
      "Access to creator academy",
      "Access to play in creator games",
    ],
    cta: "Contact Us",
    highlighted: true,
  },
]