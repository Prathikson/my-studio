import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, FileDown, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { useBrandAssets } from "./brand";
import ProposalPreview, { PREVIEW_W } from "./ProposalPreview";
import { getProposal, newId, saveProposal } from "./storage";
import type { AddOn, Currency, PackageTier, Proposal, Status } from "./types";
import { Field, LinesField, Panel } from "./ui";
import { inputCls } from "./uiStyles";
import { useExporter } from "./useExporter";

function PreviewPane({ p }: { p: Proposal }) {
  const assets = useBrandAssets();
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);
  const [h, setH] = useState(1123);

  useEffect(() => {
    const measure = () => {
      if (box.current) setScale(Math.min(1, (box.current.clientWidth - 8) / PREVIEW_W));
      if (inner.current) setH(inner.current.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="w-full overflow-hidden">
      <div style={{ width: PREVIEW_W * scale, height: h * scale, margin: "0 auto" }} className="overflow-hidden rounded-[10px] shadow-[0_20px_60px_-25px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
        <div ref={inner} style={{ width: PREVIEW_W, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <ProposalPreview p={p} assets={assets} />
        </div>
      </div>
    </div>
  );
}

export default function ProposalEditor() {
  const { id = "" } = useParams();
  const [p, setP] = useState<Proposal | null>(() => getProposal(id) ?? null);
  const [saved, setSaved] = useState(true);
  const dirty = useRef(false);
  const exp = useExporter();

  useEffect(() => {
    if (!p || !dirty.current) return;
    setSaved(false);
    const t = setTimeout(() => {
      saveProposal(p);
      dirty.current = false;
      setSaved(true);
    }, 400);
    return () => clearTimeout(t);
  }, [p]);

  if (!p) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F5F5F6]">
        <p className="text-lg font-semibold">Proposal not found</p>
        <Link to="/admin" className="text-sm font-semibold text-[#DE0F3F]">Back to proposals</Link>
      </div>
    );
  }

  const set = (patch: Partial<Proposal>) => {
    dirty.current = true;
    setP((prev) => (prev ? { ...prev, ...patch } : prev));
  };
  const setPkg = (pid: string, patch: Partial<PackageTier>) =>
    set({ packages: p.packages.map((x) => (x.id === pid ? { ...x, ...patch } : x)) });
  const setAddOn = (aid: string, patch: Partial<AddOn>) =>
    set({ addOns: p.addOns.map((x) => (x.id === aid ? { ...x, ...patch } : x)) });

  const btn = "flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5 py-2 text-sm font-semibold text-[#141414] transition hover:border-[#DE0F3F] hover:text-[#DE0F3F] disabled:opacity-40";
  const num = (v: string) => (v === "" ? 0 : Number(v));

  return (
    <div className="min-h-screen bg-[#F5F5F6]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="rounded-xl p-2 text-black/55 transition hover:bg-black/5" aria-label="Back to proposals">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <div className="text-sm font-bold text-[#DE0F3F]">{p.ref}</div>
              <div className="text-xs text-black/45">{p.clientCompany || p.clientName || "Untitled client"}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-black/45">
              {saved ? <><Check size={14} className="text-emerald-600" /> Saved</> : <><Loader2 size={14} className="animate-spin" /> Saving</>}
            </span>
            <button className={btn} disabled={!exp.ready || !!exp.busy} onClick={() => exp.run("pdf", p)}>
              {exp.busy?.endsWith("pdf") ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />} PDF
            </button>
            <button className={btn} disabled={!exp.ready || !!exp.busy} onClick={() => exp.run("docx", p)}>
              {exp.busy?.endsWith("docx") ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />} Word
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-5 py-6 lg:grid-cols-[480px_1fr]">
        {/* form */}
        <div className="space-y-4 lg:max-h-[calc(100vh-110px)] lg:overflow-y-auto lg:pr-2">
          <Panel title="Client">
            <Field label="Contact name"><input className={inputCls} value={p.clientName} onChange={(e) => set({ clientName: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Company / brand"><input className={inputCls} value={p.clientCompany} onChange={(e) => set({ clientCompany: e.target.value })} /></Field>
              <Field label="Email"><input className={inputCls} type="email" value={p.clientEmail} onChange={(e) => set({ clientEmail: e.target.value })} /></Field>
            </div>
          </Panel>

          <Panel title="Headline">
            <Field label="Label above headline"><input className={inputCls} value={p.subtitle} onChange={(e) => set({ subtitle: e.target.value })} /></Field>
            <Field label="Headline"><input className={inputCls} value={p.headline} onChange={(e) => set({ headline: e.target.value })} /></Field>
            <Field label="Headline, red line"><input className={inputCls} value={p.headlineAccent} onChange={(e) => set({ headlineAccent: e.target.value })} /></Field>
            <Field label="Overview"><textarea className={inputCls} rows={4} value={p.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>
          </Panel>

          <Panel title="Details">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date"><input className={inputCls} type="date" value={p.date} onChange={(e) => set({ date: e.target.value })} /></Field>
              <Field label="Valid for (days)"><input className={inputCls} type="number" min={0} value={p.validDays} onChange={(e) => set({ validDays: num(e.target.value) })} /></Field>
              <Field label="Prepared by"><input className={inputCls} value={p.preparedBy} onChange={(e) => set({ preparedBy: e.target.value })} /></Field>
              <Field label="Status">
                <select className={inputCls} value={p.status} onChange={(e) => set({ status: e.target.value as Status })}>
                  {["draft", "sent", "accepted", "declined"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Currency">
                <select className={inputCls} value={p.currency} onChange={(e) => set({ currency: e.target.value as Currency })}>
                  <option>CAD</option><option>USD</option>
                </select>
              </Field>
              <Field label="Discount label"><input className={inputCls} value={p.discountLabel} onChange={(e) => set({ discountLabel: e.target.value })} /></Field>
              <Field label="Tax name"><input className={inputCls} value={p.taxLabel} onChange={(e) => set({ taxLabel: e.target.value })} /></Field>
              <Field label="Tax rate (%)"><input className={inputCls} type="number" min={0} value={p.taxRate} onChange={(e) => set({ taxRate: num(e.target.value) })} /></Field>
            </div>
          </Panel>

          <Panel
            title="Packages"
            action={
              p.packages.length < 3 && (
                <button
                  className="flex items-center gap-1 text-xs font-bold text-[#DE0F3F]"
                  onClick={() => set({ packages: [...p.packages, { id: newId(), name: "New package", tagline: "", price: 0, discountPct: 0, recommended: false, features: [] }] })}
                >
                  <Plus size={14} /> Add
                </button>
              )
            }
          >
            {p.packages.map((pk) => (
              <div key={pk.id} className="space-y-3 rounded-[10px] border border-black/10 bg-white p-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Name"><input className={inputCls} value={pk.name} onChange={(e) => setPkg(pk.id, { name: e.target.value })} /></Field>
                  <Field label="Tagline"><input className={inputCls} value={pk.tagline} onChange={(e) => setPkg(pk.id, { tagline: e.target.value })} /></Field>
                  <Field label="List price"><input className={inputCls} type="number" min={0} value={pk.price} onChange={(e) => setPkg(pk.id, { price: num(e.target.value) })} /></Field>
                  <Field label="Discount (%)"><input className={inputCls} type="number" min={0} max={100} value={pk.discountPct} onChange={(e) => setPkg(pk.id, { discountPct: num(e.target.value) })} /></Field>
                </div>
                <Field label="Features (one per line)"><LinesField key={pk.id} value={pk.features} rows={5} onChange={(features) => setPkg(pk.id, { features })} /></Field>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-black/70">
                    <input type="checkbox" className="accent-[#DE0F3F]" checked={pk.recommended} onChange={(e) => setPkg(pk.id, { recommended: e.target.checked })} /> Recommended
                  </label>
                  {p.packages.length > 1 && (
                    <button className="flex items-center gap-1 text-xs font-semibold text-black/45 hover:text-[#DE0F3F]" onClick={() => set({ packages: p.packages.filter((x) => x.id !== pk.id) })}>
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </Panel>

          <Panel
            title="Add-ons"
            action={
              <button className="flex items-center gap-1 text-xs font-bold text-[#DE0F3F]" onClick={() => set({ addOns: [...p.addOns, { id: newId(), label: "", price: "" }] })}>
                <Plus size={14} /> Add
              </button>
            }
          >
            {p.addOns.length === 0 && <p className="text-sm text-black/40">Optional extras show as their own table.</p>}
            {p.addOns.map((a) => (
              <div key={a.id} className="grid grid-cols-[1fr_120px_auto] items-end gap-2">
                <Field label="Item"><input className={inputCls} value={a.label} onChange={(e) => setAddOn(a.id, { label: e.target.value })} /></Field>
                <Field label="Price"><input className={inputCls} value={a.price} placeholder="$150/page" onChange={(e) => setAddOn(a.id, { price: e.target.value })} /></Field>
                <button className="mb-1 rounded-xl p-2 text-black/40 hover:text-[#DE0F3F]" aria-label="Remove add-on" onClick={() => set({ addOns: p.addOns.filter((x) => x.id !== a.id) })}><Trash2 size={16} /></button>
              </div>
            ))}
          </Panel>

          <Panel title="Payment">
            <Field label="Deposit to start (%)"><input className={inputCls} type="number" min={0} max={100} value={p.depositPct} onChange={(e) => set({ depositPct: num(e.target.value) })} /></Field>
            <Field label="Accepted payment methods"><input className={inputCls} value={p.paymentMethods} onChange={(e) => set({ paymentMethods: e.target.value })} /></Field>
            <Field label="Payment notes"><input className={inputCls} value={p.paymentNotes} onChange={(e) => set({ paymentNotes: e.target.value })} /></Field>
          </Panel>

          <Panel title="Terms and next steps">
            <Field label="Terms (one per line)"><LinesField key={`${p.id}-t`} value={p.terms} rows={5} onChange={(terms) => set({ terms })} /></Field>
            <Field label="Next steps (one per line)"><LinesField key={`${p.id}-n`} value={p.nextSteps} rows={4} onChange={(nextSteps) => set({ nextSteps })} /></Field>
            <Field label="Closing line"><input className={inputCls} value={p.closing} onChange={(e) => set({ closing: e.target.value })} /></Field>
          </Panel>
        </div>

        {/* live preview */}
        <div className="min-w-0 lg:sticky lg:top-[76px] lg:max-h-[calc(100vh-100px)] lg:self-start lg:overflow-y-auto">
          <PreviewPane p={p} />
        </div>
      </div>
    </div>
  );
}
