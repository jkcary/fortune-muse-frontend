import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { Copy } from "./OracleShell";
import { oracle, type OracleCast } from "@/lib/oracle";
import { useI18n } from "@/lib/i18n";
import type { OracleDoorExerciseContent } from "@/lib/oracle-contract";
import { colors } from "@/lib/theme";

export function OracleDoorExercise({
  cast,
  door,
  onUpdated,
}: {
  cast: OracleCast;
  door: "a" | "b";
  onUpdated: (cast: OracleCast) => void;
}) {
  const { lang, t } = useI18n();
  const [content, setContent] = useState<OracleDoorExerciseContent | null>(
    cast.doorExerciseContent ?? null,
  );
  const saved =
    cast.journey?.doorExercise?.version === 1 &&
    cast.journey.doorExercise.door === door
      ? cast.journey.doorExercise
      : null;
  const [expanded, setExpanded] = useState(Boolean(saved && content));
  const [priority, setPriority] = useState(saved?.priority ?? ""),
    [cost, setCost] = useState(saved?.cost ?? "");
  const [loading, setLoading] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<"generate" | "save" | null>(null);
  const alive = useRef(true),
    sequence = useRef(0),
    saveLock = useRef(false);
  const reflection = content?.reflections.find(
    (r) => r.priority === priority && r.cost === cost,
  );
  const kept = Boolean(
    saved && saved.priority === priority && saved.cost === cost,
  );
  async function generate(selection?: { priority: string; cost: string }) {
    const revision = ++sequence.current;
    setLoading(true);
    setError(null);
    try {
      const result = await oracle<{ cast: OracleCast }>(
        `/oracle/casts/${cast.id}/door-exercise`,
        {
          body: { language: lang, ...(selection ? { selection } : {}) },
          signal: AbortSignal.timeout(145000),
        },
      );
      if (!alive.current || revision !== sequence.current) return;
      setContent(result.cast.doorExerciseContent ?? null);
      onUpdated(result.cast);
    } catch {
      if (alive.current && revision === sequence.current) setError("generate");
    } finally {
      if (alive.current && revision === sequence.current) setLoading(false);
    }
  }
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      sequence.current++;
    };
  }, [cast.id, door]);
  useEffect(() => {
    if (cast.doorExerciseContent) setContent(cast.doorExerciseContent);
  }, [cast.doorExerciseContent]);
  useEffect(() => {
    if (!content || !priority || !cost || reflection) return;
    void generate({ priority, cost });
    // Changing options supersedes the preceding response; failed requests retry explicitly.
  }, [priority, cost, Boolean(content), Boolean(reflection)]);
  function pick(id: string, kind: "priority" | "cost") {
    if ((kind === "priority" ? priority : cost) === id) return;
    sequence.current++;
    setLoading(false);
    setError(null);
    if (kind === "priority") setPriority(id);
    else setCost(id);
  }
  async function save() {
    if (!priority || !cost || saveLock.current) return;
    saveLock.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await oracle<{ cast: OracleCast }>(
        `/oracle/casts/${cast.id}/journey`,
        {
          method: "PATCH",
          body: { doorExercise: { version: 1, door, priority, cost } },
        },
      );
      if (alive.current) onUpdated(result.cast);
    } catch {
      if (alive.current) setError("save");
    } finally {
      saveLock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  function toggle() {
    if (!expanded && !content && !loading && !error) void generate();
    setExpanded(!expanded);
  }
  function retry() {
    if (loading || busy) return;
    if (error === "save") void save();
    else
      void generate(
        content && priority && cost ? { priority, cost } : undefined,
      );
  }
  function choices(
    items: { id: string; label: string }[],
    kind: "priority" | "cost",
  ) {
    const selected = kind === "priority" ? priority : cost;
    return (
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            aria-pressed={selected === item.id}
            accessibilityState={{
              selected: selected === item.id,
              disabled: busy || loading,
            }}
            disabled={busy || loading}
            onPress={() => pick(item.id, kind)}
            style={{
              minHeight: 44,
              maxWidth: "100%",
              padding: 12,
              borderWidth: 1,
              borderColor:
                selected === item.id
                  ? kind === "priority"
                    ? colors.gold
                    : colors.love
                  : colors.line,
              borderRadius: 8,
            }}
          >
            <Text
              localize={false}
              style={{
                color: selected === item.id ? colors.gold : colors.ink,
                fontSize: 13,
                lineHeight: 20,
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  }
  return (
    <View
      style={{
        gap: 10,
        borderTopWidth: 1,
        borderColor: colors.line,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Talk it through")}
        accessibilityState={{ expanded }}
        aria-expanded={expanded}
        onPress={toggle}
        style={{
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          gap: 8,
        }}
      >
        <Text style={{ color: colors.gold, fontSize: 14 }}>
          Talk it through
        </Text>
        <Text
          accessibilityElementsHidden
          aria-hidden
          style={{ color: colors.gold }}
        >
          {expanded ? "−" : "+"}
        </Text>
      </Pressable>
      {expanded && (
        <>
          {content && (
            <>
              <Copy localize={false}>{content.priorityQuestion}</Copy>
              {choices(content.priorities, "priority")}
              {priority && (
                <>
                  <Copy localize={false}>{content.costQuestion}</Copy>
                  {choices(content.costs, "cost")}
                </>
              )}
              {reflection && (
                <View
                  style={{
                    gap: 8,
                    borderLeftWidth: 1,
                    borderColor: colors.line,
                    paddingLeft: 14,
                    marginTop: 6,
                  }}
                >
                  <Text
                    localize={false}
                    style={{ color: colors.gold, fontSize: 13, lineHeight: 22 }}
                  >
                    {reflection.summary}
                  </Text>
                  <Copy localize={false}>{reflection.prompt}</Copy>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flexWrap: "wrap",
                      columnGap: 16,
                    }}
                  >
                    <Text style={{ color: colors.muted, fontSize: 11 }}>
                      AI reflection
                    </Text>
                    {kept ? (
                      <Text style={{ color: colors.muted, fontSize: 13 }}>
                        Choices saved
                      </Text>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={() => void save()}
                        style={{ minHeight: 44, justifyContent: "center" }}
                      >
                        {busy ? (
                          <ActivityIndicator color={colors.gold} size="small" />
                        ) : (
                          <Text style={{ color: colors.gold, fontSize: 13 }}>
                            Save choices
                          </Text>
                        )}
                      </Pressable>
                    )}
                  </View>
                </View>
              )}
              {content.language !== lang && (
                <Copy muted>
                  Saved reflections keep their original language.
                </Copy>
              )}
            </>
          )}
          {loading && (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <ActivityIndicator color={colors.gold} size="small" />
              <Text
                accessibilityLiveRegion="polite"
                style={{ color: colors.muted, fontSize: 13 }}
              >
                Thinking it through…
              </Text>
            </View>
          )}
          {!!error && !loading && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flexWrap: "wrap",
                columnGap: 12,
              }}
            >
              <Text
                accessibilityLiveRegion="polite"
                style={{ color: colors.muted, fontSize: 13 }}
              >
                {error === "save"
                  ? "That didn’t save."
                  : content
                    ? "I couldn’t finish that thought."
                    : "I couldn’t come up with options just now."}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={retry}
                style={{ minHeight: 44, justifyContent: "center" }}
              >
                <Text style={{ color: colors.gold, fontSize: 13 }}>
                  Try again
                </Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </View>
  );
}
