import { LocalizedText as Text } from "@/components/LocalizedText";
import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { HexagramGlyph } from "@/components/OracleArt";
import { ElementalAtmosphere } from "@/components/ElementalAtmosphere";
import { SparkIcon } from "@/components/OracleIcons";
import { OracleClosingRitual } from "@/components/OracleClosingRitual";
import { OracleActionGuide } from "@/components/OracleActionGuide";
import { OracleDiscovery } from "@/components/OracleDiscovery";
import {
  Copy,
  Display,
  Eyebrow,
  OracleShell,
  Panel,
  oracleStyles as s,
} from "@/components/OracleShell";
import { Button, Check, ErrorText, Field, Loading } from "@/components/ui";
import { OracleGenerationSky } from "@/components/OracleGenerationSky";
import { api, money } from "@/lib/api";
import { latestCast, oracle, pendingCast } from "@/lib/oracle";
import Svg, { SvgXml } from "react-native-svg";
import { hexagramQuote, oracleCardSvg, shareOracle } from "@/lib/shareOracle";
import { useOracleCast } from "@/lib/useOracleCast";
import { useSession } from "@/lib/session";
import { colors, fonts } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";

/** Breaks long unbroken AI paragraphs into calm 2-sentence rhythm blocks for easier reading. */
function splitParagraphs(text: string): string[] {
  const raw = text.trim();
  if (!raw) return [];
  if (raw.includes("\n")) {
    return raw
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  if (raw.length < 110) return [raw];
  const sentences = raw.match(/[^.!?。！？]+[.!?。！？]+[”"'」』]*/g);
  if (!sentences || sentences.length <= 2) return [raw];
  const chunks: string[] = [];
  let buf = "";
  let count = 0;
  for (const s of sentences) {
    buf = (buf ? buf + (/[\u3400-\u9FFF]$/.test(buf) ? "" : " ") : "") + s.trim();
    count++;
    if (count >= 2 && buf.length >= 65) {
      chunks.push(buf);
      buf = "";
      count = 0;
    }
  }
  if (buf) {
    if (chunks.length && buf.length < 38) chunks[chunks.length - 1] += (/[\u3400-\u9FFF]$/.test(chunks[chunks.length - 1]) ? "" : " ") + buf;
    else chunks.push(buf);
  }
  return chunks;
}

export default function Reading() {
  const { t } = useI18n();
  const { id, canceled } = useLocalSearchParams<{
    id: string;
    canceled?: string;
  }>();
  const { cast, setCast, error, setError, reload } = useOracleCast(id);
  const { me, refresh } = useSession();
  const { width } = useWindowDimensions();
  const mobile = width < 800;
  const [busy, setBusy] = useState(false);
  const [voucher, setVoucher] = useState(false);
  const [plan, setPlan] = useState<"single" | "pack5">("single");
  const [guestEmail, setGuestEmail] = useState("");
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | "all">(1);
  const stepInitialized = useRef(false);
  const [note, setNote] = useState("");
  const [remember, setRemember] = useState(false);
  const [info, setInfo] = useState("");
  const [raw, setRaw] = useState(false);
  const [followupsOpen, setFollowupsOpen] = useState(false);
  const [follow, setFollow] = useState("");
  const [safety, setSafety] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const followRequest = useRef<{ id: string; question: string } | null>(null);
  const initialized = useRef(false);
  const imageRef = useRef<Svg | null>(null);
  const nativePng = () =>
    new Promise<string>((resolve, reject) => {
      if (!imageRef.current) {
        reject(new Error("Your card is not ready yet. Please try again."));
        return;
      }
      const timer = setTimeout(
        () => reject(new Error("Image export timed out. Please try again.")),
        8000,
      );
      imageRef.current.toDataURL(
        (data) => {
          clearTimeout(timer);
          resolve(data);
        },
        { width: 1080, height: 1920 },
      );
    });
  useEffect(() => {
    if (cast && !initialized.current) {
      setNote(cast.note);
      initialized.current = true;
    }
    if (cast && !stepInitialized.current) {
      stepInitialized.current = true;
      if (
        cast.premium ||
        ["queued", "generating", "refunding", "refunded"].includes(
          cast.premiumStatus,
        ) ||
        cast.order?.status === "pending"
      ) {
        setStep("all");
      }
    }
  }, [cast]);
  function goStep(next: 1 | 2 | 3 | "all") {
    setStep(next);
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await fn();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function signIn() {
    await pendingCast.set(id);
    router.push("/sign-in");
  }
  async function upgrade() {
    if (!me && plan === "pack5") return signIn();
    const email = guestEmail.trim();
    if (!me && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("Enter your email for your receipt to unlock instantly."));
      return;
    }
    await act(async () => {
      const res = await oracle("/oracle/casts/" + id + "/upgrade", {
        body: {
          digitalContentConsent: true,
          useVoucher: Boolean(me && voucher),
          plan,
          ...(!me ? { guestEmail: email } : {}),
        },
      });
      setCast(res.cast);
      if (res.payment.type === "stripe") {
        if (Platform.OS === "web")
          window.location.assign(res.payment.checkoutUrl);
        else {
          await WebBrowser.openBrowserAsync(res.payment.checkoutUrl);
          await reload();
        }
      } else if (res.payment.type === "none") await reload();
    });
  }
  if (!cast)
    return (
      <OracleShell>
        <View style={{ paddingVertical: 60 }}>
          {error ? (
            <Panel>
              <Display size={34}>Let’s reconnect.</Display>
              <Copy>{error}</Copy>
              <Button title="Try again" onPress={() => void reload()} />
              <Button
                title="Start a new reading"
                kind="secondary"
                onPress={() => router.push("/ask")}
              />
            </Panel>
          ) : (
            <Loading label="Opening your reading…" />
          )}
        </View>
      </OracleShell>
    );
  if (!cast.basis)
    return (
      <OracleShell>
        <View style={s.section}>
          <Display size={40}>Your ritual is waiting.</Display>
          <Copy muted>
            Your recorded lines are safe. Continue where you left off.
          </Copy>
          <Button
            title="Continue casting"
            onPress={() => router.replace("/cast/" + id)}
          />
        </View>
      </OracleShell>
    );
  const { primary, transformation, moving } = cast.basis;
  const premium = cast.premium;
  const paidWaiting = ["queued", "generating"].includes(cast.premiumStatus);
  return (
    <OracleShell>
      {Platform.OS !== "web" && (
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{
            position: "absolute",
            left: -3000,
            top: 0,
            width: 270,
            height: 480,
          }}
        >
          <SvgXml
            xml={oracleCardSvg(cast)}
            override={{ ref: imageRef, width: 270, height: 480 }}
          />
        </View>
      )}
      <View
        style={{
          width: "100%",
          maxWidth: 760,
          alignSelf: "center",
          gap: 28,
          paddingTop: 28,
          paddingBottom: 24,
        }}
      >
        <View
          style={{
            position: "relative",
            borderRadius: 22,
            borderWidth: 1,
            borderColor: "#5F5037",
            overflow: "hidden",
            padding: mobile ? 20 : 28,
            minHeight: mobile ? 164 : 186,
            justifyContent: "center",
          }}
        >
          <ElementalAtmosphere bits={primary.bits} height={240} />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 18,
              zIndex: 1,
            }}
          >
            <View style={{ flex: 1, gap: 6 }}>
              <Eyebrow love={cast.topic === "love"}>
                {t("HEXAGRAM")} {String(primary.number).padStart(2, "0")}
                {transformation
                  ? ` → ${String(transformation.number).padStart(2, "0")} ${t(transformation.name).toUpperCase()}`
                  : ""}
              </Eyebrow>
              <Display size={mobile ? 36 : 48}>{primary.name}</Display>
              <Text
                localize={false}
                style={{
                  color: "#E3D6EC",
                  fontSize: 15,
                  lineHeight: 24,
                  fontStyle: "italic",
                  marginTop: 4,
                }}
              >
                “{cast.question}”
              </Text>
            </View>
            <View
              style={{
                padding: 12,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: "#755F43",
                backgroundColor: "rgba(20, 17, 30, 0.72)",
              }}
            >
              <HexagramGlyph
                size={mobile ? 56 : 72}
                bits={primary.bits}
                moving={moving}
              />
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <View
            accessibilityRole="tablist"
            style={{ flexDirection: "row", flex: 1, gap: 8, minWidth: 240 }}
          >
            {(
              [
                [1, "1 · Insight"],
                [2, "2 · Two Doors"],
                [3, "3 · Deeper"],
              ] as const
            ).map(([num, label]) => {
              const active = step === num;
              const done = typeof step === "number" && step > num;
              return (
                <Pressable
                  key={num}
                  accessibilityRole="tab"
                  aria-selected={active}
                  accessibilityState={{ selected: active }}
                  onPress={() => goStep(num)}
                  style={{
                    flex: 1,
                    borderTopWidth: 2,
                    borderColor: active
                      ? colors.gold
                      : done
                        ? "#8E734B"
                        : colors.line,
                    paddingTop: 8,
                    paddingBottom: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: active
                        ? colors.gold
                        : done
                          ? colors.ink
                          : colors.muted,
                      fontWeight: active ? "600" : "400",
                    }}
                  >
                    {done ? "✓ " : ""}
                    {t(label)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => goStep(step === "all" ? 1 : "all")}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 99,
              borderWidth: 1,
              borderColor: step === "all" ? colors.gold : colors.line,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: step === "all" ? colors.gold : colors.muted,
              }}
            >
              {step === "all" ? "Guided view" : "Full view"}
            </Text>
          </Pressable>
        </View>

        <OracleDiscovery
          key={cast.id}
          cast={cast}
          stage={
            step === 1
              ? "insight"
              : step === 2
                ? "doors"
                : step === 3
                  ? "story"
                  : "all"
          }
          onNext={
            step === 1
              ? () => goStep(2)
              : step === 2
                ? () => goStep(3)
                : undefined
          }
          onUpdated={(next) =>
            setCast((previous) =>
              previous
                ? previous.updatedAt &&
                  next.updatedAt &&
                  previous.updatedAt > next.updatedAt
                  ? previous
                  : {
                      ...previous,
                      updatedAt: next.updatedAt,
                      glimpse: next.glimpse ?? previous.glimpse,
                      journey: next.journey,
                    }
                : next,
            )
          }
        />

        {step === 2 && (
          <View style={{ alignItems: "flex-start" }}>
            <Button
              title="← Back to insight"
              kind="ghost"
              onPress={() => goStep(1)}
            />
          </View>
        )}

        {(step === 3 || step === "all") && (
          <>
        {step === 3 && (
          <View style={{ alignItems: "flex-start" }}>
            <Button
              title="← Back to two doors"
              kind="ghost"
              onPress={() => goStep(2)}
            />
          </View>
        )}
        <View
          style={{
            borderWidth: 1,
            borderColor: "#5F5037",
            borderRadius: 16,
            padding: 18,
            backgroundColor: "#14121D",
            flexDirection: mobile ? "column" : "row",
            alignItems: mobile ? "stretch" : "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              flex: 1,
            }}
          >
            <HexagramGlyph size={42} bits={primary.bits} moving={moving} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  color: colors.gold,
                  fontSize: 10,
                  letterSpacing: 1.8,
                }}
              >
                {t("HEXAGRAM")} {String(primary.number).padStart(2, "0")} ·{" "}
                {t(primary.keyword).toUpperCase()}
              </Text>
              <Text
                localize={false}
                style={{
                  fontFamily: fonts.display,
                  fontStyle: "italic",
                  fontSize: 15,
                  color: colors.ink,
                  lineHeight: 22,
                }}
              >
                “{hexagramQuote(cast)}”
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Button
              title="Save 9:16 Story card  ↗"
              kind="secondary"
              disabled={busy}
              onPress={() => void act(() => shareOracle(cast, nativePng))}
            />
            <Button
              title={copiedQuote ? "Quote copied ✓" : "Copy hexagram quote"}
              kind="ghost"
              onPress={() => {
                const quote = `ORACLE ONE · ${t("HEXAGRAM")} ${String(primary.number).padStart(2, "0")} (${t(primary.name)})\n“${hexagramQuote(cast)}”`;
                if (
                  Platform.OS === "web" &&
                  typeof navigator !== "undefined" &&
                  navigator.clipboard
                ) {
                  void navigator.clipboard.writeText(quote).then(() => {
                    setCopiedQuote(true);
                    setTimeout(() => setCopiedQuote(false), 2400);
                  });
                } else {
                  void shareOracle(cast);
                }
              }}
            />
          </View>
        </View>

        <View style={{ gap: 22 }}>
          <View style={{ gap: 12 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: raw }}
              onPress={() => setRaw(!raw)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 14,
                paddingHorizontal: 18,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: colors.line,
                backgroundColor: "#1B1626",
              }}
            >
              <Text style={{ color: colors.ink, fontSize: 13 }}>
                {raw
                  ? "Hide hexagram symbolism & coin record"
                  : "View hexagram symbolism & coin record"}
              </Text>
              <Text style={{ color: colors.gold, fontSize: 15 }}>
                {raw ? "−" : "＋"}
              </Text>
            </Pressable>
            {raw && (
              <Panel>
                <Eyebrow>THE SYMBOLIC STARTING POINT</Eyebrow>
                <Text style={s.subheading}>
                  {primary.keyword}, in this moment.
                </Text>
                <Copy>{primary.meaning}</Copy>
                <View
                  style={{
                    borderTopWidth: 1,
                    borderColor: colors.line,
                    paddingTop: 14,
                    gap: 10,
                  }}
                >
                  <Eyebrow>WHAT IS CHANGING</Eyebrow>
                  {transformation ? (
                    <>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <HexagramGlyph bits={transformation.bits} size={52} />
                        <View style={{ flex: 1 }}>
                          <Text style={s.subheading}>{transformation.name}</Text>
                          <Text style={s.small}>
                            Transformed hexagram {transformation.number}
                          </Text>
                        </View>
                      </View>
                      <Copy muted>
                        {t(
                          "Lines {positions} switch between solid and broken to form this hexagram.",
                          { positions: moving.join(", ") },
                        )}
                      </Copy>
                      {premium ? (
                        <Copy>{transformation.meaning}</Copy>
                      ) : (
                        <Text style={s.small}>
                          Your cast carries moving lines toward Hexagram{" "}
                          {transformation.number} ({transformation.name}).
                          Unlock the deep reading below to explore how this
                          shift applies to your exact crossroads.
                        </Text>
                      )}
                    </>
                  ) : (
                    <Copy>
                      No moving lines appeared in your cast. Stay with the
                      primary theme and consider what it brings into focus.
                    </Copy>
                  )}
                </View>
                <View
                  style={{
                    borderTopWidth: 1,
                    borderColor: colors.line,
                    paddingTop: 14,
                    gap: 6,
                  }}
                >
                  <Text style={s.label}>CAST RECORD</Text>
                  {cast.rounds.map((r, i) => (
                    <Text key={i} style={s.small}>
                      Line {i + 1} · {r.coins.join(" + ")} = {r.value}
                    </Text>
                  ))}
                  <Text style={s.small}>
                    Traditional three-coin method · Bottom to top
                  </Text>
                </View>
              </Panel>
            )}
          </View>
          {premium ? (
            <View
              style={{
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 24,
                padding: mobile ? 22 : 32,
                gap: 28,
              }}
            >
              <View style={{ gap: 14 }}>
                <Eyebrow>YOUR PERSONAL INTERPRETATION</Eyebrow>
                <Text
                  localize={false}
                  style={{
                    fontFamily: fonts.display,
                    fontSize: mobile ? 26 : 32,
                    lineHeight: mobile ? 36 : 44,
                    color: colors.ink,
                  }}
                >
                  {premium.headline}
                </Text>
                <View
                  style={{
                    width: 48,
                    height: 2,
                    borderRadius: 2,
                    backgroundColor: colors.gold,
                    opacity: 0.65,
                  }}
                />
                <View style={{ gap: 14, marginTop: 4 }}>
                  {splitParagraphs(premium.interpretation).map((para, i) => (
                    <Text
                      key={i}
                      localize={false}
                      style={{
                        color: "#EAE2F2",
                        fontSize: 15,
                        lineHeight: 28,
                      }}
                    >
                      {para}
                    </Text>
                  ))}
                </View>
              </View>

              <View
                style={{
                  backgroundColor: "#1D172B",
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: "rgba(214, 189, 139, 0.22)",
                  padding: mobile ? 18 : 22,
                  gap: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <SparkIcon size={15} />
                  <Text
                    style={{
                      color: colors.gold,
                      fontSize: 11,
                      letterSpacing: 1.5,
                    }}
                  >
                    A CLOSER LOOK AT CHANGE
                  </Text>
                </View>
                <View style={{ gap: 12 }}>
                  {splitParagraphs(premium.changing).map((para, i) => (
                    <Text
                      key={i}
                      localize={false}
                      style={{
                        color: "#D9CEE4",
                        fontSize: 15,
                        lineHeight: 27,
                      }}
                    >
                      {para}
                    </Text>
                  ))}
                </View>
              </View>

              <OracleActionGuide
                key={cast.id}
                cast={cast}
                onUpdated={setCast}
              />

              <View
                style={{
                  backgroundColor: "rgba(232, 200, 160, 0.08)",
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: "rgba(232, 200, 160, 0.28)",
                  padding: mobile ? 20 : 24,
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    color: colors.gold,
                    fontSize: 11,
                    letterSpacing: 1.6,
                  }}
                >
                  CARRY THIS QUESTION WITH YOU
                </Text>
                <Text
                  localize={false}
                  style={{
                    fontFamily: fonts.display,
                    fontStyle: "italic",
                    fontSize: mobile ? 17 : 19,
                    lineHeight: 30,
                    color: colors.ink,
                  }}
                >
                  {premium.reflection}
                </Text>
              </View>

              <Text style={[s.small, { opacity: 0.78 }]}>
                {premium.aiGenerated
                  ? "AI-generated interpretation."
                  : "Development sample · AI is not connected."}{" "}
                Symbolic guidance for reflection; not financial, medical, or
                legal advice.
              </Text>
            </View>
          ) : paidWaiting ? (
            <Panel>
              <Eyebrow>YOUR DEEP READING</Eyebrow>
              <OracleGenerationSky status={cast.premiumStatus === "queued" ? "queued" : "generating"} bits={primary.bits}/>
              <Copy muted>
                You can leave this page. Your reading will continue in the
                background and appear here when ready.
              </Copy>
              <Button
                title="Check for an update"
                kind="secondary"
                onPress={() => void reload()}
              />
            </Panel>
          ) : cast.premiumStatus === "refunding" ||
            cast.premiumStatus === "refunded" ? (
            <Panel>
              <Text style={s.subheading}>
                {cast.premiumStatus === "refunded"
                  ? "Your payment was refunded."
                  : "Your refund is being processed."}
              </Text>
              <Copy muted>
                The deep reading could not be delivered. Your free hexagram
                remains available.
              </Copy>
              <Button
                title="Check status"
                kind="secondary"
                onPress={() => void reload()}
              />
            </Panel>
          ) : (
            <Panel>
              <Eyebrow>GO A LITTLE DEEPER</Eyebrow>
              <Text style={s.subheading}>
                See how this crossroads shifts next.
              </Text>
              <View
                style={{
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: "#5F5037",
                  backgroundColor: "#14111E",
                  padding: 16,
                  gap: 12,
                  overflow: "hidden",
                }}
              >
                <Text
                  style={{
                    color: colors.gold,
                    fontSize: 10,
                    letterSpacing: 1.8,
                  }}
                >
                  🔒 LOCKED · PERSONAL SHIFT & 2 FOLLOW-UPS
                </Text>
                <Text
                  localize={false}
                  style={{
                    color: colors.ink,
                    fontFamily: fonts.display,
                    fontSize: 18,
                    lineHeight: 26,
                  }}
                >
                  {cast.glimpse?.deepTeaser ??
                    (transformation
                      ? t(
                          "Moving toward Hexagram {number} ({name}) reveals what quietly shifts once you take the first step.",
                          {
                            number: transformation.number,
                            name: t(transformation.name),
                          },
                        )
                      : t(
                          "Hexagram {number} ({name}) holds a sharper mirror for the choice right in front of you.",
                          {
                            number: primary.number,
                            name: t(primary.name),
                          },
                        ))}
                </Text>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  pointerEvents="none"
                  style={[
                    { gap: 8, paddingTop: 4 },
                    Platform.OS === "web"
                      ? ({ filter: "blur(5px)", userSelect: "none" } as any)
                      : { opacity: 0.22 },
                  ]}
                >
                  <Text style={{ color: colors.gold, fontSize: 10, letterSpacing: 1.4 }}>
                    A CLOSER LOOK AT CHANGE
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20 }}>
                    The tension between what feels safe today and what gives you room to grow points to one specific boundary you have not named yet.
                  </Text>
                  <Text style={{ color: colors.gold, fontSize: 10, letterSpacing: 1.4, marginTop: 4 }}>
                    YOUR CONCRETE NEXT MOVE · 2 PRIVATE FOLLOW-UPS
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 20 }}>
                    Before committing to either side, test the single assumption that carries the most weight in the next seven days.
                  </Text>
                </View>
              </View>
              {!me?.super && !voucher && (
                <View
                  accessibilityRole="radiogroup"
                  style={{
                    flexDirection: mobile ? "column" : "row",
                    gap: 10,
                  }}
                >
                  {(
                    [
                      [
                        "single",
                        money(299),
                        "Single deep reading",
                        "One-time · no subscription",
                        null,
                      ],
                      [
                        "pack5",
                        money(999),
                        "5-Reading Pack",
                        "This reading + 4 permanent credits · never expires",
                        "SAVE 33%",
                      ],
                    ] as const
                  ).map(([key, price, label, sub, badge]) => {
                    const active = plan === key;
                    return (
                      <Pressable
                        key={key}
                        accessibilityRole="radio"
                        aria-checked={active}
                        accessibilityState={{ checked: active }}
                        onPress={() => setPlan(key)}
                        style={{
                          flex: 1,
                          padding: 14,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: active ? colors.gold : colors.line,
                          backgroundColor: active ? "#2B2038" : "transparent",
                          gap: 4,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 22,
                              color: colors.ink,
                              fontFamily: fonts.display,
                            }}
                          >
                            {price}
                          </Text>
                          {badge && (
                            <Text
                              style={{
                                fontSize: 10,
                                letterSpacing: 1.4,
                                color: colors.gold,
                              }}
                            >
                              {badge}
                            </Text>
                          )}
                        </View>
                        <Text
                          style={{
                            fontSize: 13,
                            color: active ? colors.gold : colors.ink,
                          }}
                        >
                          {label}
                        </Text>
                        <Text style={s.small}>{sub}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
              {(me?.super || voucher) && (
                <Text
                  style={{
                    fontSize: 28,
                    color: colors.ink,
                    fontFamily: fonts.display,
                  }}
                >
                  {me?.super ? "Complimentary" : "Use your credit"}
                  <Text style={s.small}> / one reading · no subscription</Text>
                </Text>
              )}
              {me && me.freeReadings > 0 && !me.super && (
                <Check checked={voucher} onChange={setVoucher}>
                  Use one of my free reading vouchers.
                </Check>
              )}
              {!me && plan === "single" && cast.order?.status !== "pending" && (
                <Field
                  label="Email for receipt & instant unlock"
                  placeholder="you@example.com"
                  value={guestEmail}
                  onChangeText={(v) => {
                    setGuestEmail(v);
                    if (error) setError("");
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              )}
              {cast.order?.status === "pending" &&
              cast.order.provider === "dev" ? (
                <>
                  <Copy muted>
                    Local test checkout — no real charge will be made.
                  </Copy>
                  <Button
                    title="Confirm test payment"
                    loading={busy}
                    onPress={() =>
                      void act(async () => {
                        await oracle("/payments/dev/confirm", {
                          body: { orderId: cast.order!.id },
                          castId: id,
                        });
                        await Promise.all([reload(), refresh()]);
                      })
                    }
                  />
                </>
              ) : (
                <Button
                  title={
                    me?.super
                      ? "Unlock complimentary reading  ↗"
                      : voucher
                        ? "Unlock with my credit  ↗"
                        : plan === "pack5"
                          ? me
                            ? "Unlock 5-Reading Pack · $9.99  ↗"
                            : "Sign in to unlock 5-Pack · $9.99  ↗"
                          : "Unlock this reading · $2.99  ↗"
                  }
                  loading={busy}
                  onPress={() => void upgrade()}
                />
              )}
              <Text style={s.small}>
                One-time payment, no subscription. Digital reflection content;
                delivery failures are refunded automatically. Sales tax added at
                checkout where applicable.
              </Text>
              {!me && plan === "single" && (
                <Button
                  title="Already have an account? Sign in"
                  kind="ghost"
                  onPress={() => void signIn()}
                />
              )}
              {(cast.order?.status === "pending" || canceled) && (
                <Button
                  title="Cancel checkout and return to your free reading"
                  kind="ghost"
                  disabled={busy}
                  onPress={() =>
                    void act(async () => {
                      const r = await oracle(
                        "/oracle/casts/" + id + "/cancel-checkout",
                        { body: {} },
                      );
                      setCast(r.cast);
                    })
                  }
                />
              )}
            </Panel>
          )}
          {premium && (
            <View style={{ gap: 12 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: followupsOpen }}
                aria-expanded={followupsOpen}
                onPress={() => setFollowupsOpen((v) => !v)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: followupsOpen ? colors.gold : colors.line,
                  backgroundColor: "#1B1626",
                  gap: 12,
                }}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <Eyebrow>ASK THE ORACLE</Eyebrow>
                  <Text style={s.small}>
                    {2 - cast.followups.length} of 2 included questions
                    remaining.
                  </Text>
                </View>
                <Text style={{ color: colors.gold, fontSize: 16 }}>
                  {followupsOpen ? "−" : "＋"}
                </Text>
              </Pressable>
              {followupsOpen && (
                <Panel>
                  <Copy muted>
                    Explore the same reading from another angle.{" "}
                    {2 - cast.followups.length} of 2 included questions
                    remaining.
                  </Copy>
                  {cast.followups.map((f) => (
                    <View
                      key={f.id}
                      style={{
                        borderTopWidth: 1,
                        borderColor: colors.line,
                        paddingTop: 16,
                        gap: 10,
                      }}
                    >
                      <Copy localize={false}>“{f.question}”</Copy>
                      <Copy muted localize={!f.answer}>
                        {f.answer ??
                          (f.status === "failed"
                            ? "This question could not be answered. Contact support for help."
                            : "Reflecting on your question…")}
                      </Copy>
                    </View>
                  ))}
                  {safety && (
                    <>
                      <Copy>{safety.message}</Copy>
                      {safety.resources.map((r: any) => (
                        <Button
                          key={r.name}
                          kind="secondary"
                          title={r.name + " ↗"}
                          onPress={() => Linking.openURL(r.url)}
                        />
                      ))}
                    </>
                  )}
                  {cast.followups.length < 2 && (
                    <>
                      <Field
                        label="Your follow-up question"
                        value={follow}
                        onChangeText={(v) => {
                          setFollow(v);
                          followRequest.current = null;
                        }}
                        multiline
                        maxLength={600}
                      />
                      <Button
                        title="Explore this question"
                        kind="secondary"
                        disabled={busy || follow.trim().length < 3}
                        onPress={() =>
                          void act(async () => {
                            followRequest.current ??= {
                              id: randomUUID(),
                              question: follow.trim(),
                            };
                            const r = await oracle(
                              "/oracle/casts/" + id + "/followups",
                              { body: followRequest.current },
                            );
                            if (r.safety) {
                              setSafety(r.safety);
                              return;
                            }
                            setCast(r.cast);
                            setFollow("");
                            followRequest.current = null;
                          })
                        }
                      />
                    </>
                  )}
                </Panel>
              )}
            </View>
          )}
          <OracleClosingRitual
            key={cast.id}
            cast={cast}
            note={note}
            onNote={setNote}
            signedIn={Boolean(me)}
            waiting={paidWaiting}
            reflectionBusy={busy}
            reflectionForm={!cast.privateMode ? (dismiss) => (
              <>
            <Panel>
              <Eyebrow>YOUR ORACLE JOURNAL</Eyebrow>
              {me ? (
                <>
                  <Field
                    label="What does this bring up for you?"
                    placeholder="Your own words. Your own perspective."
                    value={note}
                    onChangeText={setNote}
                    multiline
                    maxLength={2000}
                  />
                  <Check checked={remember} onChange={setRemember}>
                    Use this reflection as memory in future readings.
                  </Check>
                  <Text style={s.small}>
                    Memory is separate from your journal and can be viewed or
                    deleted in your account. Only the words you choose to share
                    are remembered.
                  </Text>
                  <View style={s.row}>
                    <Button
                      title="Save reflection"
                      loading={busy}
                      onPress={() =>
                        void act(async () => {
                          if (remember && note.trim().length > 500)
                            throw new Error(
                              "Shared memory is limited to 500 characters. Shorten your reflection or save without memory.",
                            );
                          const r = await oracle("/oracle/casts/" + id, {
                            method: "PATCH",
                            body: { note, save: true },
                          });
                          setCast(r.cast);
                          if (remember && note.trim()) {
                            await api("/settings/memory", {
                              method: "PATCH",
                              body: { enabled: true },
                            });
                            await api("/feedback", {
                              body: { content: note.trim() },
                            });
                            await refresh();
                          }
                          setInfo("Your reflection is saved.");
                        })
                      }
                    />
                    <Button
                      title={
                        cast.favorite
                          ? "★ Saved to favorites"
                          : "☆ Add to favorites"
                      }
                      kind="secondary"
                      disabled={busy}
                      onPress={() =>
                        void act(async () => {
                          const r = await oracle("/oracle/casts/" + id, {
                            method: "PATCH",
                            body: { favorite: !cast.favorite },
                          });
                          setCast(r.cast);
                        })
                      }
                    />
                  </View>
                </>
              ) : (
                <>
                  <Copy muted>
                    Keep your reading and add your own reflections in a private
                    journal.
                  </Copy>
                  <Button
                    title="Sign in to save your reading"
                    kind="secondary"
                    onPress={() => { dismiss(); void signIn(); }}
                  />
                </>
              )}
            </Panel>
                <ErrorText>{error}</ErrorText>
                {!!info && <Text accessibilityLiveRegion="polite" style={{color:colors.green,fontSize:13}}>{info}</Text>}
              </>
            ) : undefined}
            onSignIn={signIn}
            onSave={async () => {
              const result = await oracle("/oracle/casts/" + id, {
                method: "PATCH",
                body: { note, save: true },
              });
              setCast(result.cast);
            }}
          />
          {cast.privateMode && (
            <Text style={s.small}>
              Temporary reading. It stays out of your journal and expires after
              24 hours.
            </Text>
          )}
          <ErrorText>{error}</ErrorText>
          {Boolean(info) && (
            <Text
              accessibilityLiveRegion="polite"
              style={{ color: colors.green, fontSize: 13 }}
            >
              {info}
            </Text>
          )}
          <View style={s.row}>
            <Button
              title="Begin another reading  ↗"
              kind="secondary"
              onPress={() => router.push("/ask")}
            />
            <Button
              title="Our method & sources"
              kind="ghost"
              onPress={() => router.push("/method")}
            />
          </View>
          {!deleting ? (
            <Button
              title="Delete this reading"
              kind="ghost"
              onPress={() => setDeleting(true)}
            />
          ) : (
            <Panel>
              <Copy>
                Delete this reading and its follow-ups permanently? Necessary
                purchase records remain.
              </Copy>
              <Button
                title="Permanently delete reading"
                kind="danger"
                loading={busy}
                onPress={() =>
                  void act(async () => {
                    await oracle("/oracle/casts/" + id, { method: "DELETE" });
                    await latestCast.set(null);
                    router.replace("/journal");
                  })
                }
              />
              <Button
                title="Keep reading"
                kind="ghost"
                onPress={() => setDeleting(false)}
              />
            </Panel>
          )}
        </View>
          </>
        )}
      </View>
    </OracleShell>
  );
}
