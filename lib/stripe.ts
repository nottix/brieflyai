import Stripe from "stripe";

let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-04-22.dahlia" });
  }
  return _stripe;
}

export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return getStripe()[prop as keyof Stripe];
  },
});

export const PLANS = {
  free: {
    name: "Free",
    briefsPerMonth: 3,
    priceId: null,
  },
  pro: {
    name: "Pro",
    briefsPerMonth: Infinity,
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    price: 29,
  },
} as const;
