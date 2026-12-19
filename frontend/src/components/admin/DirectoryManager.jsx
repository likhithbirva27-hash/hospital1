import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { api, formatApiError } from "../../lib/api";
import { clearDirectoryCache } from "../../lib/directory";
import en from "../../i18n/en";
import { TREATMENT_IDS } from "../../config/media";

// Dashboard editor for the hospitals, doctors and treatment costs shown on the website.
// Once a list has at least one published entry here, the site shows it instead of config/directory.js.

const KINDS = [["hospitals", "Hospitals"], ["doctors", "Doctors"], ["costs", "Treatment costs"]];
const TREATMENTS = TREATMENT_IDS.map((id) => ({ value: id, label: en.treatments[id].name }));

const EMPTY = {
  hospitals: { name: "", city: "", accreditation: [], beds: "", since: "", specialities: [], logo: "", about: { en: "", ar: "" }, order: 0, published: true },
  doctors: { name: "", title: { en: "", ar: "" }, speciality: "cardiac", hospitalId: "", experience: "", qualifications: "", languages: "", photo: "", order: 0, published: true },
  costs: { treatment: "cardiac", procedure: { en: "", ar: "" }, priceFromUsd: "", stayIndia: "", stayHospital: "", order: 0, published: true },
};

const input = "h-10 w-full rounded-md border border-[var(--line)] bg-white px-3 text-sm";
const area = "w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm";

const F = ({ label, hint, children }) => (
  <label className="block space-y-1 text-sm">
    <span className="font-semibold text-slate-800">{label}</span>
    {children}
    {hint && <span className="block text-xs text-slate-500">{hint}</span>}
  </label>
);

const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
const setPath = (obj, path, value) => {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  return { ...obj, [head]: setPath(obj[head] || {}, rest.join("."), value) };
};

const Text = ({ item, setItem, path, label, hint, required, type = "text" }) => (
  <F label={label} hint={hint}>
    <input type={type} required={required} className={input} value={get(item, path) ?? ""}
      onChange={(e) => setItem(setPath(item, path, type === "number" ? Number(e.target.value || 0) : e.target.value))} />
  </F>
);

const LongText = ({ item, setItem, path, label, dir }) => (
  <F label={label}>
    <textarea rows={3} dir={dir} className={area} value={get(item, path) ?? ""} onChange={(e) => setItem(setPath(item, path, e.target.value))} />
  </F>
);

const Choice = ({ item, setItem, path, label, options }) => (
  <F label={label}>
    <select className={input} value={get(item, path) ?? ""} onChange={(e) => setItem(setPath(item, path, e.target.value))}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </F>
);

const Published = ({ item, setItem }) => (
  <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
    <input type="checkbox" className="h-4 w-4" checked={!!item.published} onChange={(e) => setItem({ ...item, published: e.target.checked })} />
    Show on the website
  </label>
);

const HospitalFields = ({ item, setItem }) => (
  <>
    <Text item={item} setItem={setItem} path="name" label="Hospital name" required />
    <div className="grid gap-4 sm:grid-cols-3">
      <Text item={item} setItem={setItem} path="city" label="City" />
      <Text item={item} setItem={setItem} path="beds" label="Beds" />
      <Text item={item} setItem={setItem} path="since" label="Founded (year)" />
    </div>
    <F label="Accreditation" hint="Separate with commas, e.g. JCI, NABH">
      <input className={input} value={(item.accreditation || []).join(", ")}
        onChange={(e) => setItem({ ...item, accreditation: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
    </F>
    <fieldset className="space-y-2 text-sm">
      <legend className="font-semibold text-slate-800">Specialities</legend>
      <div className="grid grid-cols-2 gap-2">
        {TREATMENTS.map((o) => (
          <label key={o.value} className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4" checked={(item.specialities || []).includes(o.value)}
              onChange={(e) => setItem({ ...item, specialities: e.target.checked ? [...(item.specialities || []), o.value] : item.specialities.filter((s) => s !== o.value) })} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
    <Text item={item} setItem={setItem} path="logo" label="Logo" hint="A path such as /images/partners/name.png or an https:// link" />
    <LongText item={item} setItem={setItem} path="about.en" label="About (English)" />
    <LongText item={item} setItem={setItem} path="about.ar" label="About (Arabic)" dir="rtl" />
  </>
);

const DoctorFields = ({ item, setItem, hospitals }) => (
  <>
    <Text item={item} setItem={setItem} path="name" label="Doctor's name" required />
    <div className="grid gap-4 sm:grid-cols-2">
      <Text item={item} setItem={setItem} path="title.en" label="Position (English)" />
      <Text item={item} setItem={setItem} path="title.ar" label="Position (Arabic)" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Choice item={item} setItem={setItem} path="speciality" label="Speciality" options={TREATMENTS} />
      <Choice item={item} setItem={setItem} path="hospitalId" label="Hospital"
        options={[{ value: "", label: "Not set" }, ...hospitals.map((h) => ({ value: h.id, label: h.name }))]} />
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Text item={item} setItem={setItem} path="experience" label="Years of experience" />
      <Text item={item} setItem={setItem} path="languages" label="Languages" />
    </div>
    <Text item={item} setItem={setItem} path="qualifications" label="Qualifications" />
    <Text item={item} setItem={setItem} path="photo" label="Photo" hint="A path such as /images/doctors/name.jpg or an https:// link. Only with the doctor's written consent." />
  </>
);

const CostFields = ({ item, setItem }) => (
  <>
    <Choice item={item} setItem={setItem} path="treatment" label="Treatment" options={TREATMENTS} />
    <div className="grid gap-4 sm:grid-cols-2">
      <Text item={item} setItem={setItem} path="procedure.en" label="Procedure (English)" required />
      <Text item={item} setItem={setItem} path="procedure.ar" label="Procedure (Arabic)" />
    </div>
    <div className="grid gap-4 sm:grid-cols-3">
      <Text item={item} setItem={setItem} path="priceFromUsd" label="Price from (USD)" hint="Confirmed in writing by the hospital" />
      <Text item={item} setItem={setItem} path="stayIndia" label="Days in India" />
      <Text item={item} setItem={setItem} path="stayHospital" label="Days in hospital" />
    </div>
  </>
);

const title = (kind, i) => (kind === "costs" ? i.procedure?.en : i.name) || "(untitled)";
const subtitle = (kind, i, hospitals) => {
  if (kind === "hospitals") return [i.city, (i.accreditation || []).join(", ")].filter(Boolean).join(" · ");
  if (kind === "doctors") return [en.treatments[i.speciality]?.name, hospitals.find((h) => h.id === i.hospitalId)?.name].filter(Boolean).join(" · ");
  return [en.treatments[i.treatment]?.name, i.priceFromUsd && `from USD ${i.priceFromUsd}`].filter(Boolean).join(" · ");
};

const strip = ({ id, created_at, updated_at, ...rest }) => rest;

export const DirectoryManager = () => {
  const [kind, setKind] = useState("hospitals");
  const [items, setItems] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id?, ...fields }
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, hosp] = await Promise.all([api.get(`/admin/directory/${kind}`), api.get("/admin/directory/hospitals")]);
      setItems(Array.isArray(list.data) ? list.data : []);
      setHospitals(Array.isArray(hosp.data) ? hosp.data : []);
    } catch {
      toast.error("Could not load the list");
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => { load(); }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = strip(editing);
      if (editing.id) await api.put(`/directory/${kind}/${editing.id}`, body);
      else await api.post(`/directory/${kind}`, body);
      clearDirectoryCache(kind);
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${title(kind, item)}"? This can't be undone.`)) return;
    try {
      await api.delete(`/directory/${kind}/${item.id}`);
      clearDirectoryCache(kind);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const Fields = kind === "hospitals" ? HospitalFields : kind === "doctors" ? DoctorFields : CostFields;

  return (
    <div data-testid="directory-manager">
      <p className="max-w-3xl text-sm text-slate-600">
        Hospitals, doctors and treatment costs shown on the website. List only hospitals with a signed agreement, doctors who agreed in writing,
        and prices the hospital confirmed in writing. While a list here is empty, the website shows the starter list from the site files.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {KINDS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setKind(k)} data-testid={`directory-kind-${k}`} aria-pressed={kind === k}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${kind === k ? "bg-[var(--navy)] text-white" : "border border-[var(--line)] bg-white text-slate-700"}`}>
            {label}
          </button>
        ))}
        <button type="button" onClick={() => setEditing({ ...EMPTY[kind] })} data-testid="directory-add"
          className="ms-auto inline-flex h-10 items-center gap-2 rounded-full bg-[var(--teal-strong)] px-5 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" aria-hidden /> Add
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white">
        {loading ? <div className="grid place-items-center p-10"><Loader2 className="h-6 w-6 animate-spin" /></div>
          : items.length === 0 ? <p className="p-10 text-center text-slate-500" data-testid="directory-empty">Nothing here yet. The website shows the starter list until you add an entry.</p>
            : (
              <ul>
                {items.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-5 py-4 first:border-t-0" data-testid={`directory-row-${i.id}`}>
                    <div>
                      <p className="font-semibold text-slate-900">{title(kind, i)} {!i.published && <span className="ms-2 rounded bg-amber-50 px-2 py-0.5 text-[11px] text-amber-800">Hidden</span>}</p>
                      <p className="text-xs text-slate-500">{subtitle(kind, i, hospitals)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditing({ ...EMPTY[kind], ...i })} className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold" data-testid={`directory-edit-${i.id}`}><Pencil className="h-3.5 w-3.5" aria-hidden />Edit</button>
                      <button type="button" onClick={() => remove(i)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700" data-testid={`directory-delete-${i.id}`}><Trash2 className="h-3.5 w-3.5" aria-hidden />Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit" : "Add"} {KINDS.find(([k]) => k === kind)?.[1].toLowerCase()}</DialogTitle>
            <DialogDescription>Fields left empty are not shown on the website.</DialogDescription>
          </DialogHeader>
          {editing && (
            <form onSubmit={save} className="space-y-4" data-testid="directory-form">
              <Fields item={editing} setItem={setEditing} hospitals={hospitals} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Text item={editing} setItem={setEditing} path="order" label="Order" type="number" hint="Lower numbers are shown first" />
                <div className="flex items-end pb-2"><Published item={editing} setItem={setEditing} /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-[var(--line)] px-5 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[var(--navy)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60" data-testid="directory-save">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}Save
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
