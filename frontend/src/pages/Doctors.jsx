import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { EnquirySection } from "../components/home/Blocks";
import { DoctorCard, FilterPanel, FilterSelect, FilterText, EmptyNote } from "../components/portal/Directory";
import { useT } from "../i18n";
import { TREATMENT_IDS } from "../config/media";
import { useDirectory, matches, byId, loc } from "../lib/directory";
import { useQueryState } from "../lib/useQueryState";

export default function Doctors() {
  const t = useT();
  const pg = t.pages.doctors;
  const f = t.portal.filters;
  const doctors = useDirectory("doctors");
  const hospitals = useDirectory("hospitals");
  const { values, set, clear, active } = useQueryState(["q", "speciality", "hospital"]);

  const list = doctors.filter((d) => {
    const h = byId(hospitals, d.hospitalId);
    return (!values.speciality || d.speciality === values.speciality) &&
      (!values.hospital || d.hospitalId === values.hospital) &&
      matches(values.q, d.name, loc(d.title, t.lang), t.treatments[d.speciality]?.name, h?.name, h?.city);
  });

  return (
    <>
      <Seo title={pg.seoTitle} description={pg.seoDesc} path="/doctors" />
      <PageHero testId="doctors-hero" eyebrow={pg.eyebrow} title={pg.title} accent={pg.accent} intro={pg.intro} />
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <FilterPanel testId="doctor-filters" count={list.length} onClear={clear} active={active}>
            <FilterText id="doctor-filter-q" label={f.search} value={values.q} onChange={set("q")} />
            <FilterSelect id="doctor-filter-speciality" label={f.speciality} value={values.speciality} onChange={set("speciality")}
              options={[{ value: "", label: f.allSpecialities }, ...TREATMENT_IDS.map((id) => ({ value: id, label: t.treatments[id].name }))]} />
            <FilterSelect id="doctor-filter-hospital" label={f.hospital} value={values.hospital} onChange={set("hospital")}
              options={[{ value: "", label: f.allHospitals }, ...hospitals.map((h) => ({ value: h.id, label: h.name }))]} />
          </FilterPanel>
          <p className="mt-6 text-[13px] font-medium text-[var(--ink-muted)]" data-testid="doctors-consent-note">{t.portal.doctors.note}</p>
          {list.length ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="doctor-list">
              {list.map((d, i) => <DoctorCard key={d.id} d={d} hospital={byId(hospitals, d.hospitalId)} i={i} />)}
            </div>
          ) : <div className="mt-6"><EmptyNote testId="doctor-list-empty">{t.portal.doctors.none}</EmptyNote></div>}
        </div>
      </section>
      <EnquirySection />
    </>
  );
}
