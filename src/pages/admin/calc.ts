import type { PackageTier, Proposal } from "./types";

export const finalPrice = (pk: PackageTier) =>
  Math.round(pk.price * (1 - (pk.discountPct || 0) / 100));

export const depositOf = (pk: PackageTier, pct: number) =>
  Math.round((finalPrice(pk) * pct) / 100);

export const money = (n: number, currency: string) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

const LONG: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" };

export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-CA", LONG);

export const validUntil = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + (days || 0));
  return d.toLocaleDateString("en-CA", LONG);
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export interface CompareRow {
  label: string;
  has: boolean[];
}

/** Every feature across all packages, with a tick per package that includes it. */
export function comparisonRows(packages: PackageTier[]): CompareRow[] {
  const order: string[] = [];
  const labels = new Map<string, string>();
  packages.forEach((pk) =>
    pk.features.forEach((f) => {
      const k = f.trim().toLowerCase();
      if (!k || labels.has(k)) return;
      labels.set(k, f.trim());
      order.push(k);
    }),
  );
  return order.map((k) => ({
    label: labels.get(k)!,
    has: packages.map((pk) => pk.features.some((f) => f.trim().toLowerCase() === k)),
  }));
}

export const fileBase = (p: Proposal) =>
  `${p.ref}_${(p.clientCompany || p.clientName || "proposal").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`;

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
