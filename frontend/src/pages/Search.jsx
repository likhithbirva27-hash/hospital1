import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { Eyebrow } from "../components/site/Motion";
import { EnquirySection } from "../components/home/Blocks";
import { SiteSearch, HospitalCard, DoctorCard, CostCard, EmptyNote } from "../components/portal/Directory";
import { useT, usePath } from "../i18n";
import { TREATMENT_IDS } from "../config/media";
import { useDirectory, matches, byId, loc } from "../lib/directory";

const Group = ({ title, children, testId }) => (
  <div className="mt-12" data-testid={testId}>
    <Eyebrow>{title}</Eyebrow>
    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  </div>
);

export default function SearchPage() {
  const t = useT();
  const P = usePath();
  const [params] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const pg = t.pages.search;
  const L = t.portal.searchPage;
  const hospitals = useDirectory("hospitals");
  const doctors = useDirectory("doctors");
  const costs = useDirectory("costs");

  const treatmentHits = q ? TREATMENT_IDS.filter((id) => {
    const tr = t.treatments[id];
    return matches(q, tr.name, tr.short, tr.procedures);
  }) : [];
  const hospitalHits = q ? hospitals.filter((h) => matches(q, h.name, h.city, (h.specialities || []).map((s) => t.treatments[s]?.name))) : [];
  const doctorHits = q ? doctors.filter((d) => {
    const h = byId(hospitals, d.hospitalId);
    return matches(q, d.name, loc(d.title, t.lang), t.treatments[d.speciality]?.name, h?.name, h?.city);
  }) : [];
  const costHits = q ? costs.filter((c) => matches(q, loc(c.procedure, t.lang), t.treatments[c.treatment]?.name)) : [];
  const total = treatmentHits.length + hospitalHits.length + doctorHits.length + costHits.length;

  return (
    <>
      <Seo title={pg.seoTitle} description={pg.seoDesc} path="/search" />
      <PageHero testId="search-hero" eyebrow={pg.eyebrow} title={pg.title} accent={pg.accent} />
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <SiteSearch key={q} initial={q} testId="search-page-search" />
          {!q && <p className="mt-8 text-[var(--ink-muted)]" data-testid="search-prompt">{L.prompt}</p>}
          {q && total === 0 && <div className="mt-8"><EmptyNote testId="search-empty">{L.none}</EmptyNote></div>}
          {treatmentHits.length > 0 && (
            <Group title={L.treatments} testId="search-treatments">
              {treatmentHits.map((id) => (
                <Link key={id} to={P(`/treatments/${id}`)} className="group flex items-start justify-between gap-4 rounded-xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)]" data-testid={`search-treatment-${id}`}>
                  <span><span className="font-display block text-xl text-[var(--navy)]">{t.treatments[id].name}</span><span className="mt-2 block text-sm text-[var(--ink-muted)]">{t.treatments[id].short}</span></span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--navy)] rtl:-scale-x-100" aria-hidden />
                </Link>
              ))}
            </Group>
          )}
          {hospitalHits.length > 0 && <Group title={L.hospitals} testId="search-hospitals">{hospitalHits.map((h, i) => <HospitalCard key={h.id} h={h} i={i} />)}</Group>}
          {doctorHits.length > 0 && <Group title={L.doctors} testId="search-doctors">{doctorHits.map((d, i) => <DoctorCard key={d.id} d={d} hospital={byId(hospitals, d.hospitalId)} i={i} />)}</Group>}
          {costHits.length > 0 && <Group title={L.costs} testId="search-costs">{costHits.map((c, i) => <CostCard key={c.id} c={c} i={i} />)}</Group>}
        </div>
      </section>
      <EnquirySection />
    </>
  );
}
