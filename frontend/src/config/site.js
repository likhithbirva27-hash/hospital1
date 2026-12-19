// =====================================================================
// HealthCoCare — SITE CONFIG (the one file to fill in before launch)
// Everything in [square brackets] is a placeholder. Replace it with real
// details. Leave a value empty ("") if you don't have it yet.
// SMTP / email-sending settings are server-side only (see README):
//   - shared hosting: public/mail/config.php
//   - VPS with backend: backend/.env
// =====================================================================

export const SITE = {
  // Your live website address, no trailing slash (used for canonical URLs, sitemap, social previews)
  url: "https://YOUR-DOMAIN.com",
  name: "HealthCoCare",

  // WhatsApp number in international format, DIGITS ONLY (e.g. 9715XXXXXXXX). Used by every WhatsApp button.
  whatsapp: "",
  whatsappDisplay: "[WhatsApp number]",

  // Phone number for "Call us" — digits with + for the link, and how it should look on the page
  phone: "",
  phoneDisplay: "[Phone number]",

  // Public contact email shown on the site
  email: "",
  emailDisplay: "[Email address]",

  address: { en: "[Office address, Dubai, UAE]", ar: "[عنوان المكتب، دبي، الإمارات العربية المتحدة]" },
  hours: { en: "[Office hours, e.g. Sun–Thu 9:00–18:00 GST]", ar: "[ساعات العمل، مثال: الأحد–الخميس 9:00–18:00]" },
  licenceNo: "[Licence no.]",
  licenceCity: { en: "[Dubai, UAE]", ar: "[دبي، الإمارات]" },

  // Trust strip numbers (only publish what you can prove)
  partnerCount: "[12]",
  replyHours: "[24]",
  otherLanguages: { en: "[other languages]", ar: "[لغات أخرى]" },

  // Google Analytics 4 measurement ID, e.g. "G-XXXXXXXXXX". Empty = analytics off.
  gaId: "",

  // Google Maps embed URL (Google Maps → Share → Embed a map → copy the src="..." link). Empty = placeholder box.
  mapEmbedUrl: "",

  // Social links (optional)
  social: { facebook: "", instagram: "", linkedin: "" },

  // How the enquiry form is sent:
  //  "auto"    → uses the FastAPI backend if REACT_APP_BACKEND_URL is set, otherwise the PHP mailer
  //  "php"     → shared hosting: posts to /mail/send.php which emails the enquiry (no database)
  //  "backend" → VPS: posts to the FastAPI backend (saves lead + emails it, enables the admin dashboard)
  enquiryMode: "auto",
  phpEndpoint: "/mail/send.php",

  // Partner hospitals, doctors and treatment costs now live in src/config/directory.js
  // (or in the dashboard's Directory tab when the backend is installed).

  // Case managers shown on the About page. photo = path in /public, e.g. "/images/team/name.jpg"
  team: [
    { name: "[Case manager name]", role: { en: "[Role]", ar: "[المسمى الوظيفي]" }, languages: { en: "[Languages]", ar: "[اللغات]" }, photo: "" },
    { name: "[Case manager name]", role: { en: "[Role]", ar: "[المسمى الوظيفي]" }, languages: { en: "[Languages]", ar: "[اللغات]" }, photo: "" },
    { name: "[Case manager name]", role: { en: "[Role]", ar: "[المسمى الوظيفي]" }, languages: { en: "[Languages]", ar: "[اللغات]" }, photo: "" },
  ],
};

export const LOGO_URL =
  "https://customer-assets-agu9un31.emergentagent.net/job_734b628d-1346-46cc-93d3-c6d87f610086/artifacts/0f6247bba3105abb_WhatsApp%20Image%202026-12-09%20at%204.14.17%20PM.jpeg";

export const hasWhatsApp = () => /^\d{8,15}$/.test(SITE.whatsapp);

// Falls back to the contact page until a WhatsApp number is configured, so no button is ever dead.
export const waLink = (text, prefix = "") =>
  hasWhatsApp() ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : `${prefix}/contact`;

export const telLink = () => (SITE.phone ? `tel:${SITE.phone.replace(/[^\d+]/g, "")}` : null);
export const mailLink = () => (SITE.email ? `mailto:${SITE.email}` : null);
