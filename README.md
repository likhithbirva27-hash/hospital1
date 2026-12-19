# HealthCoCare website — handover guide

Bilingual (English + Arabic) medical-tourism website for HealthCoCare, built with React. The enquiry form emails each enquiry (with any uploaded reports) to your team. An optional lead dashboard works when the backend is installed.

---

## 1. Fill in your details (before going live)

| What | Where |
|---|---|
| Domain, WhatsApp, phone, email, office address, hours, licence no., trust numbers, Google Analytics ID, Google Maps embed, social links, partner hospitals, case managers | **`frontend/src/config/site.js`** (the one file for all public details) |
| SMTP / email settings for **shared hosting** | `frontend/public/mail/config.php` |
| SMTP / email settings for **VPS with backend** | `backend/.env` (`SMTP_*`, `ENQUIRY_TO`) |
| Partner hospitals, doctors and treatment costs | **`frontend/src/config/directory.js`** (or the dashboard's **Directory** tab on a VPS, see below) |
| Partner hospital logos | put files in `frontend/public/images/partners/` and set `logo: "/images/partners/name.png"` in `directory.js` |
| Doctor photos | put files in `frontend/public/images/doctors/` and set `photo` in `directory.js` (only with the doctor's written consent) |
| Case manager photos | `frontend/public/images/team/` and set `photo` in `site.js` |

Everything shown in **[square brackets]** on the site is a placeholder. Search the site for `[` before launch.

- **WhatsApp:** set `whatsapp` to digits only in international format (e.g. `9715XXXXXXXX`). Until it is set, every WhatsApp button opens the Contact page instead, so no button is broken.
- **Partner hospitals:** list only hospitals with a signed agreement. The site says so on the Hospitals page.
- **Patient stories:** publish only with written consent.

### Hospitals, doctors and treatment costs
The site has a hospital directory (`/hospitals`), a doctor directory (`/doctors`), a treatment costs page (`/costs`) and a site search (`/search`). Each treatment page also shows its prices, doctors and hospitals.
- The starter lists are in `frontend/src/config/directory.js`. Every entry is a placeholder in [square brackets].
- List only hospitals with a signed agreement, only doctors who agreed in writing to be listed, and only "from" prices the hospital confirmed in writing.
- `speciality` / `specialities` use the treatment ids: `cardiac`, `orthopaedics`, `oncology`, `fertility`, `transplant`, `neuro`, `cosmetic`, `dental`.
- With the backend (Option B), the team can add, edit, hide and delete entries in `/admin` → **Directory**. As soon as a list (hospitals, doctors or costs) has one published entry there, the website shows the dashboard list for it instead of `directory.js`. Doctors are linked to hospitals by the hospital's id, so add hospitals in the dashboard before their doctors.

### Text and translations
- English copy: `frontend/src/i18n/en.js`
- Arabic copy: `frontend/src/i18n/ar.js` — **DRAFT: the Arabic text was machine-assisted and must be reviewed by a native Arabic speaker before launch.**
- Privacy policy and Terms of use (both languages) are **placeholder text for legal review** (in the same files, under `legal`).

---

## 2. Option A — Shared hosting (cPanel / Apache + PHP, no database)

Requirements: PHP 7.4+ with the `openssl` extension (standard on most hosts). Node.js 18+ and Yarn on **your computer** to build.

1. In `frontend/src/config/site.js` set `url` to your domain and `enquiryMode: "php"`.
2. Fill in `frontend/public/mail/config.php` with your mailbox SMTP details (from your hosting control panel → Email Accounts → Connect devices). Set `to_email` to the address that should receive enquiries.
3. Build:
   ```bash
   cd frontend
   yarn install
   node scripts/generate-sitemap.js   # writes sitemap.xml + robots.txt for your domain
   yarn build
   ```
4. Upload **the contents of `frontend/build/`** (including the hidden `.htaccess` files and the `mail/` folder) to `public_html/`.
5. Visit `https://your-domain.com/contact`, send a test enquiry with a PDF attached, and check the inbox.

Notes:
- `.htaccess` makes deep links such as `/ar/about` work and blocks web access to `mail/config.php`.
- `mail/.user.ini` raises the upload limit to 10 MB per file. If your host ignores it, set `upload_max_filesize = 10M` and `post_max_size = 60M` in cPanel → MultiPHP INI Editor.
- The lead dashboard (`/admin`) is not available on shared hosting; it shows a short notice instead.
- Remove the two `emergent` script tags at the bottom/top of `frontend/public/index.html` (the `emergent-main.js` script and the `posthog` block); they belong to the build platform.

---

## 3. Option B — VPS with the backend (saves leads + lead dashboard)

Requirements: Ubuntu 22.04+, Python 3.11, MongoDB 6+, Node.js 18+, Nginx.

1. **Backend**
   ```bash
   cd backend
   python3 -m venv .venv && . .venv/bin/activate
   pip install -r requirements.txt
   ```
   Set `backend/.env`:
   ```
   MONGO_URL="mongodb://localhost:27017"
   DB_NAME="healthcocare"
   CORS_ORIGINS="https://your-domain.com"
   JWT_SECRET="<long random string>"
   ADMIN_EMAIL="you@your-domain.com"
   ADMIN_PASSWORD="<strong password>"
   SMTP_HOST="mail.your-domain.com"
   SMTP_PORT="587"
   SMTP_SECURITY="starttls"      # or "ssl" for port 465
   SMTP_USER="enquiries@your-domain.com"
   SMTP_PASSWORD="..."
   SMTP_FROM="enquiries@your-domain.com"
   ENQUIRY_TO="team@your-domain.com"
   ```
   Run it as a service (systemd) with:
   `uvicorn server:app --host 127.0.0.1 --port 8001`
   The admin account is created on first start from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

2. **Frontend**
   ```bash
   cd frontend
   echo "REACT_APP_BACKEND_URL=https://your-domain.com" > .env
   yarn install && node scripts/generate-sitemap.js && yarn build
   ```
   Keep `enquiryMode: "auto"` (or `"backend"`) in `site.js`.

3. **Nginx**
   ```nginx
   server {
     server_name your-domain.com;
     root /var/www/healthcocare/frontend/build;
     client_max_body_size 60m;
     location /api/ { proxy_pass http://127.0.0.1:8001; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; }
     location / { try_files $uri /index.html; }
   }
   ```
   Add HTTPS with `certbot --nginx`.

4. Log in at `https://your-domain.com/admin` to see enquiries, change their status, download attached reports and export CSV. Each lead shows whether its email notification was sent.

---

## 4. SEO checklist
- `site.js → url` drives canonical URLs, hreflang (en / ar), Open Graph URLs and the JSON-LD business data.
- Run `node scripts/generate-sitemap.js` after changing the domain; submit `https://your-domain.com/sitemap.xml` in Google Search Console.
- Social preview image: `frontend/public/og-image.jpg` (1200×630).
- Google Analytics: set `gaId` in `site.js`. Events tracked: `page_view`, `generate_lead`, `whatsapp_click`.

## 5. Accessibility and motion
Content never depends on scroll animations; only light fades are used, and they switch off for visitors who choose "reduce motion" on their device (smooth scrolling is disabled too).
