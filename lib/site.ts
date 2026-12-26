// Set SITE_URL to the public origin before building on a custom host.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const fallback = process.env.NODE_ENV === "development" ? "http://localhost:3000" : "http://localhost:4173";
export const site = new URL(process.env.SITE_URL || (vercelDomain ? "https://" + vercelDomain : fallback));
