import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Quote } from "lucide-react";
import { Reveal, SectionHead } from "../site/Motion";
import { useT, usePath } from "../../i18n";
import { HospitalCard } from "../portal/Directory";
import { useDirectory } from "../../lib/directory";
import { IMG, TREATMENT_IDS, TREATMENT_META } from "../../config/media";

export const Specialities = () => {
  const t = useT();
  const P = usePath();
  return (
    <section className="px-6 py-20 sm:py-28" data-testid="home-specialities">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHead className="md:col-span-7" eyebrow={t.specialities.eyebrow} title={t.specialities.title} accent={t.specialities.accent} />
          <p className="text-base leading-relaxed text-[var(--ink-muted)] md:col-span-5 md:text-lg">{t.specialities.intro}</p>
        </div>
        <div className="mt-14 border-t border-[var(--line)]">
          {TREATMENT_IDS.map((id, i) => {
            const Icon = TREATMENT_META[id].icon;
            const tr = t.treatments[id];
            return (
              <Link key={id} to={P(`/treatments/${id}`)} data-testid={`speciality-row-${id}`}
                className="spec-row group relative grid grid-cols-[auto_1fr_auto] items-center gap-5 overflow-hidden border-b border-[var(--line)] py-6 sm:grid-cols-[64px_1.2fr_1fr_auto] sm:gap-8 sm:py-7">
                <span className="relative z-10 text-sm font-semibold text-[var(--ink-muted)] transition-colors duration-500 group-hover:text-teal-200">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative z-10 flex items-center gap-4">
                  <Icon className="hidden h-7 w-7 text-[var(--teal-strong)] transition-colors duration-500 group-hover:text-teal-200 sm:block" />
                  <span className="font-display text-xl text-[var(--navy)] transition-colors duration-500 group-hover:text-white sm:text-3xl">{tr.name}</span>
                </span>
                <span className="relative z-10 hidden text-sm text-[var(--ink-muted)] transition-colors duration-500 group-hover:text-slate-100 sm:block">{tr.short}</span>
                <span className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] text-[var(--navy)] transition-all duration-500 group-hover:border-white group-hover:bg-white">
                  <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const PartnerNote = ({ text }) => (
  <p className="rounded-xl border border-[var(--flight-gold)] bg-[#fdf3df] px-5 py-4 text-sm font-medium text-[var(--ink)]" data-testid="partners-signed-note">{text}</p>
);

export const PartnersStrip = () => {
  const t = useT();
  const P = usePath();
  const hospitals = useDirectory("hospitals").slice(0, 2);
  return (
    <section className="px-6 py-20 sm:py-28" data-testid="home-partners">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="relative h-full min-h-[320px] overflow-hidden rounded-[20px]">
            <img src={IMG.atrium} alt={t.alts.atrium} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
          </div>
        </Reveal>
        <div className="lg:col-span-7">
          <SectionHead eyebrow={t.partners.eyebrow} title={t.partners.title} accent={t.partners.accent} />
          <p className="mt-5 max-w-lg text-base text-[var(--ink-muted)]">{t.partners.intro}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {hospitals.map((h, i) => <HospitalCard key={h.id} h={h} i={i} />)}
          </div>
          <div className="mt-4"><PartnerNote text={t.partners.note} /></div>
          <Link to={P("/hospitals")} data-testid="home-partners-link" className="group mt-8 inline-flex items-center gap-2 font-semibold text-[var(--navy)]">
            {t.partners.link} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export const PatientStory = () => {
  const t = useT();
  const s = t.story;
  return (
    <section className="bg-[var(--surface-alt)] px-6 py-20 sm:py-28" data-testid="patient-story">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead eyebrow={s.eyebrow} title={s.title} accent={s.accent} />
          <figure className="mt-8 rounded-[20px] border border-[var(--line)] bg-white p-8 shadow-[var(--shadow-card)]">
            <Quote className="h-10 w-10 text-[var(--teal)] rtl:-scale-x-100" />
            <blockquote className="font-head mt-4 text-xl leading-relaxed text-[var(--navy)] sm:text-2xl" data-testid="patient-story-quote">{s.quote}</blockquote>
            <figcaption className="mt-6 text-sm text-[var(--ink-muted)]"><b className="text-[var(--ink)]">{s.name}</b> · {s.treatment}</figcaption>
          </figure>
          <p className="mt-4 text-[13px] font-medium text-[var(--ink-muted)]" data-testid="patient-story-consent">{s.note}</p>
        </div>
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[20px]"><img src={IMG.arrival} alt={t.alts.arrival} className="aspect-[4/3] w-full object-cover object-bottom" loading="lazy" /></div>
        </div>
      </div>
    </section>
  );
};
