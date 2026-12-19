import { useSearchParams } from "react-router-dom";
import { Phone, Mail, Clock3, MapPin } from "lucide-react";
import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { EnquirySection } from "../components/home/Blocks";
import { WaAnchor, WaIcon } from "../components/site/WhatsAppFab";
import { BTN_SECONDARY } from "../components/site/brand";
import { useT } from "../i18n";
import { SITE, telLink, mailLink } from "../config/site";
import en from "../i18n/en";

const Line = ({ icon: Icon, label, value, href, testId }) => (
  <li className="flex items-start gap-4 border-t border-[var(--line)] py-4" data-testid={testId}>
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--teal-soft)] text-[var(--teal-strong)]"><Icon className="h-5 w-5" /></span>
    <span>
      <span className="block text-[13px] font-semibold text-[var(--ink-muted)]">{label}</span>
      {href ? <a href={href} className="font-semibold text-[var(--navy)] hover:text-[var(--teal-strong)]"><bdi>{value}</bdi></a> : <span className="font-semibold text-[var(--navy)]"><bdi>{value}</bdi></span>}
    </span>
  </li>
);

const ContactCard = () => {
  const t = useT();
  const c = t.contactPage;
  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-7 shadow-[var(--shadow-raised)]" data-testid="contact-card">
      <h2 className="font-display text-2xl text-[var(--navy)]">{c.cardTitle}</h2>
      <WaAnchor location="contact_card" testId="contact-whatsapp-button" className={`mt-5 w-full ${BTN_SECONDARY}`}><WaIcon className="h-5 w-5" /> {t.wa.chat}</WaAnchor>
      <ul className="mt-5">
        <Line icon={Phone} label={c.call} value={SITE.phoneDisplay} href={telLink()} testId="contact-phone" />
        <Line icon={Mail} label={c.email} value={SITE.emailDisplay} href={mailLink()} testId="contact-email" />
        <Line icon={Clock3} label={c.hours} value={SITE.hours[t.lang]} testId="contact-hours" />
      </ul>
    </div>
  );
};

const OfficeCard = () => {
  const t = useT();
  const c = t.contactPage;
  return (
    <section className="px-6 py-20 sm:py-24" data-testid="office-section">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-12">
        <div className="rounded-[20px] border border-[var(--line)] bg-white p-7 shadow-[var(--shadow-card)] lg:col-span-4" data-testid="office-card">
          <h2 className="font-display text-2xl text-[var(--navy)]">{c.officeTitle}</h2>
          <p className="mt-5 flex items-start gap-3 text-base text-[var(--ink)]"><MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--teal-strong)]" />{SITE.address[t.lang]}</p>
          <p className="mt-3 flex items-start gap-3 text-base text-[var(--ink)]"><Clock3 className="mt-1 h-5 w-5 shrink-0 text-[var(--teal-strong)]" />{SITE.hours[t.lang]}</p>
          <p className="mt-3 text-sm text-[var(--ink-muted)]">{t.footer.licence}: <bdi>{SITE.licenceNo}</bdi></p>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-[var(--line)] lg:col-span-8" data-testid="office-map">
          {SITE.mapEmbedUrl
            ? <iframe title={c.officeTitle} src={SITE.mapEmbedUrl} className="h-[340px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            : <div className="grid h-[340px] place-items-center bg-[var(--surface-alt)] p-6 text-center text-sm font-semibold text-[var(--ink-muted)]"><span className="flex flex-col items-center gap-3"><MapPin className="h-10 w-10" />{c.map}</span></div>}
        </div>
      </div>
    </section>
  );
};

export default function Contact() {
  const t = useT();
  const pg = t.pages.contact;
  // Links from hospital, doctor and cost cards pre-fill the form: ?treatment=<id>&hospital=<name>&doctor=<name>
  const [params] = useSearchParams();
  const treatmentId = params.get("treatment") || "";
  const treatment = en.treatments[treatmentId] ? en.treatments[treatmentId].name : "";
  const hospital = (params.get("hospital") || "").slice(0, 120);
  const doctor = (params.get("doctor") || "").slice(0, 120);
  const message = doctor ? t.form.prefillDoctor(doctor) : hospital ? t.form.prefillHospital(hospital) : "";
  return (
    <>
      <Seo title={pg.seoTitle} description={pg.seoDesc} path="/contact" />
      <PageHero testId="contact-hero" eyebrow={pg.eyebrow} title={pg.title} accent={pg.accent} intro={pg.intro} aside={<ContactCard />} />
      <OfficeCard />
      <EnquirySection key={`${treatment}|${message}`} defaultTreatment={treatment} defaultMessage={message} />
    </>
  );
}
