import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Layout from "./components/site/Layout";
import Home from "./pages/Home";
import Hospitals from "./pages/Hospitals";
import Doctors from "./pages/Doctors";
import Costs from "./pages/Costs";
import SearchPage from "./pages/Search";
import Contact from "./pages/Contact";
import TreatmentDetail from "./pages/TreatmentDetail";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(() => {
  window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.scrollTo = () => {};
});

const routes = [
  <Route key="h" index element={<Home />} />,
  <Route key="ho" path="hospitals" element={<Hospitals />} />,
  <Route key="d" path="doctors" element={<Doctors />} />,
  <Route key="c" path="costs" element={<Costs />} />,
  <Route key="s" path="search" element={<SearchPage />} />,
  <Route key="ct" path="contact" element={<Contact />} />,
  <Route key="t" path="treatments/:id" element={<TreatmentDetail />} />,
];

async function render(url) {
  const el = document.createElement("div");
  document.body.innerHTML = "";
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path="/ar" element={<Layout lang="ar" />}>{routes}</Route>
            <Route path="/" element={<Layout lang="en" />}>{routes}</Route>
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );
  });
  return { el, root };
}
const one = (el, id) => el.querySelector(`[data-testid="${id}"]`);
const all = (el, sel) => el.querySelectorAll(sel);

test("home shows hero search, hero form, costs, doctors, visa and FAQs", async () => {
  const { el, root } = await render("/");
  expect(one(el, "hero-search")).toBeTruthy();
  expect(one(el, "hero-enquiry-form")).toBeTruthy();
  expect(one(el, "hero-enquiry-files-input")).toBeTruthy();
  expect(one(el, "home-costs")).toBeTruthy();
  expect(all(el, '[data-testid="home-costs"] [data-testid^="cost-card-"]').length).toBe(8);
  expect(one(el, "home-doctors")).toBeTruthy();
  expect(one(el, "home-visa")).toBeTruthy();
  expect(one(el, "faq-section").textContent).toContain("medical visa");
  const ids = [...all(el, "[id]")].map((n) => n.id);
  const dupes = ids.filter((x, i) => ids.indexOf(x) !== i);
  expect(dupes).toEqual([]);
  root.unmount();
});

test("hospitals page lists and filters", async () => {
  const { el, root } = await render("/hospitals?city=%5BCity%201%5D");
  expect(all(el, '[data-testid^="hospital-card-"]').length).toBe(2);
  expect(one(el, "hospital-filters-count").textContent).toBe("2 results");
  root.unmount();
  const r2 = await render("/hospitals?speciality=fertility");
  expect(all(r2.el, '[data-testid^="hospital-card-"]').length).toBe(2);
  r2.root.unmount();
  const r3 = await render("/hospitals?q=zzzz");
  expect(one(r3.el, "hospital-list-empty")).toBeTruthy();
  r3.root.unmount();
});

test("doctors page filters by hospital and shows hospital name", async () => {
  const { el, root } = await render("/doctors?hospital=hospital-3");
  const cards = all(el, '[data-testid^="doctor-card-"]');
  expect(cards.length).toBe(2);
  expect(cards[0].textContent).toContain("[Partner hospital 3]");
  root.unmount();
});

test("costs page groups by treatment", async () => {
  const { el, root } = await render("/costs");
  expect(all(el, '[data-testid^="cost-group-"]').length).toBe(7);
  root.unmount();
  const r2 = await render("/costs?speciality=transplant");
  expect(all(r2.el, '[data-testid^="cost-card-"]').length).toBe(2);
  r2.root.unmount();
});

test("search finds treatments, hospitals, doctors and costs", async () => {
  const { el, root } = await render("/search?q=knee");
  expect(one(el, "search-treatments")).toBeTruthy();
  expect(one(el, "search-costs")).toBeTruthy();
  root.unmount();
  const r2 = await render("/search?q=liver");
  expect(one(r2.el, "search-doctors")).toBeTruthy();
  r2.root.unmount();
  const r3 = await render("/search?q=qwertyuiop");
  expect(one(r3.el, "search-empty")).toBeTruthy();
  r3.root.unmount();
});

test("contact form is prefilled from a doctor link", async () => {
  const { el, root } = await render("/contact?treatment=cardiac&doctor=%5BDr.%20name%201%5D");
  expect(one(el, "enquiry-message-input").value).toBe("I would like an opinion from [Dr. name 1].");
  expect(one(el, "enquiry-treatment-select").textContent).toContain("Cardiac Care");
  root.unmount();
});

test("treatment page shows its prices, doctors and hospitals", async () => {
  const { el, root } = await render("/treatments/cardiac");
  expect(all(el, '[data-testid="treatment-costs"] [data-testid^="cost-card-"]').length).toBe(2);
  expect(one(el, "treatment-doctors")).toBeTruthy();
  expect(one(el, "treatment-hospitals")).toBeTruthy();
  root.unmount();
});

test("arabic pages render the new sections in Arabic", async () => {
  const { el, root } = await render("/ar/costs");
  expect(el.textContent).toContain("تكاليف العلاج");
  root.unmount();
  const r2 = await render("/ar");
  expect(one(r2.el, "hero-enquiry-form")).toBeTruthy();
  expect(r2.el.textContent).toContain("احصل على خطة علاج");
  r2.root.unmount();
});
