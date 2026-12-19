import { Building2, HeartHandshake, Plane, Languages, FileText, Users, Hotel } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { SectionHead } from "../site/Motion";
import { EnquiryForm } from "../site/EnquiryForm";
import { WaAnchor, WaIcon } from "../site/WhatsAppFab";
import { BTN_SECONDARY } from "../site/brand";
import { useT } from "../../i18n";
import { SITE } from "../../config/site";
import { IMG } from "../../config/media";

const WHY_ICONS = [Building2, HeartHandshake, Plane, Languages];

const Tile = ({ i, w, className = "", wide = false }) => {
  const Icon = WHY_ICONS[i];
  return (
    <div className={`group flex h-full justify-between rounded-xl border border-[var(--line)] bg-white p-7 shadow-[var(--shadow-card)] transition-shadow duration-500 hover:shadow-[var(--shadow-raised)] ${wide ? "flex-col gap-8 md:flex-row-reverse md:items-center" : "flex-col gap-8"} ${className}`} data-testid={`why-tile-${i}`}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--teal-soft)] text-[var(--teal-strong)] transition-colors duration-500 group-hover:bg-[var(--teal-strong)] group-hover:text-white"><Icon className="h-6 w-6" /></span>
      <div>
        <h3 className="font-display text-xl text-[var(--navy)]">{w.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{w.text}</p>
      </div>
    </div>
  );
};

export const WhyBento = () => {
  const t = useT();
  const w = t.why;
  return (
    <section className="px-6 pb-20 sm:pb-28" data-testid="home-why">
      <div className="mx-auto max-w-7xl">
        <SectionHead eyebrow={w.eyebrow} title={w.title} accent={w.accent} className="max-w-3xl" />
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          <div className="relative min-h-[360px] overflow-hidden rounded-[20px] bg-[var(--navy)] md:col-span-2 md:row-span-2" data-testid="why-image-tile">
            <img src={IMG.recovery} alt={t.alts.recovery} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--navy-deep)] via-[var(--navy-deep)]/30 to-transparent" />
            <div className="absolute bottom-0 p-8">
              <p className="font-display text-3xl leading-tight text-white">{w.quote}</p>
              <p className="mt-3 text-sm text-slate-100">{w.quoteSub}</p>
            </div>
          </div>
          <Tile i={0} w={w.items[0]} className="md:col-span-2" />
          <Tile i={1} w={w.items[1]} />
          <Tile i={2} w={w.items[2]} />
          <Tile i={3} w={w.items[3]} wide className="md:col-span-4" />
        </div>
      </div>
    </section>
  );
};

export const Steps = ({ dark = true }) => {
  const t = useT();
  const s = t.steps;
  return (
    <section className={`px-6 py-20 sm:py-28 ${dark ? "bg-[var(--navy)] text-white" : ""}`} data-testid="steps-section">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHead light={dark} eyebrow={s.eyebrow} title={s.title} accent={s.accent} />
            <p className={`mt-6 text-base leading-relaxed ${dark ? "text-slate-100" : "text-[var(--ink-muted)]"}`}>{s.intro}</p>
          </div>
        </div>
        <ol className="lg:col-span-8">
          {s.items.map((x, i) => (
            <li key={i} className={`group grid grid-cols-[64px_1fr] gap-6 border-t py-7 sm:grid-cols-[110px_1fr] ${dark ? "border-white/20" : "border-[var(--line)]"}`} data-testid={`step-${i + 1}`}>
              <span className={`font-display text-4xl transition-colors duration-500 sm:text-6xl ${dark ? "text-white/40 group-hover:text-teal-300" : "text-[var(--line)] group-hover:text-[var(--teal)]"}`}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className={`font-display text-xl sm:text-2xl ${dark ? "text-white" : "text-[var(--navy)]"}`}>{x.title}</h3>
                <p className={`mt-3 max-w-xl text-base leading-relaxed ${dark ? "text-slate-100" : "text-[var(--ink-muted)]"}`}>{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

const TRAVEL_ICONS = [FileText, Users, Plane, Hotel];

export const Travel = () => {
  const t = useT();
  const h = t.pages.how;
  return (
    <section className="bg-[var(--surface-alt)] px-6 py-20 sm:py-28" data-testid="travel-section">
      <div className="mx-auto max-w-7xl">
        <SectionHead eyebrow={h.travelEyebrow} title={h.travelTitle} accent={h.travelAccent} className="max-w-2xl" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {h.travel.map((x, i) => {
            const Icon = TRAVEL_ICONS[i];
            return (
              <div key={i} className="h-full rounded-xl border border-[var(--line)] bg-white p-7 shadow-[var(--shadow-card)]" data-testid={`travel-card-${i}`}>
                <Icon className="h-8 w-8 text-[var(--teal-strong)] rtl:-scale-x-100" />
                <h3 className="font-display mt-6 text-xl text-[var(--navy)]">{x.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{x.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const Faq = () => {
  const t = useT();
  return (
    <section className="px-6 py-20 sm:py-28" data-testid="faq-section">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12">
        <SectionHead className="lg:col-span-4" eyebrow={t.faq.eyebrow} title={t.faq.title} accent={t.faq.accent} />
        <Accordion type="single" collapsible className="border-t border-[var(--line)] lg:col-span-8" dir={t.dir}>
          {t.faq.items.map((f, i) => (
            <AccordionItem key={i} value={`q${i}`} className="border-[var(--line)]">
              <AccordionTrigger data-testid={`faq-trigger-${i}`} className="font-display py-6 text-start text-lg text-[var(--navy)] hover:no-underline sm:text-xl">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-[var(--ink-muted)]">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export const EnquirySection = ({ defaultTreatment = "", defaultMessage = "", title, accent }) => {
  const t = useT();
  const e = t.enquiry;
  return (
    <section id="enquiry" className="relative overflow-hidden border-t-[3px] border-[var(--teal)] bg-[var(--teal-soft)] px-6 py-20 sm:py-28" data-testid="enquiry-section">
      <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHead eyebrow={e.eyebrow} title={title || e.title} accent={accent ?? e.accent} />
          <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--ink)]">{e.body}</p>
          <WaAnchor location="enquiry_section" testId="enquiry-section-whatsapp" className={`mt-8 ${BTN_SECONDARY}`}>
            <WaIcon className="h-5 w-5" /> {t.wa.chat} · <bdi>{SITE.whatsappDisplay}</bdi>
          </WaAnchor>
        </div>
        <div className="lg:col-span-7"><EnquiryForm defaultTreatment={defaultTreatment} defaultMessage={defaultMessage} /></div>
      </div>
    </section>
  );
};
