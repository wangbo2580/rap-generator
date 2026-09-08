export const PAID_PLANS = {
  starter: {
    key: "starter",
    name: "Starter Pack",
    amountMinor: 499,
    price: "$4.99",
    suffix: " once",
    currency: "USD",
    credits: 600,
    description: "600 Studio Credits for about 6 complete rap renders. Purchased credits expire after 12 months.",
  },
  pro_monthly: {
    key: "pro_monthly",
    name: "Pro Monthly",
    amountMinor: 899,
    price: "$8.99",
    suffix: " / month",
    currency: "USD",
    credits: 1200,
    description: "1,200 Studio Credits each month for about 12 complete rap renders. Monthly credits do not roll over.",
  },
} as const;

export type CheckoutPlan = keyof typeof PAID_PLANS;

