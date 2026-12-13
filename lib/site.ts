const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
const digits = rawWhatsApp.replace(/\D/g, "");
const localNumber = digits.length > 10 ? digits.slice(-10) : digits;

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
  /\/+$/,
  ""
);

const googleBusinessUrl =
  process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL?.trim() || "";

export const site = {
  name: "Empire Drop Taxi",
  shortName: "Empire",
  tagline: "One way. One fair price.",
  description:
    "One-way drop taxis and outstation cabs from Cuddalore, Neyveli and across Tamil Nadu and South India. Transparent fares, verified drivers, and payment after the trip.",
  url: siteUrl,
  email: "support@empiredroptaxi.in",
  whatsapp: digits,
  googleBusinessUrl,
  get whatsappHref() {
    return digits ? `https://wa.me/${digits}` : "/contact";
  },
  get phoneHref() {
    return localNumber.length === 10 ? `tel:+91${localNumber}` : "/contact";
  },
  get phoneDisplay() {
    return localNumber.length === 10
      ? `+91 ${localNumber.slice(0, 5)} ${localNumber.slice(5)}`
      : "";
  },
} as const;

/** Build a WhatsApp deep link with an optional prefilled message. */
export function whatsappLink(message?: string) {
  if (!site.whatsapp) return "/contact";
  if (!message) return site.whatsappHref;
  return `${site.whatsappHref}?text=${encodeURIComponent(message)}`;
}
