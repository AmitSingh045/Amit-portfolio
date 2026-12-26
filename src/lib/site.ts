const configured = process.env.NEXT_PUBLIC_SITE_URL;
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site, without a trailing slash. */
export const siteUrl = (configured || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");

export const siteTitle = "Amit Kumar Singh, Java Backend Developer";
export const siteDescription =
  "Computer science student at SOA University (ITER), focused on Java backend development. Four full Django apps built. Open to internships, graduating 2028.";
