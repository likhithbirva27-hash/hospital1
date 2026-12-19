import { useMemo } from "react";
import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { PartnerNote } from "../components/home/Sections";
import { EnquirySection } from "../components/home/Blocks";
import { HospitalCard, FilterPanel, FilterSelect, FilterText, EmptyNote } from "../components/portal/Directory";
import { useT } from "../i18n";
import { TREATMENT_IDS } from "../config/media";
import { useDirectory, matches, uniq } from "../lib/directory";
import { useQueryState } from "../lib/useQueryState";

export default function Hospitals() {
  const t = useT();
  const pg = t.pages.hospitals;
  const f = t.portal.filters;
  const hospitals = useDirectory("hospitals");
  const { values, set, clear, active } = useQueryState(["q", "city", "speciality", "accreditation"]);

  const cities = useMemo(() => uniq(hospitals.map((h) => h.city)), [hospitals]);
  const accreditations = useMemo(() => uniq(hospitals.flatMap((h) => h.accreditation || [])), [hospitals]);
  const list = hospitals.filter((h) =>
    (!values.city || h.city === values.city) &&
    (!values.speciality || (h.specialities || []).includes(values.speciality)) &&
    (!values.accreditation || (h.accreditation || []).includes(values.accreditation)) &&
    matches(values.q, h.name, h.city, (h.specialities || []).map((s) => t.treatments[s]?.name)));

  return (
    <>
      <Seo title={pg.seoTitle} description={pg.seoDesc} path="/hospitals" />
      <PageHero testId="hospitals-hero" eyebrow={pg.eyebrow} title={pg.title} accent={pg.accent} intro={pg.intro} />
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <FilterPanel testId="hospital-filters" count={list.length} onClear={clear} active={active}>
            <FilterText id="hospital-filter-q" label={f.search} value={values.q} onChange={set("q")} />
            <FilterSelect id="hospital-filter-city" label={f.city} value={values.city} onChange={set("city")}
              options={[{ value: "", label: f.allCities }, ...cities.map((c) => ({ value: c, label: c }))]} />
            <FilterSelect id="hospital-filter-speciality" label={f.speciality} value={values.speciality} onChange={set("speciality")}
              options={[{ value: "", label: f.allSpecialities }, ...TREATMENT_IDS.map((id) => ({ value: id, label: t.treatments[id].name }))]} />
            <FilterSelect id="hospital-filter-accreditation" label={f.accreditation} value={values.accreditation} onChange={set("accreditation")}
              options={[{ value: "", label: f.any }, ...accreditations.map((a) => ({ value: a, label: a }))]} />
          </FilterPanel>
          <div className="mt-6"><PartnerNote text={t.partners.note} /></div>
          {list.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="hospital-list">
              {list.map((h, i) => <HospitalCard key={h.id} h={h} i={i} />)}
            </div>
          ) : <div className="mt-8"><EmptyNote testId="hospital-list-empty">{t.portal.hospitals.none}</EmptyNote></div>}
        </div>
      </section>
      <EnquirySection />
    </>
  );
}
