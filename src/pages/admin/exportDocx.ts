import {
  AlignmentType, BorderStyle, Document, Footer, Header, HorizontalPositionAlign, HorizontalPositionRelativeFrom,
  ImageRun, LevelFormat, LineRuleType, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TabStopType,
  TextRun, TextWrappingType, VerticalPositionAlign, VerticalPositionRelativeFrom, WidthType,
} from "docx";
import { BRAND, type BrandAssets } from "./brand";
import { comparisonRows, depositOf, download, fileBase, finalPrice, fmtDate, money, validUntil } from "./calc";
import type { Proposal } from "./types";

const RED = "DE0F3F";
const INK = "141414";
const GREY = "6B6B70";
const LINE = "E7E7EA";
const SOFT = "F6F6F7";
const FONT = "Arial";
const W = 9936; // Letter with 0.8in margins

const b = (color = LINE, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const thin = { top: b(), bottom: b(), left: b(), right: b() };

const u8 = (dataUrl: string) => {
  const bin = atob(dataUrl.split(",")[1]);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const t = (text: string, o: { size?: number; bold?: boolean; color?: string; strike?: boolean } = {}) =>
  new TextRun({ text, font: FONT, size: o.size ?? 20, bold: o.bold, color: o.color ?? INK, strike: o.strike });

const para = (children: TextRun[], o: ConstructorParameters<typeof Paragraph>[0] = {}) =>
  new Paragraph({ spacing: { after: 80, line: 276 }, ...(o as object), children });

const heading = (text: string) =>
  new Paragraph({
    keepNext: true,
    spacing: { before: 300, after: 140 },
    border: { left: { style: BorderStyle.SINGLE, size: 24, color: RED, space: 8 } },
    children: [t(text, { size: 26, bold: true })],
  });

const bullet = (text: string, ref = "dots") =>
  new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60, line: 264 }, children: [t(text, { size: 19 })] });

const cell = (
  children: Paragraph[],
  width: number,
  o: { fill?: string; borders?: object; margins?: { top: number; bottom: number; left: number; right: number } } = {},
) =>
  new TableCell({
    width: { size: width, type: WidthType.DXA },
    children,
    borders: (o.borders ?? thin) as never,
    margins: o.margins ?? { top: 100, bottom: 100, left: 140, right: 140 },
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
  });

export function buildDocx(p: Proposal, assets: BrandAssets | null): Document {
  const $ = (n: number) => money(n, p.currency);
  const kids: (Paragraph | Table)[] = [];
  const logoH = 26;

  /* cover */
  kids.push(para([t(p.subtitle, { size: 20, color: GREY })], { spacing: { before: 200, after: 140 } }));
  kids.push(para([t(p.headline, { size: 64, bold: true })], { spacing: { after: 0, line: 800, lineRule: LineRuleType.EXACT } }));
  kids.push(para([t(p.headlineAccent, { size: 64, bold: true, color: RED })], { spacing: { after: 320, line: 800, lineRule: LineRuleType.EXACT } }));

  const metaW = [2900, 2346, 2345, 2345];
  const meta: [string, string, string][] = [
    ["Prepared for", p.clientName || "Client name", p.clientCompany],
    ["Prepared by", p.preparedBy, BRAND.name],
    ["Date", fmtDate(p.date), ""],
    ["Valid until", validUntil(p.date, p.validDays), ""],
  ];
  kids.push(
    new Table({
      width: { size: W, type: WidthType.DXA },
      columnWidths: metaW,
      rows: [
        new TableRow({
          children: meta.map(([l, v, s], i) =>
            cell(
              [
                para([t(l, { size: 16, color: GREY })], { spacing: { after: 30 } }),
                para([t(v, { size: 20, bold: true })], { spacing: { after: 0 } }),
                ...(s ? [para([t(s, { size: 17, color: GREY })], { spacing: { after: 0 } })] : []),
              ],
              metaW[i],
            ),
          ),
        }),
      ],
    }),
  );

  if (p.intro) {
    kids.push(heading("Overview"));
    kids.push(para([t(p.intro, { color: "3A3A3F" })], { spacing: { after: 60, line: 300 } }));
  }

  /* packages */
  kids.push(heading("Choose your package"));
  const n = p.packages.length;
  const gap = 160;
  const cw = Math.floor((W - gap * (n - 1)) / n);
  const widths: number[] = [];
  const pkCells: TableCell[] = [];
  p.packages.forEach((pk, i) => {
    const disc = pk.discountPct > 0;
    pkCells.push(
      cell(
        [
          para([t(pk.name + (pk.recommended ? "  (Recommended)" : ""), { size: 26, bold: true, color: pk.recommended ? RED : INK })], { spacing: { after: 40 } }),
          para([t(pk.tagline, { size: 18, color: GREY })], { spacing: { after: 140 } }),
          para(
            [t($(finalPrice(pk)), { size: 52, bold: true, color: pk.recommended ? RED : INK }), ...(disc ? [t("   "), t($(pk.price), { size: 22, color: "9A9AA0", strike: true })] : [])],
            { spacing: { after: 20 } },
          ),
          para([t(`${disc ? `${pk.discountPct}% off · ${p.discountLabel}` : "One-time payment"} · plus ${p.taxLabel}`, { size: 16, color: GREY })], { spacing: { after: 160 } }),
          ...pk.features.map((f) => bullet(f)),
        ],
        cw,
        {
          borders: { ...thin, top: b(pk.recommended ? RED : "CFCFD4", 24) },
          margins: { top: 200, bottom: 160, left: 220, right: 220 },
        },
      ),
    );
    widths.push(cw);
    if (i < n - 1) {
      pkCells.push(cell([para([t("")], { spacing: { after: 0 } })], gap, { borders: { top: none, bottom: none, left: none, right: none } }));
      widths.push(gap);
    }
  });
  kids.push(new Table({ width: { size: cw * n + gap * (n - 1), type: WidthType.DXA }, columnWidths: widths, rows: [new TableRow({ cantSplit: true, children: pkCells })] }));

  /* comparison */
  const rows = comparisonRows(p.packages);
  if (n > 1 && rows.length) {
    kids.push(heading("Side-by-side comparison"));
    const first = Math.floor(W * 0.46);
    const other = Math.floor((W - first) / n);
    const cols = [first, ...p.packages.map(() => other)];
    const total = cols.reduce((a, c) => a + c, 0);
    const head = (text: string, w: number, center: boolean, color = GREY) =>
      cell([para([t(text, { size: 17, bold: true, color })], { alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { after: 0 } })], w, { fill: SOFT });
    kids.push(
      new Table({
        width: { size: total, type: WidthType.DXA },
        columnWidths: cols,
        rows: [
          new TableRow({ tableHeader: true, children: [head("What is included", cols[0], false), ...p.packages.map((pk, i) => head(pk.name, cols[i + 1], true, pk.recommended ? RED : GREY))] }),
          ...rows.map(
            (r) =>
              new TableRow({
                cantSplit: true,
                children: [
                  cell([para([t(r.label, { size: 19 })], { spacing: { after: 0 } })], cols[0]),
                  ...r.has.map((h, i) => cell([para([t(h ? "✓" : "–", { bold: true, color: h ? RED : "B5B5BB" })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], cols[i + 1])),
                ],
              }),
          ),
          new TableRow({
            children: [
              cell([para([t("Your price", { size: 19, bold: true })], { spacing: { after: 0 } })], cols[0], { fill: SOFT }),
              ...p.packages.map((pk, i) => cell([para([t($(finalPrice(pk)), { size: 20, bold: true, color: pk.recommended ? RED : INK })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], cols[i + 1], { fill: SOFT })),
            ],
          }),
        ],
      }),
    );
  }

  /* add-ons */
  if (p.addOns.length) {
    kids.push(heading("Optional add-ons"));
    const cols = [Math.floor(W * 0.7), W - Math.floor(W * 0.7)];
    kids.push(
      new Table({
        width: { size: W, type: WidthType.DXA },
        columnWidths: cols,
        rows: p.addOns.map(
          (a) =>
            new TableRow({
              cantSplit: true,
              children: [
                cell([para([t(a.label, { size: 19 })], { spacing: { after: 0 } })], cols[0]),
                cell([para([t(a.price, { size: 19, bold: true })], { alignment: AlignmentType.RIGHT, spacing: { after: 0 } })], cols[1]),
              ],
            }),
        ),
      }),
    );
  }

  /* payment */
  kids.push(heading("Payment schedule"));
  const pc = [3000, 2200, 2536, 2200];
  const hd = (text: string, w: number, right: boolean) =>
    cell([para([t(text, { size: 17, bold: true, color: GREY })], { alignment: right ? AlignmentType.RIGHT : AlignmentType.LEFT, spacing: { after: 0 } })], w, { fill: SOFT });
  kids.push(
    new Table({
      width: { size: W, type: WidthType.DXA },
      columnWidths: pc,
      rows: [
        new TableRow({ tableHeader: true, children: [hd("Package", pc[0], false), hd("Total", pc[1], true), hd(`Deposit to start (${p.depositPct}%)`, pc[2], true), hd("Balance on launch", pc[3], true)] }),
        ...p.packages.map((pk) => {
          const dep = depositOf(pk, p.depositPct);
          const r = (text: string, w: number, o: { bold?: boolean; color?: string } = {}) =>
            cell([para([t(text, { size: 19, ...o })], { alignment: w === pc[0] ? AlignmentType.LEFT : AlignmentType.RIGHT, spacing: { after: 0 } })], w);
          return new TableRow({
            cantSplit: true,
            children: [r(pk.name, pc[0], { bold: true }), r($(finalPrice(pk)), pc[1]), r($(dep), pc[2], { bold: true, color: RED }), r($(finalPrice(pk) - dep), pc[3])],
          });
        }),
      ],
    }),
  );
  kids.push(
    para(
      [t(`All amounts in ${p.currency}. ${p.taxLabel} (${p.taxRate}%) is added to each invoice.${p.paymentMethods ? ` Accepted payment methods: ${p.paymentMethods}` : ""}${p.paymentNotes ? ` ${p.paymentNotes}` : ""}`, { size: 17, color: GREY })],
      { spacing: { before: 120, after: 60 } },
    ),
  );

  /* terms + steps */
  if (p.terms.length) {
    kids.push(heading("Terms"));
    p.terms.forEach((x) => kids.push(bullet(x)));
  }
  if (p.nextSteps.length) {
    kids.push(heading("Next steps"));
    p.nextSteps.forEach((x) => kids.push(bullet(x, "steps")));
  }

  /* acceptance */
  kids.push(heading("Acceptance"));
  const half = [W / 2 - 80, 160, W / 2 - 80];
  const sign = (who: string, name: string) => [
    para([t(who, { size: 20, bold: true })], { spacing: { after: 20 } }),
    para([t(name, { size: 17, color: GREY })], { spacing: { after: 360 } }),
    ...["Signature", "Date"].map((l) =>
      new Paragraph({ spacing: { before: 280, after: 40 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: INK, space: 2 } }, children: [t(l, { size: 15, color: GREY })] }),
    ),
  ];
  kids.push(
    new Table({
      width: { size: W, type: WidthType.DXA },
      columnWidths: half,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            cell(sign("Client", p.clientName || p.clientCompany), half[0], { margins: { top: 160, bottom: 160, left: 200, right: 200 } }),
            cell([para([t("")], { spacing: { after: 0 } })], half[1], { borders: { top: none, bottom: none, left: none, right: none } }),
            cell(sign(BRAND.name, p.preparedBy), half[2], { margins: { top: 160, bottom: 160, left: 200, right: 200 } }),
          ],
        }),
      ],
    }),
  );
  if (p.closing) kids.push(para([t(p.closing, { size: 26, bold: true, color: RED })], { spacing: { before: 300, after: 0 } }));

  /* header: logo + reference, faint X watermark behind the page */
  const headerRuns: (TextRun | ImageRun)[] = [];
  if (assets) {
    headerRuns.push(new ImageRun({ type: "png", data: u8(assets.logo.dataUrl), transformation: { width: Math.round((logoH * assets.logo.w) / assets.logo.h), height: logoH } }));
    const wm = 440;
    headerRuns.push(
      new ImageRun({
        type: "png",
        data: u8(assets.markFaint.dataUrl),
        transformation: { width: wm, height: Math.round((wm * assets.markFaint.h) / assets.markFaint.w) },
        floating: {
          horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, align: HorizontalPositionAlign.CENTER },
          verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, align: VerticalPositionAlign.CENTER },
          behindDocument: true,
          allowOverlap: true,
          wrap: { type: TextWrappingType.NONE },
        },
      }),
    );
  } else headerRuns.push(new TextRun({ text: BRAND.name, font: FONT, bold: true, size: 24 }));
  headerRuns.push(new TextRun({ text: `\tProposal ${p.ref}`, font: FONT, size: 18, bold: true, color: RED }));

  return new Document({
    creator: BRAND.name,
    title: `${p.ref} – ${p.headline} ${p.headlineAccent}`,
    styles: { default: { document: { run: { font: FONT, size: 20, color: INK } } } },
    numbering: {
      config: [
        { reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { run: { color: RED }, paragraph: { indent: { left: 300, hanging: 220 } } } }] },
        { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { run: { color: RED, bold: true }, paragraph: { indent: { left: 340, hanging: 340 } } } }] },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1100, left: 1152, right: 1152, header: 560, footer: 500 } } },
        headers: {
          default: new Header({
            children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: W }], border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 8 } }, children: headerRuns })],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                tabStops: [{ type: TabStopType.RIGHT, position: W }],
                border: { top: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 8 } },
                children: [
                  new TextRun({ text: BRAND.name, font: FONT, size: 15, bold: true, color: RED }),
                  new TextRun({ text: `  ·  ${BRAND.site}\t${p.ref}  ·  Page `, font: FONT, size: 15, color: GREY }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, color: GREY }),
                  new TextRun({ text: " of ", font: FONT, size: 15, color: GREY }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 15, color: GREY }),
                ],
              }),
            ],
          }),
        },
        children: kids,
      },
    ],
  });
}

export async function exportDocx(p: Proposal, assets: BrandAssets) {
  const blob = await Packer.toBlob(buildDocx(p, assets));
  download(blob, `${fileBase(p)}.docx`);
}
