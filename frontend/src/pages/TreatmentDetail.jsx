import { useParams, Link, Navigate } from "react-router-dom";
import { Check, ArrowLeft } from "lucide-react";
import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { Eyebrow } from "../components/site/Motion";
import { EnquirySection } from "../components/home/Blocks";
import { useT, usePath } from "../i18n";
import en from "../i18n/en";
import { IMG, TREATMENT_META } from "../config/media";
import { SectionHead } from "../components/site/Motion";
import { CostCard, CostNote, DoctorCard, HospitalCard } from "../components/portal/Directory";
import { useDirectory, byId } from "../lib/directory";

// Prices, doctors and hospitals for one treatment, from config/directory.js or the dashboard
const ForTreatment = ({ id }) => {
  const t = useT();
  const L = t.portal.detail;
  const hospitals = useDirectory("hospitals");
  const costs = useDirectory("costs").filter((c) => c.treatment === id);
  const doctors = useDirectory("doctors").filter((d) => d.speciality === id);
  const hosp = hospitals.filter((h) => (h.specialities || []).includes(id));
  if (!costs.length && !doctors.length && !hosp.length) return null;
  return (
    <section className="bg-[var(--surface-alt)] px-6 py-20 sm:py-24" data-testid="treatment-directory">
      <div className="mx-auto max-w-7xl space-y-16">
        {costs.length > 0 && (
          <div data-testid="treatment-costs">
            <SectionHead eyebrow={t.portal.home.costsEyebrow} title={L.costsTitle} />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{costs.map((c, i) => <CostCard key={c.id} c={c} i={i} />)}</div>
            <div className="mt-5"><CostNote /></div>
          </div>
        )}
        {doctors.length > 0 && (
          <div data-testid="treatment-doctors">
            <SectionHead eyebrow={t.portal.home.doctorsEyebrow} title={L.doctorsTitle} />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{doctors.map((d, i) => <DoctorCard key={d.id} d={d} hospital={byId(hospitals, d.hospitalId)} i={i} />)}</div>
          </div>
        )}
        {hosp.length > 0 && (
          <div data-testid="treatment-hospitals">
            <SectionHead eyebrow={t.partners.eyebrow} title={L.hospitalsTitle} />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{hosp.map((h, i) => <HospitalCard key={h.id} h={h} i={i} />)}</div>
          </div>
        )}
      </div>
    </section>
  );
};

export default function TreatmentDetail() {
  const { id } = useParams();
  const t = useT();
  const P = usePath();
  const tr = t.treatments[id];
  if (!tr) return <Navigate to={P("/treatments")} replace />;
  const d = t.pages.detail;
  const imgKey = TREATMENT_META[id].img;
  return (
    <>
      <Seo title={d.seoTitle(tr.name)} description={d.seoDesc(tr.name, tr.short)} path={`/treatments/${id}`} />
      <PageHero testId="treatment-detail-hero" eyebrow={`${d.eyebrow} · ${tr.name}`} title={tr.name} accent={d.inIndia} intro={tr.short} />
      <section className="px-6 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Link to={P("/treatments")} data-testid="treatment-back-link" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--teal-strong)]"><ArrowLeft className="h-4 w-4 rtl:-scale-x-100" /> {d.back}</Link>
            <p className="font-head mt-8 text-xl leading-relaxed text-[var(--navy)] sm:text-2xl" data-testid="treatment-about">{tr.about}</p>
            <div className="mt-12">
              <Eyebrow>{d.common}</Eyebrow>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2" data-testid="treatment-procedures">
                {tr.procedures.map((p) => (
                  <li key={p} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-white px-5 py-4 text-[var(--ink)]"><span className="h-2 w-2 shrink-0 rotate-45 bg-[var(--flight-gold)]" />{p}</li>
                ))}
              </ul>
            </div>
            <div className="mt-12">
              <Eyebrow>{d.help}</Eyebrow>
              <ul className="mt-6 space-y-4">
                {d.helpItems.map((h) => <li key={h} className="flex gap-3 text-base text-[var(--ink)]"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--teal)]" />{h}</li>)}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[20px] shadow-[var(--shadow-raised)] lg:sticky lg:top-24">
              <img src={IMG[imgKey]} alt={t.alts[imgKey]} className="aspect-[4/5] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>
      <ForTreatment id={id} />
      <EnquirySection defaultTreatment={en.treatments[id].name} title={t.enquiry.askAbout} accent={tr.name} />
    </>
  );
}
