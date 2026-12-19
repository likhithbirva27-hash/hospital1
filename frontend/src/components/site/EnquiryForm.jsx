import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Loader2, ArrowRight, Paperclip, X } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { submitEnquiry, trackEvent } from "../../lib/api";
import { useT, usePath } from "../../i18n";
import en from "../../i18n/en";
import { COUNTRY_KEYS, TREATMENT_IDS } from "../../config/media";
import { WaAnchor, WaIcon } from "./WhatsAppFab";
import { BTN_SECONDARY, BTN_GHOST } from "./brand";

const EMPTY = { name: "", country: "", whatsapp: "", email: "", treatment: "", message: "", website: "" };
const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;
const OK_EXT = /\.(pdf|jpe?g|png)$/i;
const field = "h-12 rounded-md border-[var(--line)] bg-white text-base text-[var(--ink)] focus-visible:ring-[var(--teal)]";
const TREATMENT_VALUES = [...TREATMENT_IDS.map((id) => en.treatments[id].name), en.notSure];

const Field = ({ label, children, id }) => (
  <div className="space-y-2">
    <Label htmlFor={id} className="text-sm font-semibold text-[var(--ink)]">{label}</Label>
    {children}
  </div>
);

const Files = ({ files, setFiles, setError, t, ip = "", compact = false }) => {
  const ref = useRef(null);
  const add = (list) => {
    const next = [...files];
    for (const f of list) {
      if (!OK_EXT.test(f.name)) { setError(t.errType); continue; }
      if (f.size > MAX_SIZE) { setError(t.errSize); continue; }
      if (next.length >= MAX_FILES) { setError(t.errCount); break; }
      next.push(f);
    }
    setFiles(next);
  };
  return (
    <div className={`space-y-2 ${compact ? "" : "sm:col-span-2"}`}>
      <Label htmlFor={`${ip}reports`} className="text-sm font-semibold text-[var(--ink)]">{t.reports}</Label>
      <div className={`rounded-md border border-dashed border-[var(--line)] bg-[var(--surface-alt)] ${compact ? "p-3" : "p-4"}`}>
        <input ref={ref} id={`${ip}reports`} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="sr-only"
          onChange={(e) => { add(Array.from(e.target.files || [])); e.target.value = ""; }} data-testid={`${ip}enquiry-files-input`} />
        <button type="button" onClick={() => ref.current?.click()} className={BTN_GHOST} data-testid={`${ip}enquiry-files-button`}><Paperclip className="h-4 w-4" />{t.reportsBtn}</button>
        <p className="mt-2 text-[13px] text-[var(--ink-muted)]">{t.reportsHint}</p>
        {files.length > 0 && (
          <ul className="mt-3 space-y-2" data-testid="enquiry-files-list">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2 text-sm">
                <span className="truncate" dir="ltr">{f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB</span>
                <button type="button" aria-label={t.remove} onClick={() => setFiles(files.filter((_, j) => j !== i))} data-testid={`enquiry-file-remove-${i}`}><X className="h-4 w-4 text-[var(--ink-muted)]" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const Success = ({ f, t, onReset }) => (
  <div className="rounded-[20px] border border-[var(--line)] bg-white p-8 text-[var(--ink)] shadow-[var(--shadow-card)]" data-testid="enquiry-success">
    <CheckCircle2 className="h-12 w-12 text-[var(--teal)]" />
    <h3 className="font-display mt-4 text-3xl text-[var(--navy)]">{t.thanks}, {f.name.split(" ")[0]}.</h3>
    <p className="mt-3 text-[var(--ink-muted)]">{t.received}</p>
    <div className="mt-6 flex flex-wrap gap-3">
      <WaAnchor text={t.waSummary(f)} location="form_success" testId="enquiry-success-whatsapp" className={BTN_SECONDARY}><WaIcon className="h-5 w-5" /> {t.sendWa}</WaAnchor>
      <button data-testid="enquiry-new-button" onClick={onReset} className={BTN_GHOST}>{t.again}</button>
    </div>
  </div>
);

// compact: the short form used in the home page hero (no email or message box).
// idPrefix keeps field ids unique when two forms are on the same page.
export const EnquiryForm = ({ defaultTreatment = "", defaultMessage = "", compact = false, idPrefix = "" }) => {
  const ip = idPrefix;
  const T = useT();
  const t = T.form;
  const P = usePath();
  const { pathname } = useLocation();
  const [f, setF] = useState({ ...EMPTY, treatment: defaultTreatment, message: defaultMessage });
  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v?.target ? v.target.value : v }));
  const reset = () => { setF({ ...EMPTY }); setFiles([]); setConsent(false); setState("idle"); };

  const submit = async (e) => {
    e.preventDefault();
    if (!f.country || !f.treatment) { setError(t.errChoose); return; }
    if (!consent) { setError(t.errConsent); return; }
    setState("loading"); setError("");
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    fd.append("consent", "true");
    fd.append("lang", T.lang);
    fd.append("source_page", pathname);
    files.forEach((file) => fd.append("files", file));
    try {
      await submitEnquiry(fd);
      trackEvent("generate_lead", { treatment: f.treatment, country: f.country });
      setState("done");
    } catch (err) {
      setError(err.message || t.errGeneric);
      setState("idle");
    }
  };

  if (state === "done") return <Success f={f} t={t} onReset={reset} />;

  const span = compact ? "" : "sm:col-span-2";
  return (
    <form onSubmit={submit} noValidate={false} className={`grid gap-5 rounded-[20px] border border-[var(--line)] bg-white text-[var(--ink)] shadow-[var(--shadow-card)] ${compact ? "p-6" : "p-6 sm:grid-cols-2 sm:p-8"}`} data-testid={`${ip}enquiry-form`}>
      <Field label={t.name} id={`${ip}name`}><Input id={`${ip}name`} required minLength={2} value={f.name} onChange={set("name")} className={field} placeholder={t.namePh} data-testid={`${ip}enquiry-name-input`} /></Field>
      <div className={compact ? "grid gap-5 sm:grid-cols-2" : "contents"}>
        <Field label={t.country} id={`${ip}country`}>
          <Select value={f.country} onValueChange={set("country")} dir={T.dir}>
            <SelectTrigger id={`${ip}country`} className={field} data-testid={`${ip}enquiry-country-select`}><SelectValue placeholder={t.countryPh} /></SelectTrigger>
            <SelectContent>{COUNTRY_KEYS.map((c) => <SelectItem key={c} value={c} data-testid={`${ip}country-option-${c}`}>{T.countries[c]}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label={t.whatsapp} id={`${ip}whatsapp`}><Input id={`${ip}whatsapp`} dir="ltr" type="tel" required value={f.whatsapp} onChange={set("whatsapp")} className={`${field} rtl:text-right`} placeholder={t.whatsappPh} data-testid={`${ip}enquiry-whatsapp-input`} /></Field>
      </div>
      {!compact && <Field label={t.email} id={`${ip}email`}><Input id={`${ip}email`} dir="ltr" type="email" value={f.email} onChange={set("email")} className={`${field} rtl:text-right`} placeholder={t.emailPh} data-testid={`${ip}enquiry-email-input`} /></Field>}
      <div className={span}>
        <Field label={t.treatment} id={`${ip}treatment`}>
          <Select value={f.treatment} onValueChange={set("treatment")} dir={T.dir}>
            <SelectTrigger id={`${ip}treatment`} className={field} data-testid={`${ip}enquiry-treatment-select`}><SelectValue placeholder={t.treatmentPh} /></SelectTrigger>
            <SelectContent>{TREATMENT_VALUES.map((v, i) => <SelectItem key={v} value={v}>{i < TREATMENT_IDS.length ? T.treatments[TREATMENT_IDS[i]].name : T.notSure}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
      </div>
      {!compact && (
        <div className="sm:col-span-2">
          <Field label={t.message} id={`${ip}message`}><Textarea id={`${ip}message`} rows={4} value={f.message} onChange={set("message")} className="rounded-md border-[var(--line)] text-base" placeholder={t.messagePh} data-testid={`${ip}enquiry-message-input`} /></Field>
        </div>
      )}
      <Files files={files} setFiles={setFiles} setError={setError} t={t} ip={ip} compact={compact} />
      <input type="text" name="website" value={f.website} onChange={set("website")} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <label className={`flex items-start gap-3 text-sm leading-relaxed text-[var(--ink)] ${span}`} data-testid={`${ip}enquiry-consent-label`}>
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(!!v)} required className="mt-0.5" data-testid={`${ip}enquiry-consent-checkbox`} aria-required="true" />
        <span>{t.consentA} <Link to={P("/privacy")} target="_blank" className="font-semibold text-[var(--teal-strong)] underline" data-testid={`${ip}enquiry-privacy-link`}>{t.consentLink}</Link>{t.consentB} <span className="text-[var(--care-red)]">*</span></span>
      </label>
      {error && <p className={`text-sm font-medium text-[var(--care-red)] ${span}`} role="alert" data-testid={`${ip}enquiry-error`}>{error}</p>}
      <button type="submit" disabled={state === "loading"} data-testid={`${ip}enquiry-submit-button`}
        className={`group inline-flex h-14 items-center justify-center gap-3 rounded-xl bg-[var(--navy)] px-8 text-base font-semibold text-white transition-colors duration-300 hover:bg-[var(--navy-deep)] disabled:opacity-60 ${span}`}>
        {state === "loading" ? <><Loader2 className="h-5 w-5 animate-spin" />{t.sending}</> : <>{t.submit} <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100" /></>}
      </button>
      <p className={`text-[13px] text-[var(--ink-muted)] ${span}`}>{t.privacyNote}</p>
    </form>
  );
};
