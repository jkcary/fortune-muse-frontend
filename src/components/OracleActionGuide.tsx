import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { ActionStepIcon } from "./OracleIcons";
import { Copy } from "./OracleShell";
import { Button, ErrorText } from "./ui";
import { oracle, type OracleCast } from "@/lib/oracle";
import { colors } from "@/lib/theme";

export function OracleActionGuide({
  cast,
  onUpdated,
}: {
  cast: OracleCast;
  onUpdated: (cast: OracleCast) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const request = useRef<AbortController | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      request.current?.abort();
    };
  }, []);
  const current = cast.premium?.actionGuideVersion === "crystal-2";
  async function refine() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 70000);
    setBusy(true);
    setError("");
    try {
      const result = await oracle<{ cast: OracleCast }>(
        `/oracle/casts/${cast.id}/action-guide`,
        { body: {}, signal: controller.signal },
      );
      if (alive.current && !controller.signal.aborted) onUpdated(result.cast);
    } catch {
      if (alive.current)
        setError(
          "Your action guide could not be refined right now. Your original reading is safe. Please try again.",
        );
    } finally {
      clearTimeout(timer);
      request.current = null;
      if (alive.current) setBusy(false);
    }
  }
  const parts = (cast.premium?.action ?? "")
    .split(/\n\s*(?=[1-4][.)]\s)/)
    .map((part) => part.trim())
    .filter(Boolean);
  const structured =
    parts.length === 4 &&
    parts.every((part, index) => part.startsWith(String(index + 1)));
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: colors.gold, fontSize: 11, letterSpacing: 1.3 }}>
        A PLAN YOU CAN FOLLOW
      </Text>
      {structured ? (
        <>
          <View style={{ gap: 14 }}>
            {parts.map((part, index) => {
              const section = part.match(
                /^([1-4][.)]\s[^:\n：]{1,48})[:：\n]\s*([\s\S]*)$/,
              );
              const heading = section
                ? !/[\u3400-\u9FFF]/.test(section[2])
                  ? section[1]
                      .replace(/^1[.)]\s*(先选好|先選好)$/, "1. Pick")
                      .replace(/^2[.)]\s*(照着做|照著做)$/, "2. Do")
                      .replace(
                        /^3[.)]\s*(直接这样说|直接這樣說)$/,
                        "3. Use these words",
                      )
                      .replace(
                        /^4[.)]\s*(做到这里就算完成|做到這裡就算完成)$/,
                        "4. Finish",
                      )
                  : section[1]
                : "";
              const isScript = index === 2;
              const bodyText = section ? section[2].trim() : part;
              return (
                <View
                  key={index}
                  style={{
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: isScript
                      ? "rgba(232, 200, 160, 0.34)"
                      : index === 3
                        ? "rgba(234, 195, 217, 0.25)"
                        : colors.line,
                    backgroundColor: isScript
                      ? "rgba(232, 200, 160, 0.06)"
                      : "#1B1628",
                    padding: 18,
                    gap: 10,
                  }}
                >
                  {section ? (
                    <>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            flex: 1,
                          }}
                        >
                          <ActionStepIcon step={index} size={18} />
                          <Text
                            localize={false}
                            style={{
                              color: index === 3 ? colors.love : colors.gold,
                              fontSize: 13,
                              fontWeight: "600",
                              lineHeight: 22,
                            }}
                          >
                            {heading}
                          </Text>
                        </View>
                        {isScript && Platform.OS === "web" && (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => {
                              if (
                                typeof navigator !== "undefined" &&
                                navigator.clipboard
                              ) {
                                void navigator.clipboard
                                  .writeText(bodyText)
                                  .then(() => {
                                    setCopied(true);
                                    setTimeout(() => setCopied(false), 2200);
                                  });
                              }
                            }}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 99,
                              borderWidth: 1,
                              borderColor: colors.gold,
                            }}
                          >
                            <Text style={{ color: colors.gold, fontSize: 11 }}>
                              {copied ? "Copied ✓" : "Copy message"}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                      <Text
                        localize={false}
                        style={{
                          color: isScript ? colors.ink : "#E2D8EC",
                          fontSize: 15,
                          lineHeight: 27,
                          fontStyle: isScript ? "italic" : "normal",
                        }}
                      >
                        {bodyText}
                      </Text>
                    </>
                  ) : (
                    <Copy localize={false}>{part}</Copy>
                  )}
                </View>
              );
            })}
          </View>
          {cast.premium?.actionGuideAiGenerated === false && (
            <Text style={{ color: colors.muted, fontSize: 11 }}>
              Editorial action guide · AI is not connected.
            </Text>
          )}
        </>
      ) : (
        <Copy localize={false}>{cast.premium?.action}</Copy>
      )}
      {!current && (
        <>
          <Button
            title="Give me a concrete plan"
            kind="secondary"
            loading={busy}
            onPress={() => void refine()}
          />
          {busy && (
            <Text
              accessibilityLiveRegion="polite"
              style={{ color: colors.muted, fontSize: 12, lineHeight: 21 }}
            >
              Turning this into steps you can follow…
            </Text>
          )}
        </>
      )}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}
