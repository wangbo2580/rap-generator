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

export const lyricsThenAudioAnswer = [
  "How do free lyrics and paid audio work?",
  "Free use is 1 complete lyric project per day and 5 verse rewrites per day, with no payment card. A full MP3 costs 100 Studio Credits. That render includes generated vocals, a beat, a mix, private playback, and a download. Reserved credits are returned when the provider fails, a safety check blocks the request, or the finished asset cannot be delivered. The Starter Pack is $4.99 once for 600 credits, about 6 tracks, and those credits stay valid for 12 months. Pro is $8.99 per month for 1,200 credits, about 12 tracks. Monthly credits do not roll over.",
] as const;

export const boundaryAnswer = [
  "What stays outside this rap tool?",
  "Rap Generator writes original rap lyrics and, after you approve them, a rap MP3. Voice cloning, artist impersonation, and continuing copyrighted lyrics are unavailable. The service is for people 18 or older. Beats alone, covers, mashups, voice changes, and non-rap songs are outside this tool.",
] as const;

