import { Seo } from "../components/site/Seo";
import { PageHero } from "../components/site/PageHero";
import { SectionHead } from "../components/site/Motion";
import { EnquirySection } from "../components/home/Blocks";
import { CostCard, CostNote, FilterPanel, FilterSelect, EmptyNote } from "../components/portal/Directory";
import { useT } from "../i18n";
import { TREATMENT_IDS } from "../config/media";
import { useDirectory } from "../lib/directory";
import { useQueryState } from "../lib/useQueryState";

export default function Costs() {
  const t = useT();
  const pg = t.pages.costs;
  const f = t.portal.filters;
  const costs = useDirectory("costs");
  const { values, set, clear, active } = useQueryState(["speciality"]);
  const groups = TREATMENT_IDS
    .filter((id) => !values.speciality || id === values.speciality)
    .map((id) => ({ id, items: costs.filter((c) => c.treatment === id) }))
    .filter((g) => g.items.length);
  const count = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <Seo title={pg.seoTitle} description={pg.seoDesc} path="/costs" />
      <PageHero testId="costs-hero" eyebrow={pg.eyebrow} title={pg.title} accent={pg.accent} intro={pg.intro} />
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <FilterPanel testId="cost-filters" count={count} onClear={clear} active={active}>
            <FilterSelect id="cost-filter-speciality" label={f.speciality} value={values.speciality} onChange={set("speciality")}
              options={[{ value: "", label: f.allSpecialities }, ...TREATMENT_IDS.map((id) => ({ value: id, label: t.treatments[id].name }))]} />
          </FilterPanel>
          <div className="mt-6"><CostNote /></div>
          {groups.length ? groups.map((g) => (
            <div key={g.id} className="mt-12" data-testid={`cost-group-${g.id}`}>
              <SectionHead eyebrow={t.portal.home.costsEyebrow} title={t.treatments[g.id].name} />
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {g.items.map((c, i) => <CostCard key={c.id} c={c} i={i} />)}
              </div>
            </div>
          )) : <div className="mt-8"><EmptyNote testId="cost-list-empty">{t.portal.costs.none}</EmptyNote></div>}
        </div>
      </section>
      <EnquirySection />
    </>
  );
}
