import {
  Document,
  Image,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { BRAND, type BrandAssets } from "./brand";
import {
  comparisonRows,
  depositOf,
  finalPrice,
  fmtDate,
  money,
  validUntil,
} from "./calc";
import type { Proposal } from "./types";

const RED = BRAND.red;
const INK = "#141414";
const GREY = "#6B6B70";
const LINE = "#E7E7EA";
const SOFT = "#F6F6F7";

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: INK,
    backgroundColor: "#FFFFFF",
    paddingTop: 74,
    paddingBottom: 46,
    paddingHorizontal: 40,
    lineHeight: 1.45,
  },
  header: {
    position: "absolute",
    top: 22,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: LINE,
    paddingTop: 8,
    fontSize: 8,
    color: GREY,
  },
  block: {
    marginBottom: 16,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 9,
  },
  sectionBar: {
    width: 3,
    height: 12,
    borderRadius: 1.5,
    backgroundColor: RED,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontWeight: 700,
    color: INK,
  },
  card: {
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  thRow: {
    flexDirection: "row",
    backgroundColor: SOFT,
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  thText: {
    fontSize: 8.5,
    fontWeight: 700,
    color: GREY,
  },
  trRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    paddingVertical: 7.5,
    paddingHorizontal: 11,
  },
  trLast: {
    borderBottomWidth: 0,
  },
});

function CheckIcon({ circle = true }: { circle?: boolean }) {
  const icon = (
    <Svg viewBox="0 0 16 16" style={{ width: 9, height: 9 }}>
      <Path
        d="M3 8.5 L6.5 12 L13 4.5"
        stroke={RED}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );

  if (!circle) return icon;

  return (
    <View
      style={{
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#FBE7EC",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 1,
      }}
    >
      {icon}
    </View>
  );
}

function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={s.block} wrap={false}>
      {title && (
        <View style={s.sectionHead}>
          <View style={s.sectionBar} />
          <Text style={s.sectionTitle}>{title}</Text>
        </View>
      )}
      {children}
    </View>
  );
}

export default function ProposalPdf({ p, assets }: { p: Proposal; assets: BrandAssets }) {
  const $ = (n: number) => money(n, p.currency);
  const rows = comparisonRows(p.packages);
  const showCompare = p.packages.length > 1 && rows.length > 0;

  // US Letter (612 x 792 pt) centered faint watermark
  const wmW = 310;
  const wmH = (wmW * assets.markFaint.h) / assets.markFaint.w;
  const logoH = 22;
  const logoW = (logoH * assets.logo.w) / assets.logo.h;

  const metaCols: [string, string, string, number][] = [
    ["Prepared for", p.clientName || "Client name", p.clientCompany, 1.3],
    ["Prepared by", p.preparedBy, BRAND.name, 1],
    ["Date", fmtDate(p.date), "", 1],
    ["Valid until", validUntil(p.date, p.validDays), "", 1],
  ];

  return (
    <Document title={`${p.ref} - ${BRAND.name}`} author={p.preparedBy || BRAND.name}>
      <Page size="LETTER" style={s.page}>
        {/* Faint watermark repeated on every page */}
        <Image
          fixed
          src={assets.markFaint.dataUrl}
          style={{
            position: "absolute",
            width: wmW,
            height: wmH,
            left: (612 - wmW) / 2,
            top: (792 - wmH) / 2,
          }}
        />

        {/* Header repeated on every page */}
        <View fixed style={s.header}>
          <Image src={assets.logo.dataUrl} style={{ width: logoW, height: logoH }} />
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 8, color: GREY, marginBottom: 1 }}>
              Proposal reference
            </Text>
            <Text style={{ fontSize: 10.5, fontWeight: 700, color: RED }}>
              {p.ref}
            </Text>
          </View>
        </View>

        {/* Cover */}
        <Section>
          <Text style={{ fontSize: 9.5, color: GREY, marginBottom: 6 }}>
            {p.subtitle}
          </Text>
          <Text style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.12, color: INK }}>
            {p.headline}
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.12,
              color: RED,
              marginBottom: 16,
            }}
          >
            {p.headlineAccent}
          </Text>

          <View
            style={{
              ...s.card,
              flexDirection: "row",
              paddingVertical: 11,
              paddingHorizontal: 14,
              gap: 10,
            }}
          >
            {metaCols.map(([label, value, sub, flex]) => (
              <View key={label} style={{ flex }}>
                <Text style={{ fontSize: 8, color: GREY, marginBottom: 2 }}>
                  {label}
                </Text>
                <Text style={{ fontSize: 9.5, fontWeight: 700, color: INK }}>
                  {value}
                </Text>
                {!!sub && (
                  <Text style={{ fontSize: 8.5, color: GREY, marginTop: 1 }}>
                    {sub}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </Section>

        {/* Overview */}
        {!!p.intro && (
          <Section title="Overview">
            <Text style={{ fontSize: 9.5, color: "#3A3A3F", lineHeight: 1.55 }}>
              {p.intro}
            </Text>
          </Section>
        )}

        {/* Packages */}
        <Section title="Choose your package">
          <View style={{ flexDirection: "row", gap: 11 }}>
            {p.packages.slice(0, 3).map((pk) => {
              const fin = finalPrice(pk);
              const disc = pk.discountPct > 0;
              return (
                <View key={pk.id} style={{ ...s.card, flex: 1, overflow: "hidden" }}>
                  <View
                    style={{
                      height: 3,
                      backgroundColor: pk.recommended ? RED : "#CFCFD4",
                    }}
                  />
                  <View style={{ padding: 14, paddingTop: 13 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 6,
                      }}
                    >
                      <Text style={{ fontSize: 12.5, fontWeight: 700, flex: 1 }}>
                        {pk.name}
                      </Text>
                      {pk.recommended && (
                        <View
                          style={{
                            backgroundColor: RED,
                            borderRadius: 99,
                            paddingHorizontal: 7,
                            paddingVertical: 2.5,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 7,
                              fontWeight: 700,
                              color: "#FFFFFF",
                            }}
                          >
                            Recommended
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      style={{
                        fontSize: 8.5,
                        color: GREY,
                        marginTop: 2,
                        marginBottom: 10,
                        minHeight: 22,
                      }}
                    >
                      {pk.tagline}
                    </Text>

                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "flex-end",
                        gap: 6,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          color: pk.recommended ? RED : INK,
                          lineHeight: 1.1,
                        }}
                      >
                        {$(fin)}
                      </Text>
                      {disc && (
                        <Text
                          style={{
                            fontSize: 10,
                            color: "#9A9AA0",
                            textDecoration: "line-through",
                            paddingBottom: 2.5,
                          }}
                        >
                          {$(pk.price)}
                        </Text>
                      )}
                    </View>

                    <Text
                      style={{
                        fontSize: 8,
                        color: GREY,
                        marginTop: 3,
                        marginBottom: 12,
                      }}
                    >
                      {disc
                        ? `${pk.discountPct}% off · ${p.discountLabel}`
                        : "One-time payment"}{" "}
                      · plus {p.taxLabel}
                    </Text>

                    <View style={{ gap: 6 }}>
                      {pk.features.map((f, i) => (
                        <View
                          key={i}
                          style={{
                            flexDirection: "row",
                            alignItems: "flex-start",
                            gap: 6,
                          }}
                        >
                          <CheckIcon />
                          <Text
                            style={{
                              flex: 1,
                              fontSize: 8.8,
                              color: INK,
                              lineHeight: 1.35,
                            }}
                          >
                            {f}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </Section>

        {/* Side-by-side comparison */}
        {showCompare && (
          <Section title="Side-by-side comparison">
            <View style={{ ...s.card, overflow: "hidden" }}>
              <View style={s.thRow}>
                <Text style={{ ...s.thText, flex: 2.6 }}>What is included</Text>
                {p.packages.map((pk) => (
                  <Text
                    key={pk.id}
                    style={{
                      ...s.thText,
                      flex: 1,
                      textAlign: "center",
                      color: pk.recommended ? RED : GREY,
                    }}
                  >
                    {pk.name}
                  </Text>
                ))}
              </View>

              {rows.map((r, i) => (
                <View key={i} style={s.trRow}>
                  <Text style={{ flex: 2.6, fontSize: 9, color: INK }}>
                    {r.label}
                  </Text>
                  {r.has.map((h, j) => (
                    <View
                      key={j}
                      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                    >
                      {h ? (
                        <CheckIcon circle={false} />
                      ) : (
                        <Text style={{ fontSize: 9, fontWeight: 700, color: "#B5B5BB" }}>
                          –
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              ))}

              <View style={{ ...s.trRow, ...s.trLast, backgroundColor: SOFT }}>
                <Text style={{ flex: 2.6, fontSize: 9, fontWeight: 700, color: INK }}>
                  Your price
                </Text>
                {p.packages.map((pk) => (
                  <Text
                    key={pk.id}
                    style={{
                      flex: 1,
                      textAlign: "center",
                      fontSize: 9.5,
                      fontWeight: 700,
                      color: pk.recommended ? RED : INK,
                    }}
                  >
                    {$(finalPrice(pk))}
                  </Text>
                ))}
              </View>
            </View>
          </Section>
        )}

        {/* Optional add-ons */}
        {p.addOns.length > 0 && (
          <Section title="Optional add-ons">
            <View style={{ ...s.card, overflow: "hidden" }}>
              {p.addOns.map((a, i) => (
                <View
                  key={a.id}
                  style={i === p.addOns.length - 1 ? [s.trRow, s.trLast] : s.trRow}
                >
                  <Text style={{ flex: 1, fontSize: 9, color: INK }}>
                    {a.label}
                  </Text>
                  <Text style={{ fontSize: 9, fontWeight: 700, color: INK }}>
                    {a.price}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Payment schedule */}
        <Section title="Payment schedule">
          <View style={{ ...s.card, overflow: "hidden" }}>
            <View style={s.thRow}>
              <Text style={{ ...s.thText, flex: 1.4 }}>Package</Text>
              <Text style={{ ...s.thText, flex: 1, textAlign: "right" }}>Total</Text>
              <Text style={{ ...s.thText, flex: 1.3, textAlign: "right" }}>
                Deposit to start ({p.depositPct}%)
              </Text>
              <Text style={{ ...s.thText, flex: 1.2, textAlign: "right" }}>
                Balance on launch
              </Text>
            </View>

            {p.packages.map((pk, i) => {
              const dep = depositOf(pk, p.depositPct);
              const last = i === p.packages.length - 1;
              return (
                <View key={pk.id} style={last ? [s.trRow, s.trLast] : s.trRow}>
                  <Text style={{ flex: 1.4, fontSize: 9, fontWeight: 700 }}>
                    {pk.name}
                  </Text>
                  <Text style={{ flex: 1, fontSize: 9, textAlign: "right" }}>
                    {$(finalPrice(pk))}
                  </Text>
                  <Text
                    style={{
                      flex: 1.3,
                      fontSize: 9,
                      fontWeight: 700,
                      color: RED,
                      textAlign: "right",
                    }}
                  >
                    {$(dep)}
                  </Text>
                  <Text style={{ flex: 1.2, fontSize: 9, textAlign: "right" }}>
                    {$(finalPrice(pk) - dep)}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text style={{ fontSize: 8.2, color: GREY, marginTop: 7, lineHeight: 1.5 }}>
            All amounts in {p.currency}. {p.taxLabel} ({p.taxRate}%) is added to
            each invoice.
            {p.paymentMethods ? ` Accepted payment methods: ${p.paymentMethods}` : ""}
            {p.paymentNotes ? ` ${p.paymentNotes}` : ""}
          </Text>
        </Section>

        {/* Terms */}
        {p.terms.length > 0 && (
          <Section title="Terms">
            <View style={{ ...s.card, paddingVertical: 11, paddingHorizontal: 14, gap: 6 }}>
              {p.terms.map((t, i) => (
                <View
                  key={i}
                  style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}
                >
                  <View
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: RED,
                      marginTop: 4.5,
                    }}
                  />
                  <Text style={{ flex: 1, fontSize: 8.8, color: INK, lineHeight: 1.4 }}>
                    {t}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Next steps */}
        {p.nextSteps.length > 0 && (
          <Section title="Next steps">
            <View style={{ gap: 7 }}>
              {p.nextSteps.map((step, i) => (
                <View
                  key={i}
                  style={{ flexDirection: "row", alignItems: "center", gap: 9 }}
                >
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: RED,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        lineHeight: 1,
                      }}
                    >
                      {i + 1}
                    </Text>
                  </View>
                  <Text style={{ flex: 1, fontSize: 9.2, color: INK }}>{step}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Acceptance */}
        <Section title="Acceptance">
          <View style={{ flexDirection: "row", gap: 11 }}>
            {[
              ["Client", p.clientName || p.clientCompany],
              [BRAND.name, p.preparedBy],
            ].map(([who, name]) => (
              <View
                key={who}
                style={{
                  ...s.card,
                  flex: 1,
                  paddingVertical: 11,
                  paddingHorizontal: 14,
                }}
              >
                <Text style={{ fontSize: 9, fontWeight: 700, marginBottom: 2 }}>
                  {who}
                </Text>
                <Text style={{ fontSize: 8.5, color: GREY, marginBottom: 18 }}>
                  {name}
                </Text>
                {["Signature", "Date"].map((label) => (
                  <View
                    key={label}
                    style={{
                      borderBottomWidth: 1,
                      borderBottomColor: INK,
                      paddingBottom: 2,
                      marginBottom: 12,
                    }}
                  >
                    <Text style={{ fontSize: 7.5, color: GREY }}>{label}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </Section>

        {/* Closing */}
        {!!p.closing && (
          <Section>
            <Text style={{ fontSize: 11.5, fontWeight: 700, color: RED }}>
              {p.closing}
            </Text>
          </Section>
        )}

        {/* Footer repeated on every page */}
        <View fixed style={s.footer}>
          <Text>
            {BRAND.name}  ·  {BRAND.site}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${p.ref}  ·  Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}