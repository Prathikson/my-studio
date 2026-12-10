import { createElement, type ReactElement } from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";
import type { BrandAssets } from "./brand";
import { download, fileBase } from "./calc";
import ProposalPdf from "./ProposalPdf";
import type { Proposal } from "./types";

export async function exportPdf(p: Proposal, assets: BrandAssets) {
  const doc = createElement(ProposalPdf, {
    p,
    assets,
  }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(doc).toBlob();
  download(blob, `${fileBase(p)}.pdf`);
}