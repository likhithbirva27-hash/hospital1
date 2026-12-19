import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, MapPin, BadgeCheck, BedDouble, CalendarDays, Stethoscope, UserRound, GraduationCap, Languages, Clock3, ArrowRight, X } from "lucide-react";
import { WaAnchor, WaIcon } from "../site/WhatsAppFab";
import { BTN_PRIMARY, BTN_GHOST } from "../site/brand";
import { useT, usePath } from "../../i18n";
import { TREATMENT_META } from "../../config/media";
import { loc } from "../../lib/directory";

const fieldCls = "h-12 w-full rounded-md border border-[var(--line)] bg-white px-3 text-base text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--teal)]";

// Search box that opens the search page. Used in the home hero and on the search page itself.
export const SiteSearch = ({ initial = "", className = "", testId = "site-search" }) => {
  const t = useT();
  const P = usePath();
  const navigate = useNavigate();
  const [q, setQ] = useState(initial);
  const s = t.portal.search;
  const submit = (e) => {
    e.preventDefault();
    navigate(`${P("/search")}?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form role="search" onSubmit={submit} className={`flex w-full max-w-xl items-stretch gap-2 ${className}`} data-testid={testId}>
      <label htmlFor={`${testId}-input`} className="sr-only">{s.label}</label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden />
        <input id={`${testId}-input`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.ph}
          className={`${fieldCls} ps-11`} data-testid={`${testId}-input`} />
      </div>
      <button type="submit" className={`${BTN_PRIMARY} h-12 px-5`} data-testid={`${testId}-button`}>{s.btn}</button>
    </form>
  );
};

// A row of labelled filters. options: [{ value, label }]; the first option is "all" with value "".
export const FilterSelect = ({ id, label, value, onChange, options }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <label htmlFor={id} className="text-sm font-semibold text-[var(--ink)]">{label}</label>
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls} data-testid={id}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

export const FilterText = ({ id, label, value, onChange }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <label htmlFor={id} className="text-sm font-semibold text-[var(--ink)]">{label}</label>
    <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls} data-testid={id} />
  </div>
);

export const FilterPanel = ({ children, count, onClear, active, testId }) => {
  const t = useT();
  const f = t.portal.filters;
  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface-alt)] p-5 sm:p-6" data-testid={testId}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="font-semibold text-[var(--navy)]" aria-live="polite" data-testid={`${testId}-count`}>{f.results(count)}</p>
        {active && (
          <button type="button" onClick={onClear} className="inline-flex items-center gap-1 font-semibold text-[var(--teal-strong)] hover:underline" data-testid={`${testId}-clear`}>
            <X className="h-4 w-4" aria-hidden />{f.clear}
          </button>
        )}
      </div>
    </div>
  );
};

export const EmptyNote = ({ children, testId }) => (
  <p className="rounded-xl border border-dashed border-[var(--line)] bg-white p-8 text-center text-[var(--ink-muted)]" data-testid={testId}>{children}</p>
);

const SpecChip = ({ id }) => {
  const t = useT();
  const P = usePath();
  if (!t.treatments[id]) return null;
  return (
    <Link to={P(`/treatments/${id}`)} className="rounded-full bg-[var(--teal-soft)] px-3 py-1 text-xs font-semibold text-[var(--teal-strong)] hover:bg-[var(--teal-strong)] hover:text-white">
      {t.treatments[id].name}
    </Link>
  );
};

export const HospitalCard = ({ h, i = 0 }) => {
  const t = useT();
  const P = usePath();
  const L = t.portal.hospitals;
  const facts = [
    h.beds && { icon: BedDouble, text: `${h.beds} ${L.beds}` },
    h.since && { icon: CalendarDays, text: `${L.since} ${h.since}` },
  ].filter(Boolean);
  return (
    <article className="flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)]" data-testid={`hospital-card-${i}`}>
      <div className="flex items-start justify-between gap-4">
        {h.logo ? <img src={h.logo} alt={`${h.name} logo`} className="h-14 w-28 object-contain" loading="lazy" />
          : <span className="grid h-14 w-28 place-items-center rounded-md border border-dashed border-[var(--line)] bg-[var(--surface-alt)] text-xs font-semibold text-[var(--ink-muted)]">{t.partners.logo}</span>}
        <span className="flex flex-wrap justify-end gap-1">
          {(h.accreditation || []).map((a) => (
            <span key={a} className="inline-flex items-center gap-1 rounded-full bg-[var(--teal-soft)] px-3 py-1 text-xs font-semibold text-[var(--teal-strong)]"><BadgeCheck className="h-3.5 w-3.5" aria-hidden /><bdi>{a}</bdi></span>
          ))}
        </span>
      </div>
      <h3 className="font-display mt-5 text-xl leading-tight text-[var(--navy)]"><bdi>{h.name}</bdi></h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-[var(--ink-muted)]"><MapPin className="h-4 w-4 text-[var(--teal-strong)]" aria-hidden /><bdi>{h.city}</bdi></p>
      {facts.length > 0 && (
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--ink-muted)]">
          {facts.map(({ icon: Icon, text }) => <span key={text} className="inline-flex items-center gap-2"><Icon className="h-4 w-4 text-[var(--teal-strong)]" aria-hidden /><bdi>{text}</bdi></span>)}
        </p>
      )}
      {loc(h.about, t.lang) && <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]">{loc(h.about, t.lang)}</p>}
      <div className="mt-4 flex flex-wrap gap-2">{(h.specialities || []).map((s) => <SpecChip key={s} id={s} />)}</div>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Link to={`${P("/contact")}?hospital=${encodeURIComponent(h.name)}`} className={`${BTN_PRIMARY} px-4 py-3`} data-testid={`hospital-estimate-${i}`}>{L.estimate}</Link>
        <Link to={`${P("/doctors")}?hospital=${encodeURIComponent(h.id)}`} className={`${BTN_GHOST} px-4 py-3`} data-testid={`hospital-doctors-${i}`}>{L.doctorsHere}</Link>
      </div>
    </article>
  );
};

export const DoctorCard = ({ d, hospital, i = 0 }) => {
  const t = useT();
  const P = usePath();
  const L = t.portal.doctors;
  const tr = t.treatments[d.speciality];
  const Icon = TREATMENT_META[d.speciality]?.icon || Stethoscope;
  return (
    <article className="flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)]" data-testid={`doctor-card-${i}`}>
      <div className="flex items-center gap-4">
        {d.photo ? <img src={d.photo} alt={d.name} className="h-20 w-20 shrink-0 rounded-full object-cover" loading="lazy" />
          : <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[var(--teal-soft)] text-[var(--teal-strong)]" aria-hidden><UserRound className="h-9 w-9" /></span>}
        <div className="min-w-0">
          <h3 className="font-display text-lg leading-tight text-[var(--navy)]"><bdi>{d.name}</bdi></h3>
          <p className="mt-1 text-sm text-[var(--ink)]">{loc(d.title, t.lang)}</p>
        </div>
      </div>
      <ul className="mt-5 space-y-2 text-sm text-[var(--ink-muted)]">
        {tr && <li className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-[var(--teal-strong)]" aria-hidden />{tr.name}</li>}
        {hospital && <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-[var(--teal-strong)]" aria-hidden /><bdi>{hospital.name}{hospital.city ? `, ${hospital.city}` : ""}</bdi></li>}
        {d.experience && <li className="flex items-center gap-2"><Clock3 className="h-4 w-4 shrink-0 text-[var(--teal-strong)]" aria-hidden /><bdi>{d.experience}</bdi> {L.years}</li>}
        {d.qualifications && <li className="flex items-center gap-2"><GraduationCap className="h-4 w-4 shrink-0 text-[var(--teal-strong)]" aria-hidden /><bdi>{d.qualifications}</bdi></li>}
        {d.languages && <li className="flex items-center gap-2"><Languages className="h-4 w-4 shrink-0 text-[var(--teal-strong)]" aria-hidden /><bdi>{d.languages}</bdi></li>}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Link to={`${P("/contact")}?treatment=${encodeURIComponent(d.speciality)}&doctor=${encodeURIComponent(d.name)}`} className={`${BTN_PRIMARY} px-4 py-3`} data-testid={`doctor-opinion-${i}`}>{L.opinion}</Link>
        <WaAnchor text={L.wa(d.name)} location="doctor_card" testId={`doctor-whatsapp-${i}`} className={`${BTN_GHOST} px-4 py-3`}><WaIcon className="h-4 w-4" />WhatsApp</WaAnchor>
      </div>
    </article>
  );
};

export const CostCard = ({ c, i = 0 }) => {
  const t = useT();
  const P = usePath();
  const L = t.portal.costs;
  const tr = t.treatments[c.treatment];
  return (
    <article className="flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-card)]" data-testid={`cost-card-${i}`}>
      {tr && <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--teal-strong)]">{tr.name}</p>}
      <h3 className="font-display mt-2 text-lg leading-snug text-[var(--navy)]">{loc(c.procedure, t.lang)}</h3>
      <p className="mt-4 text-sm text-[var(--ink-muted)]">{L.from}</p>
      <p className="font-display text-3xl text-[var(--teal-strong)]" dir="ltr"><bdi>{L.currency === "USD" ? `USD ${c.priceFromUsd}` : `${c.priceFromUsd} ${L.currency}`}</bdi></p>
      <p className="mt-3 text-sm text-[var(--ink-muted)]">
        {c.stayIndia && <span className="block"><bdi>{c.stayIndia}</bdi> {L.stayIndia}</span>}
        {c.stayHospital && <span className="block"><bdi>{c.stayHospital}</bdi> {L.stayHospital}</span>}
      </p>
      <Link to={`${P("/contact")}?treatment=${encodeURIComponent(c.treatment)}`} className={`group mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[var(--navy)]`} data-testid={`cost-quote-${i}`}>
        {L.quote} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100" aria-hidden />
      </Link>
    </article>
  );
};

export const CostNote = () => {
  const t = useT();
  return <p className="rounded-xl border border-[var(--flight-gold)] bg-[#fdf3df] px-5 py-4 text-sm font-medium text-[var(--ink)]" data-testid="costs-note">{t.portal.costs.note}</p>;
};
