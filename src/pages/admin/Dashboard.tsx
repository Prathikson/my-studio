import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, FileDown, FileText, Loader2, LogOut, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { finalPrice, money } from "./calc";
import { createProposal, deleteProposal, duplicateProposal, listProposals } from "./storage";
import { STATUS_STYLES } from "./uiStyles";
import { useExporter } from "./useExporter";

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const nav = useNavigate();
  const [items, setItems] = useState(listProposals);
  const [q, setQ] = useState("");
  const exp = useExporter();

  const refresh = () => setItems(listProposals());
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((p) => [p.ref, p.clientName, p.clientCompany, p.headline, p.headlineAccent].join(" ").toLowerCase().includes(s));
  }, [items, q]);

  const icon = "rounded-xl p-2 text-black/50 transition hover:bg-black/5 hover:text-[#141414] disabled:opacity-40";

  return (
    <div className="min-h-screen bg-[#F5F5F6]">
      <header className="sticky top-0 z-10 border-b border-black/5 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-4">
            <img src="/logo_alt.svg" alt="Xtoic Studio" className="h-7 w-auto" />
            <span className="hidden rounded-full bg-[#DE0F3F]/10 px-3 py-1 text-xs font-semibold text-[#DE0F3F] sm:inline">Proposals</span>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-black/60 transition hover:bg-black/5">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-[#141414]">Proposals</h1>
            <p className="mt-1 text-sm text-black/50">{items.length} saved in this browser</p>
          </div>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search client or reference"
                className="w-full rounded-2xl border border-black/10 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#DE0F3F] focus:ring-4 focus:ring-[#DE0F3F]/10"
              />
            </div>
            <button
              onClick={() => nav(`/admin/proposal/${createProposal().id}`)}
              className="flex items-center gap-2 rounded-2xl bg-[#DE0F3F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#141414]"
            >
              <Plus size={16} /> New proposal
            </button>
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-black/15 bg-white/60 p-14 text-center">
            <p className="text-lg font-semibold text-[#141414]">{items.length ? "No proposals match your search" : "No proposals yet"}</p>
            <p className="mt-1 text-sm text-black/50">{items.length ? "Try a different client name or reference." : "Create your first proposal to get started."}</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {shown.map((p) => {
              const prices = p.packages.map(finalPrice);
              return (
                <div key={p.id} className="group rounded-3xl border border-black/5 bg-white/80 p-6 shadow-sm backdrop-blur transition hover:border-[#DE0F3F]/30 hover:shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#DE0F3F]">{p.ref}</div>
                      <h2 className="mt-1 truncate text-xl font-bold text-[#141414]">{p.clientCompany || p.clientName || "Untitled client"}</h2>
                      <p className="truncate text-sm text-black/50">
                        {p.headline} {p.headlineAccent}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[p.status]}`}>{p.status}</span>
                  </div>

                  <div className="mt-5 flex items-end justify-between">
                    <div className="text-sm text-black/55">
                      {prices.length ? (
                        <>
                          <span className="font-semibold text-[#141414]">{money(Math.min(...prices), p.currency)}</span>
                          {prices.length > 1 && <> to <span className="font-semibold text-[#141414]">{money(Math.max(...prices), p.currency)}</span></>}
                          <span className="ml-2 text-black/40">{p.packages.length} package{p.packages.length === 1 ? "" : "s"}</span>
                        </>
                      ) : (
                        "No packages"
                      )}
                      <div className="mt-0.5 text-xs text-black/40">Updated {new Date(p.updatedAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })}</div>
                    </div>

                    <div className="flex items-center">
                      <button className={icon} title="Edit" onClick={() => nav(`/admin/proposal/${p.id}`)}><Pencil size={17} /></button>
                      <button className={icon} title="Duplicate" onClick={() => { duplicateProposal(p.id); refresh(); }}><Copy size={17} /></button>
                      <button className={icon} title="Download PDF" disabled={!exp.ready || !!exp.busy} onClick={() => exp.run("pdf", p)}>
                        {exp.busy === `${p.id}:pdf` ? <Loader2 size={17} className="animate-spin" /> : <FileText size={17} />}
                      </button>
                      <button className={icon} title="Download Word" disabled={!exp.ready || !!exp.busy} onClick={() => exp.run("docx", p)}>
                        {exp.busy === `${p.id}:docx` ? <Loader2 size={17} className="animate-spin" /> : <FileDown size={17} />}
                      </button>
                      <button
                        className={`${icon} hover:!text-[#DE0F3F]`}
                        title="Delete"
                        onClick={() => {
                          if (window.confirm(`Delete ${p.ref}? This cannot be undone.`)) {
                            deleteProposal(p.id);
                            refresh();
                          }
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
