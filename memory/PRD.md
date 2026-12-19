# HealthCoCare — PRD

## Original problem statement
Build a landing page: I am launching HealthCoCare, a medical tourism company helping international patients receive medical treatment in India.
I need a complete startup package, including: Professional medical tourism website; Treatment and hospital information pages; International patient enquiry form and WhatsApp integration; Basic SEO and Google Analytics; Initial patient lead generation setup; Guidance on Google Ads and social media marketing.
Target markets: Bangladesh, Nepal, Myanmar, Africa and Gulf countries, Canada, Australia and USA.
Asked for fixed-price package, inclusions, marketing charges, timeline, portfolio. Prefers to start within budget and scale marketing once enquiries begin. Logo attached.

## Architecture
- React (CRA) + Tailwind + shadcn, framer-motion, lenis, react-helmet-async
- FastAPI + MongoDB; JWT cookie auth for single seeded admin (no public sign-up)
- Content in frontend/src/data/content.js (WhatsApp number, treatments, hospitals, steps, FAQ)
- GA4 via REACT_APP_GA_ID (empty = off); events: page_view, generate_lead, whatsapp_click

## Personas
- International patient / family member seeking treatment in India
- HealthCoCare team managing leads

## Core requirements
Website, treatment pages, hospital page, how-it-works/visa page, enquiry form + WhatsApp, SEO, GA, lead dashboard, marketing guidance.

## Implemented (2026-12-09)
- Home: kinetic masked hero, 3D tilt + parallax arch image, rotating badge, country marquee, specialities list, bento, 6 steps, hospitals, FAQ, enquiry
- /treatments, /treatments/:id (8), /hospitals (example hospitals, marked), /how-it-works, /contact
- Enquiry form -> MongoDB, success state with prefilled WhatsApp message; floating WhatsApp button
- /admin: login, leads table, search/filter, status update, CSV export, patient WhatsApp link, Growth guide tab
- SEO: per-route titles, static head, JSON-LD (MedicalBusiness), robots.txt, llms.txt, favicon

## Brand update (2026-12-09)
- Applied HealthCoCare Brand Identity kit: tokens (navy #044a86, teal #0a9a98/#077a78, teal-soft, care-red, flight-gold, surface/surface-alt, ink), Poppins headings + Inter body, 12px/20px radii, navy-tinted shadows
- Full logo (never cropped, min 280px, on white) in header, footer, admin; compact sticky bar without logo
- Light hero with navy headline, tagline lockup with teal rules, Location Pill device, gold flight-path line
- Buttons: primary navy "Get a free estimate", secondary teal-strong WhatsApp; surgery images replaced with consultation imagery
- Pending from kit: English + Arabic bilingual pages for GCC

## Placeholders / pending
- WhatsApp number (content.js WHATSAPP_NUMBER), email, GA ID, real partner hospitals
- Canonical, og:url, og:image, sitemap.xml pending production domain

## Backlog
- P1: Email alert per new enquiry; medical report upload
- P1: Country landing pages; local-language pages (Bengali, Nepali, Arabic, French)
- P2: Patient stories/testimonials (real only), blog for SEO

## Portal update (2026-12-19)
- Client references: vaidam.com, medsurgeindia.com (healthorioles.com did not load). Direction: medical travel portal.
- Home: site search + short enquiry form (with report upload and consent) in the hero, treatment costs, doctors, medical visa section, extra FAQs
- New pages: /hospitals (filters: search, city, speciality, accreditation), /doctors (search, speciality, hospital), /costs (by speciality), /search
- Treatment pages show their prices, doctors and hospitals
- Data: frontend/src/config/directory.js (placeholders); backend /api/directory/{hospitals|doctors|costs} with admin CRUD and a Directory tab in /admin; site uses the dashboard list once it has a published entry
- Contact form prefilled from ?treatment=&hospital=&doctor= links
