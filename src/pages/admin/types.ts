export type Currency = "CAD" | "USD";
export type Status = "draft" | "sent" | "accepted" | "declined";

export interface PackageTier {
  id: string;
  name: string;
  tagline: string;
  price: number;
  discountPct: number;
  recommended: boolean;
  features: string[];
}

export interface AddOn {
  id: string;
  label: string;
  price: string;
}

export interface Proposal {
  id: string;
  ref: string;
  status: Status;
  createdAt: number;
  updatedAt: number;

  clientName: string;
  clientCompany: string;
  clientEmail: string;
  preparedBy: string;

  headline: string;
  headlineAccent: string;
  subtitle: string;
  date: string; // YYYY-MM-DD
  validDays: number;

  currency: Currency;
  taxLabel: string;
  taxRate: number;
  discountLabel: string;

  intro: string;
  packages: PackageTier[];
  addOns: AddOn[];

  depositPct: number;
  paymentMethods: string;
  paymentNotes: string;

  terms: string[];
  nextSteps: string[];
  closing: string;
}
