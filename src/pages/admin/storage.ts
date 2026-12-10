import type { Proposal } from "./types";
import { todayISO } from "./calc";

const KEY = "xtoic.admin.proposals.v1";
const SEQ = "xtoic.admin.seq.v1";
const AUTH = "xtoic.admin.auth.v1";

// Proposals are kept in localStorage so they survive closing the tab.
// Swap to window.sessionStorage if you want them cleared when the tab closes.
const db = () => window.localStorage;

const uid = () => crypto.randomUUID();

/* ---------------- auth ---------------- */

const PASSWORD: string = (import.meta.env?.VITE_ADMIN_PASSWORD ?? "") as string;

export const passwordConfigured = PASSWORD.length > 0;
export const isAuthed = () => window.sessionStorage.getItem(AUTH) === "1";
export const logout = () => window.sessionStorage.removeItem(AUTH);

export function login(input: string) {
  if (!passwordConfigured || input !== PASSWORD) return false;
  window.sessionStorage.setItem(AUTH, "1");
  return true;
}

/* ---------------- proposals ---------------- */

function readAll(): Proposal[] {
  try {
    const raw = db().getItem(KEY);
    return raw ? (JSON.parse(raw) as Proposal[]) : [];
  } catch {
    return [];
  }
}
const writeAll = (list: Proposal[]) => db().setItem(KEY, JSON.stringify(list));

function nextRef() {
  const n = (Number(db().getItem(SEQ)) || 0) + 1;
  db().setItem(SEQ, String(n));
  return `XS-${new Date().getFullYear()}-${String(n).padStart(3, "0")}`;
}

export const listProposals = () => readAll().sort((a, b) => b.updatedAt - a.updatedAt);
export const getProposal = (id: string) => readAll().find((p) => p.id === id);

export function saveProposal(p: Proposal) {
  const list = readAll();
  const next = { ...p, updatedAt: Date.now() };
  const i = list.findIndex((x) => x.id === p.id);
  if (i >= 0) list[i] = next;
  else list.push(next);
  writeAll(list);
  return next;
}

export const deleteProposal = (id: string) => writeAll(readAll().filter((p) => p.id !== id));

export function duplicateProposal(id: string) {
  const src = getProposal(id);
  if (!src) return undefined;
  const copy: Proposal = {
    ...structuredClone(src),
    id: uid(),
    ref: nextRef(),
    status: "draft",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  copy.packages = copy.packages.map((pk) => ({ ...pk, id: uid() }));
  copy.addOns = copy.addOns.map((a) => ({ ...a, id: uid() }));
  writeAll([...readAll(), copy]);
  return copy;
}

export function createProposal() {
  const now = Date.now();
  const p: Proposal = {
    id: uid(),
    ref: nextRef(),
    status: "draft",
    createdAt: now,
    updatedAt: now,
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    preparedBy: "Prathikson Jeyakumar",
    headline: "A website built to",
    headlineAccent: "grow your business.",
    subtitle: "Website proposal",
    date: todayISO(),
    validDays: 30,
    currency: "CAD",
    taxLabel: "GST",
    taxRate: 5,
    discountLabel: "First-time client offer",
    intro:
      "Thank you for considering Xtoic Studio. We have scoped two options so you can choose what fits your goals and budget: a complete platform that captures leads and tracks performance, or a lean launch site that gets you live quickly.",
    packages: [
      {
        id: uid(),
        name: "Advanced",
        tagline: "Complete website with admin portal",
        price: 2199,
        discountPct: 15,
        recommended: true,
        features: [
          "4-page custom website (front end and back end)",
          "Admin portal with live dashboard",
          "Automatic country and IP detection",
          "Visitor tracking and lead capture",
          "Meta Pixel, Google Ads and Google Tags",
          "Google Analytics and Search Console",
        ],
      },
      {
        id: uid(),
        name: "Lite",
        tagline: "One-page launch site",
        price: 799,
        discountPct: 15,
        recommended: false,
        features: [
          "Single working one-page website",
          "Coded payment links",
          "Automatic country and IP detection",
          "Minimal, modern look",
        ],
      },
    ],
    addOns: [],
    depositPct: 50,
    paymentMethods: "E-transfer, credit card or direct deposit.",
    paymentNotes: "Invoices are due within 7 days of issue.",
    terms: [
      "Third-party costs (domain, hosting, payment-processor fees and ad spend) are billed separately.",
      "Minor text and image edits are included after launch; larger changes are quoted first.",
      "Work begins once the signed proposal and deposit are received.",
    ],
    nextSteps: [
      "Choose the package that fits best.",
      "Sign this proposal and pay the deposit.",
      "Kickoff call to confirm scope and content.",
      "We design, build and review with you, then launch.",
    ],
    closing: "We would love to bring this project to life.",
  };
  writeAll([...readAll(), p]);
  return p;
}

export const newId = uid;
