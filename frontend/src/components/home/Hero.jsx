import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Building2, Clock3, Languages } from "lucide-react";
import { WaAnchor, WaIcon } from "../site/WhatsAppFab";
import { BTN_PRIMARY, BTN_SECONDARY, LocationPill, TaglineRule } from "../site/brand";
import { useT, usePath } from "../../i18n";
import { IMG } from "../../config/media";
import { EnquiryForm } from "../site/EnquiryForm";
import { SiteSearch } from "../portal/Directory";

// Short enquiry form in the hero, as on the reference sites the client chose
const HeroForm = () => {
  const t = useT();
  return (
    <div className="fade-in relative" style={{ animationDelay: "0.15s" }} data-testid="hero-form">
      <div className="rounded-t-[20px] bg-[var(--navy)] px-6 py-5 text-white">
        <h2 className="font-display text-xl leading-snug sm:text-2xl">{t.portal.heroForm.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">{t.portal.heroForm.body}</p>
      </div>
      <div className="[&>form]:rounded-t-none [&>div]:rounded-t-none"><EnquiryForm compact idPrefix="hero-" /></div>
    </div>
  );
};

export const Hero = () => {
  const t = useT();
  const P = usePath();
  return (
    <section className="relative overflow-hidden bg-white px-6 pb-20 pt-12 sm:pt-16" data-testid="home-hero">
      <div className="pointer-events-none absolute inset-y-0 end-0 hidden w-[42%] bg-[var(--surface-alt)] lg:block" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
        <div className="fade-in lg:col-span-7">
          <TaglineRule>{t.tagline}</TaglineRule>
          <h1 data-testid="hero-heading" className="font-display mt-6 text-[2.15rem] leading-[1.18] text-[var(--navy)] sm:text-5xl lg:text-[3.5rem]">
            {t.hero.title} <span className="text-[var(--teal)]">{t.hero.accent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] md:text-lg">{t.hero.body}</p>
          <SiteSearch className="mt-8" testId="hero-search" />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={P("/contact")} data-testid="hero-enquiry-button" className={`group ${BTN_PRIMARY}`}>
              {t.nav.cta} <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100" />
            </Link>
            <WaAnchor location="hero" testId="hero-whatsapp-button" className={BTN_SECONDARY}><WaIcon className="h-5 w-5" /> {t.wa.chat}</WaAnchor>
          </div>
          <LocationPill className="mt-10" testId="hero-location-pill">{t.pill}</LocationPill>
          <div className="relative mt-10 hidden max-w-xl overflow-hidden rounded-[20px] lg:block">
            <img src={IMG.hero} alt={t.alts.hero} className="aspect-[16/7] w-full object-cover object-[45%_center]" fetchPriority="high" />
          </div>
        </div>
        <div className="lg:col-span-5"><HeroForm /></div>
      </div>
    </section>
  );
};

const TRUST_ICONS = [BadgeCheck, Building2, Clock3, Languages];

export const TrustStrip = () => {
  const t = useT();
  return (
    <section className="border-y border-[var(--line)] bg-[var(--surface-alt)] px-6 py-10" data-testid="trust-strip">
      <ul className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {t.trust.map((x, i) => {
          const Icon = TRUST_ICONS[i];
          return (
            <li key={i} className="flex items-start gap-4" data-testid={`trust-item-${i}`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-[var(--teal-strong)] shadow-[var(--shadow-card)]"><Icon className="h-6 w-6" /></span>
              <div>
                <p className="font-display text-xl text-[var(--navy)]"><bdi>{x.title}</bdi></p>
                <p className="mt-1 text-sm leading-snug text-[var(--ink-muted)]">{x.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
