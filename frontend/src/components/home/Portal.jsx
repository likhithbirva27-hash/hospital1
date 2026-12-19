import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { SectionHead } from "../site/Motion";
import { CostCard, CostNote, DoctorCard } from "../portal/Directory";
import { useT, usePath } from "../../i18n";
import { IMG } from "../../config/media";
import { useDirectory, byId } from "../../lib/directory";

const MoreLink = ({ to, children, testId }) => (
  <Link to={to} data-testid={testId} className="group inline-flex items-center gap-2 font-semibold text-[var(--navy)]">
    {children} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" aria-hidden />
  </Link>
);

export const CostsTeaser = () => {
  const t = useT();
  const P = usePath();
  const h = t.portal.home;
  const costs = useDirectory("costs").slice(0, 8);
  if (!costs.length) return null;
  return (
    <section className="bg-[var(--surface-alt)] px-6 py-20 sm:py-28" data-testid="home-costs">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow={h.costsEyebrow} title={h.costsTitle} accent={h.costsAccent} />
          <MoreLink to={P("/costs")} testId="home-costs-link">{t.portal.costs.all}</MoreLink>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {costs.map((c, i) => <CostCard key={c.id} c={c} i={i} />)}
        </div>
        <div className="mt-6"><CostNote /></div>
      </div>
    </section>
  );
};

export const DoctorsTeaser = () => {
  const t = useT();
  const P = usePath();
  const h = t.portal.home;
  const doctors = useDirectory("doctors").slice(0, 3);
  const hospitals = useDirectory("hospitals");
  if (!doctors.length) return null;
  return (
    <section className="px-6 py-20 sm:py-28" data-testid="home-doctors">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow={h.doctorsEyebrow} title={h.doctorsTitle} accent={h.doctorsAccent} />
          <MoreLink to={P("/doctors")} testId="home-doctors-link">{h.doctorsLink}</MoreLink>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d, i) => <DoctorCard key={d.id} d={d} hospital={byId(hospitals, d.hospitalId)} i={i} />)}
        </div>
        <p className="mt-6 text-[13px] font-medium text-[var(--ink-muted)]">{t.portal.doctors.note}</p>
      </div>
    </section>
  );
};

export const VisaTeaser = () => {
  const t = useT();
  const P = usePath();
  const h = t.portal.home;
  return (
    <section className="bg-[var(--surface-alt)] px-6 py-20 sm:py-28" data-testid="home-visa">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead eyebrow={h.visaEyebrow} title={h.visaTitle} accent={h.visaAccent} />
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink)] md:text-lg">{h.visaBody}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {h.visaPoints.map((x) => <li key={x} className="flex gap-3 text-[var(--ink)]"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--teal)]" aria-hidden />{x}</li>)}
          </ul>
          <div className="mt-8"><MoreLink to={P("/how-it-works")} testId="home-visa-link">{h.visaLink}</MoreLink></div>
        </div>
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[20px]"><img src={IMG.arrival} alt={t.alts.arrival} className="aspect-[4/3] w-full object-cover object-bottom" loading="lazy" /></div>
        </div>
      </div>
    </section>
  );
};
