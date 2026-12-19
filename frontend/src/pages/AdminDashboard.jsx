import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Download, LogOut, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { BrandLogo } from "../components/site/Logo";
import { GrowthGuide } from "../components/admin/GrowthGuide";
import { DirectoryManager } from "../components/admin/DirectoryManager";
import { WaIcon } from "../components/site/WhatsAppFab";
import { api, BACKEND_URL } from "../lib/api";
import { Paperclip } from "lucide-react";
import { useAuth } from "../lib/auth";

const STATUS = { new: "New", contacted: "Contacted", plan_sent: "Plan sent", visa: "Visa stage", completed: "Completed", closed: "Closed" };

const toCsv = (items) => {
  const cols = ["created_at", "name", "country", "whatsapp", "email", "treatment", "has_reports", "status", "message"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...items.map((i) => cols.map((c) => esc(i[c])).join(","))].join("\n");
};

const Stat = ({ label, value, id }) => (
  <div className="rounded-2xl border border-[var(--line)] bg-white p-5" data-testid={`stat-${id}`}>
    <p className="text-xs uppercase tracking-[0.15em] text-slate-500">{label}</p>
    <p className="font-display mt-2 text-4xl text-[var(--navy)]">{value}</p>
  </div>
);

const LeadRow = ({ l, onStatus }) => (
  <tr className="border-t border-[var(--line)] align-top" data-testid={`lead-row-${l.id}`}>
    <td className="px-4 py-4 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
    <td className="px-4 py-4"><p className="font-semibold text-slate-900">{l.name}</p><p className="text-xs text-slate-500">{l.email}</p></td>
    <td className="px-4 py-4 text-sm">{l.country}</td>
    <td className="px-4 py-4 text-sm">{l.treatment}{l.has_reports && <span className="ml-2 rounded bg-teal-50 px-2 py-0.5 text-[11px] text-teal-800">Reports</span>}</td>
    <td className="max-w-xs px-4 py-4 text-sm text-slate-600">{l.message}
      {(l.files || []).map((f) => (
        <a key={f.id} href={`${BACKEND_URL}/api/enquiries/${l.id}/files/${f.id}`} data-testid={`lead-file-${f.id}`}
          className="mt-2 flex items-center gap-1 text-xs font-semibold text-[var(--teal-strong)] hover:underline"><Paperclip className="h-3 w-3" />{f.filename}</a>
      ))}
      {l.email_status && <p className="mt-2 text-[11px] uppercase tracking-wider text-slate-500" data-testid={`lead-email-status-${l.id}`}>Email: {l.email_status.replace("_", " ")}</p>}
    </td>
    <td className="px-4 py-4">
      <Select value={l.status} onValueChange={(v) => onStatus(l.id, v)}>
        <SelectTrigger className="h-9 w-36" data-testid={`lead-status-${l.id}`}><SelectValue /></SelectTrigger>
        <SelectContent>{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
      </Select>
    </td>
    <td className="px-4 py-4">
      <a href={`https://wa.me/${l.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${l.name}, this is HealthCoCare regarding your ${l.treatment} enquiry.`)}`} target="_blank" rel="noreferrer"
        data-testid={`lead-whatsapp-${l.id}`} className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"><WaIcon className="h-4 w-4" />{l.whatsapp}</a>
    </td>
  </tr>
);

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState({ items: [], stats: {}, total: 0 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    api.get("/enquiries").then((r) => setData({ items: Array.isArray(r.data?.items) ? r.data.items : [], stats: r.data?.stats ?? {}, total: r.data?.total ?? 0 }))
      .catch(() => toast.error("Could not load enquiries")).finally(() => setLoading(false));
  }, [user]);

  const items = useMemo(() => data.items.filter((i) => (filter === "all" || i.status === filter) &&
    `${i.name} ${i.country} ${i.treatment} ${i.whatsapp} ${i.email}`.toLowerCase().includes(q.toLowerCase())), [data.items, q, filter]);

  if (user === null) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (user === false) return <Navigate to="/admin/login" replace />;

  const onStatus = async (id, status) => {
    try {
      await api.patch(`/enquiries/${id}`, { status });
      setData((d) => {
        const its = d.items.map((i) => (i.id === id ? { ...i, status } : i));
        const stats = Object.fromEntries(Object.keys(STATUS).map((s) => [s, its.filter((i) => i.status === s).length]));
        return { ...d, items: its, stats };
      });
      toast.success("Status updated");
    } catch { toast.error("Update failed"); }
  };

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(items)], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "healthcocare-enquiries.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[var(--ivory)]" data-testid="admin-dashboard">
      <header className="border-b border-[var(--line)] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <BrandLogo />
          <button onClick={logout} data-testid="admin-logout-button" className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="font-display text-4xl text-[var(--navy)]">Patient enquiries</h1>
        <Tabs defaultValue="leads" className="mt-6">
          <TabsList><TabsTrigger value="leads" data-testid="tab-leads">Leads</TabsTrigger><TabsTrigger value="directory" data-testid="tab-directory">Directory</TabsTrigger><TabsTrigger value="guide" data-testid="tab-guide">Growth guide</TabsTrigger></TabsList>
          <TabsContent value="leads" className="mt-6">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat id="total" label="Total" value={data.total} />
              <Stat id="new" label="New" value={data.stats.new ?? 0} />
              <Stat id="progress" label="In progress" value={(data.stats.contacted ?? 0) + (data.stats.plan_sent ?? 0) + (data.stats.visa ?? 0)} />
              <Stat id="completed" label="Completed" value={data.stats.completed ?? 0} />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, country, treatment…" className="h-10 bg-white pl-9" data-testid="leads-search-input" /></div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="h-10 w-full bg-white sm:w-44" data-testid="leads-filter-select"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
              <button onClick={exportCsv} data-testid="leads-export-button" className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--navy)] px-5 text-sm font-semibold text-white hover:bg-[var(--teal)]"><Download className="h-4 w-4" /> Export CSV</button>
            </div>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white">
              <table className="w-full min-w-[960px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>{["Received", "Patient", "Country", "Treatment", "Message", "Status", "WhatsApp"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody>{items.map((l) => <LeadRow key={l.id} l={l} onStatus={onStatus} />)}</tbody>
              </table>
              {!loading && items.length === 0 && <p className="p-10 text-center text-slate-500" data-testid="leads-empty">No enquiries yet. New website enquiries will appear here.</p>}
              {loading && <div className="grid place-items-center p-10"><Loader2 className="h-6 w-6 animate-spin" /></div>}
            </div>
          </TabsContent>
          <TabsContent value="directory" className="mt-6"><DirectoryManager /></TabsContent>
          <TabsContent value="guide" className="mt-6"><GrowthGuide /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
