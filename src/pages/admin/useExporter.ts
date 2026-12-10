import { useState } from "react";
import { useBrandAssets } from "./brand";
import type { Proposal } from "./types";

/** Loads the heavy export code (html2canvas, jsPDF, docx) only when a download is requested. */
export function useExporter() {
  const assets = useBrandAssets();
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (kind: "pdf" | "docx", p: Proposal) => {
    if (!assets || busy) return;
    setBusy(`${p.id}:${kind}`);
    try {
      if (kind === "pdf") await (await import("./exportPdf")).exportPdf(p, assets);
      else await (await import("./exportDocx")).exportDocx(p, assets);
    } catch (e) {
      console.error(e);
      window.alert("The export failed. Open the browser console for details.");
    } finally {
      setBusy(null);
    }
  };

  return { run, busy, ready: !!assets };
}
