import type { CSSProperties, ReactNode } from "react";
import { BRAND, type BrandAssets } from "./brand";
import { comparisonRows, depositOf, finalPrice, fmtDate, money, validUntil } from "./calc";
import type { Proposal } from "./types";

export const PREVIEW_W = 794; // A4 at 96dpi

const RED = BRAND.red;
const INK = "#141414";
const GREY = "#6B6B70";
const LINE = "#E7E7EA";
const SOFT = "#F6F6F7";
const FONT = `"Inter","Helvetica Neue",Arial,sans-serif`;

const card: CSSProperties = {
  border: `1px solid ${LINE}`,
  borderRadius: 10,
  background: "rgba(255,255,255,0.85)",
};
const th: CSSProperties = {
  padding: "10px 14px",
  fontSize: 10.5,
  fontWeight: 700,
  color: GREY,
  textAlign: "left",
  background: SOFT,
  borderBottom: `1px solid ${LINE}`,
};
const td: CSSProperties = { padding: "10px 14px", fontSize: 11.5, borderBottom: `1px solid ${LINE}` };

function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div data-pdf-block style={{ marginBottom: 22 }}>
      {title && (
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
          <span style={{ width: 4, height: 16, borderRadius: 2, background: RED, display: "block" }} />
          <span style={{ fontSize: 15, fontWeight: 700 }}>{title}</span>
        </div>
      )}
      {children}
    </div>
  );
}

function Check() {
  return (
    <span
      style={{
        width: 14,
        height: 14,
        borderRadius: 7,
        background: "rgba(222,15,63,0.1)",
        color: RED,
        fontSize: 9,
        fontWeight: 700,
        lineHeight: "14px",
        textAlign: "center",
        flex: "none",
        display: "block",
        marginTop: 1,
      }}
    >
      ✓
    </span>
  );
}

export default function ProposalPreview({ p, assets }: { p: Proposal; assets: BrandAssets | null }) {
  const $ = (n: number) => money(n, p.currency);
  const rows = comparisonRows(p.packages);
  const cols = Math.min(Math.max(p.packages.length, 1), 3);
  const showCompare = p.packages.length > 1 && rows.length > 0;

  return (
    <div
      data-proposal-root
      style={{
        position: "relative",
        width: PREVIEW_W,
        minHeight: 1123,
        boxSizing: "border-box",
        padding: "36px 48px 28px",
        background: "#fff",
        color: INK,
        fontFamily: FONT,
        lineHeight: 1.45,
        overflow: "hidden",
      }}
    >
      {assets && (
        <img
          src={assets.mark.dataUrl}
          alt=""
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: 440,
            transform: "translate(-50%,-50%)",
            opacity: 0.045,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        {/* Header (repeated on every page of the PDF) */}
        <div
          data-pdf-header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 14,
            marginBottom: 28,
            borderBottom: `1px solid ${LINE}`,
          }}
        >
          {assets ? (
            <img
              src={assets.logo.dataUrl}
              alt={BRAND.name}
              style={{ height: 30, width: (30 * assets.logo.w) / assets.logo.h, display: "block" }}
            />
          ) : (
            <span style={{ fontWeight: 800, letterSpacing: 1 }}>{BRAND.name}</span>
          )}
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: GREY }}>Proposal reference</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: RED }}>{p.ref}</div>
          </div>
        </div>

        {/* Cover */}
        <Block>
          <div style={{ fontSize: 12, color: GREY, marginBottom: 10 }}>{p.subtitle}</div>
          <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 }}>{p.headline}</div>
          <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1, color: RED, marginBottom: 22 }}>
            {p.headlineAccent}
          </div>
          <div style={{ ...card, display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr 1fr", padding: "14px 18px", gap: 14 }}>
            {[
              ["Prepared for", p.clientName || "Client name", p.clientCompany],
              ["Prepared by", p.preparedBy, BRAND.name],
              ["Date", fmtDate(p.date), ""],
              ["Valid until", validUntil(p.date, p.validDays), ""],
            ].map(([label, value, sub]) => (
              <div key={label}>
                <div style={{ fontSize: 10, color: GREY, marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{value}</div>
                {sub && <div style={{ fontSize: 10.5, color: GREY }}>{sub}</div>}
              </div>
            ))}
          </div>
        </Block>

        {p.intro && (
          <Block title="Overview">
            <div style={{ fontSize: 12.5, color: "#3A3A3F", lineHeight: 1.6 }}>{p.intro}</div>
          </Block>
        )}

        {/* Packages */}
        <Block title="Choose your package">
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14 }}>
            {p.packages.map((pk) => {
              const fin = finalPrice(pk);
              const disc = pk.discountPct > 0;
              return (
                <div key={pk.id} style={{ ...card, position: "relative", overflow: "hidden", padding: "20px 18px 18px" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: pk.recommended ? RED : "#CFCFD4" }} />
                  {pk.recommended && (
                    <span
                      style={{
                        position: "absolute",
                        top: 14,
                        right: 14,
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#fff",
                        background: RED,
                        borderRadius: 99,
                        padding: "3px 9px",
                      }}
                    >
                      Recommended
                    </span>
                  )}
                  <div style={{ fontSize: 16, fontWeight: 800 }}>{pk.name}</div>
                  <div style={{ fontSize: 11, color: GREY, margin: "3px 0 14px", minHeight: 30 }}>{pk.tagline}</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, color: pk.recommended ? RED : INK }}>{$(fin)}</span>
                    {disc && <span style={{ fontSize: 13, color: "#9A9AA0", textDecoration: "line-through" }}>{$(pk.price)}</span>}
                  </div>
                  <div style={{ fontSize: 10, color: GREY, margin: "4px 0 16px" }}>
                    {disc ? `${pk.discountPct}% off · ${p.discountLabel}` : "One-time payment"} · plus {p.taxLabel}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {pk.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: 8, fontSize: 11.5, alignItems: "flex-start" }}>
                        <Check />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Block>

        {/* Comparison */}
        {showCompare && (
          <Block title="Side-by-side comparison">
            <div style={{ ...card, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={th}>What is included</th>
                    {p.packages.map((pk) => (
                      <th key={pk.id} style={{ ...th, textAlign: "center", color: pk.recommended ? RED : GREY }}>
                        {pk.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td style={td}>{r.label}</td>
                      {r.has.map((h, j) => (
                        <td key={j} style={{ ...td, textAlign: "center", color: h ? RED : "#B5B5BB", fontWeight: 700 }}>
                          {h ? "✓" : "–"}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td style={{ ...td, fontWeight: 700, borderBottom: "none", background: SOFT }}>Your price</td>
                    {p.packages.map((pk) => (
                      <td key={pk.id} style={{ ...td, textAlign: "center", fontWeight: 800, borderBottom: "none", background: SOFT, color: pk.recommended ? RED : INK }}>
                        {$(finalPrice(pk))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Block>
        )}

        {/* Add-ons */}
        {p.addOns.length > 0 && (
          <Block title="Optional add-ons">
            <div style={{ ...card, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {p.addOns.map((a, i) => (
                    <tr key={a.id}>
                      <td style={{ ...td, borderBottom: i === p.addOns.length - 1 ? "none" : td.borderBottom }}>{a.label}</td>
                      <td style={{ ...td, textAlign: "right", fontWeight: 700, borderBottom: i === p.addOns.length - 1 ? "none" : td.borderBottom }}>
                        {a.price}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Block>
        )}

        {/* Payment */}
        <Block title="Payment schedule">
          <div style={{ ...card, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={th}>Package</th>
                  <th style={{ ...th, textAlign: "right" }}>Total</th>
                  <th style={{ ...th, textAlign: "right" }}>Deposit to start ({p.depositPct}%)</th>
                  <th style={{ ...th, textAlign: "right" }}>Balance on launch</th>
                </tr>
              </thead>
              <tbody>
                {p.packages.map((pk, i) => {
                  const last = i === p.packages.length - 1;
                  const b = last ? "none" : td.borderBottom;
                  const dep = depositOf(pk, p.depositPct);
                  return (
                    <tr key={pk.id}>
                      <td style={{ ...td, fontWeight: 700, borderBottom: b }}>{pk.name}</td>
                      <td style={{ ...td, textAlign: "right", borderBottom: b }}>{$(finalPrice(pk))}</td>
                      <td style={{ ...td, textAlign: "right", borderBottom: b, color: RED, fontWeight: 700 }}>{$(dep)}</td>
                      <td style={{ ...td, textAlign: "right", borderBottom: b }}>{$(finalPrice(pk) - dep)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: 10.5, color: GREY, marginTop: 10, lineHeight: 1.6 }}>
            All amounts in {p.currency}. {p.taxLabel} ({p.taxRate}%) is added to each invoice.
            {p.paymentMethods && <> Accepted payment methods: {p.paymentMethods}</>}
            {p.paymentNotes && <> {p.paymentNotes}</>}
          </div>
        </Block>

        {/* Terms */}
        {p.terms.length > 0 && (
          <Block title="Terms">
            <div style={{ ...card, padding: "14px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
              {p.terms.map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 10, fontSize: 11.5, alignItems: "flex-start" }}>
                  <span style={{ width: 5, height: 5, borderRadius: 3, background: RED, flex: "none", display: "block", marginTop: 6 }} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </Block>
        )}

        {/* Next steps */}
        {p.nextSteps.length > 0 && (
          <Block title="Next steps">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {p.nextSteps.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 12 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      background: RED,
                      color: "#fff",
                      fontSize: 10.5,
                      fontWeight: 700,
                      lineHeight: "22px",
                      textAlign: "center",
                      flex: "none",
                      display: "block",
                    }}
                  >
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </Block>
        )}

        {/* Acceptance */}
        <Block title="Acceptance">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[
              ["Client", p.clientName || p.clientCompany],
              [BRAND.name, p.preparedBy],
            ].map(([who, name]) => (
              <div key={who} style={{ ...card, padding: "14px 18px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>{who}</div>
                <div style={{ fontSize: 10.5, color: GREY, marginBottom: 26 }}>{name}</div>
                {["Signature", "Date"].map((l) => (
                  <div key={l} style={{ borderBottom: `1px solid ${INK}`, height: 20, marginBottom: 6 }}>
                    <span style={{ fontSize: 9, color: GREY }}>{l}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Block>

        {p.closing && (
          <Block>
            <div style={{ fontSize: 15, fontWeight: 800, color: RED }}>{p.closing}</div>
          </Block>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9.5, color: GREY, borderTop: `1px solid ${LINE}`, paddingTop: 10 }}>
          <span>
            {BRAND.name} · {BRAND.site}
          </span>
          <span>{p.ref}</span>
        </div>
      </div>
    </div>
  );
}
