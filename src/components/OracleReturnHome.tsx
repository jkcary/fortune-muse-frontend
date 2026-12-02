import { useRef, useState, useEffect } from "react";
import { Platform, Pressable, View } from "react-native";
import { router } from "expo-router";
import { LocalizedText as Text } from "./LocalizedText";
import { Copy, Eyebrow } from "./OracleShell";
import { SparkIcon } from "./OracleIcons";
import { OracleStoryUpdate } from "./OracleStoryUpdate";
import { OracleJourneyProgress } from "./OracleJourneyProgress";
import { Button, ErrorText } from "./ui";
import { oracle, type OracleCast } from "@/lib/oracle";
import { currentLang, useT } from "@/lib/i18n";
import {
  isFollowing,
  isKeptStory,
  isSavedReading,
  selectReturnStory,
} from "@/lib/storyReturn";
import { colors, fonts } from "@/lib/theme";

export function OracleReturnHome({
  casts,
  currentId,
  onPreference,
  onUpdated,
}: {
  casts: OracleCast[];
  currentId: string | null;
  onPreference: (id: string | null) => void;
  onUpdated: (cast: OracleCast) => void;
}) {
  const t = useT();
  const [hidden, setHidden] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [managing, setManaging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [updatedId, setUpdatedId] = useState<string | null>(null);
  const lock = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const kept = casts.filter((c) => isKeptStory(c) && !hidden.includes(c.id));
  const saved = casts.filter(
    (c) => isSavedReading(c) && !hidden.includes(c.id),
  );
  const selected =
    kept.find((c) => c.id === picked) ??
    selectReturnStory(casts, currentId, hidden);
  const story = selected ?? saved[0];
  if (!story) return null;
  const following = isFollowing(story);
  const candidates = kept.filter(isFollowing);
  function choose(id: string) {
    setPicked(id);
    setRevealed(false);
    setSwitching(false);
    setError("");
  }
  async function prefer(id: string | null) {
    if (lock.current || busy) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await oracle<{ currentCastId: string | null }>(
        "/oracle/return-preferences",
        { method: "PATCH", body: { currentCastId: id } },
      );
      if (alive.current) onPreference(result.currentCastId);
    } catch {
      if (alive.current)
        setError("Your current story could not be changed. Please try again.");
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  return (
    <View
      style={[
        {
          flex: 1,
          minHeight: 248,
          borderWidth: 1,
          borderColor: "rgba(214, 189, 139, 0.26)",
          borderRadius: 22,
          padding: 20,
          gap: 14,
          backgroundColor: "#241A33",
          justifyContent: "space-between",
        },
        Platform.OS === "web" &&
          ({
            boxShadow:
              "0 14px 36px rgba(7, 4, 14, 0.48), 0 2px 8px rgba(7, 4, 14, 0.32), inset 0 1px 0 rgba(255, 245, 220, 0.07)",
          } as any),
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(232, 200, 160, 0.12)",
            borderWidth: 1,
            borderColor: "rgba(232, 200, 160, 0.25)",
            marginTop: 2,
          }}
        >
          <SparkIcon size={18} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Text
            style={{
              color: colors.gold,
              fontSize: 9,
              letterSpacing: 1.6,
              fontWeight: "600",
              lineHeight: 13,
            }}
          >
            {following ? "FOLLOW UP ON THIS READING" : "SAVED READING"}
          </Text>
          <Text
            accessibilityRole="header"
            localize={false}
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{
              color: colors.ink,
              fontFamily: fonts.display,
              fontSize: 20,
              lineHeight: 27,
            }}
          >
            {story.question?.trim()
              ? `“${story.question.trim()}”`
              : t(
                  following
                    ? "How did your small step go?"
                    : "Your story is here, at your pace.",
                )}
          </Text>
          <Text
            localize={false}
            style={{ color: colors.muted, fontSize: 11, lineHeight: 16 }}
          >
            {t(
              story.topic === "love" ? "Love & connection" : "Work & resources",
            )}{" "}
            ·{" "}
            {new Date(story.createdAt).toLocaleDateString(currentLang(), {
              month: "short",
              day: "numeric",
            })}
          </Text>
          {!revealed && Boolean(story.journey?.action?.trim()) && (
            <Text
              localize={false}
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                color: "#DDD1EA",
                fontSize: 12,
                lineHeight: 18,
                marginTop: 4,
              }}
            >
              ✦ {story.journey!.action.trim()}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Story options")}
          accessibilityState={{ expanded: managing, disabled: busy }}
          disabled={busy}
          onPress={() => setManaging(!managing)}
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.gold, fontSize: 24, lineHeight: 26 }}>
            ···
          </Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          revealed ? "Close progress update" : "Record how it went",
        )}
        accessibilityState={{ expanded: revealed, disabled: busy }}
        disabled={busy}
        onPress={() => setRevealed(!revealed)}
        style={({ pressed }) => ({
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: revealed
            ? colors.gold
            : "rgba(232, 200, 160, 0.24)",
          backgroundColor: revealed
            ? "rgba(232, 200, 160, 0.14)"
            : "rgba(232, 200, 160, 0.07)",
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text
          style={{
            color: colors.gold,
            fontSize: 13,
            fontWeight: "600",
            flex: 1,
          }}
        >
          {revealed ? "Close progress update" : "Record how it went"}
        </Text>
        <Text style={{ color: colors.gold, fontSize: 17, lineHeight: 20 }}>
          {revealed ? "−" : "+"}
        </Text>
      </Pressable>
      <OracleJourneyProgress key={story.id} cast={story} compact/>
      {revealed && (
        <View style={{ gap: 14 }}>
          <View
            style={{
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "rgba(214, 189, 139, 0.2)",
              backgroundColor: "#1B1528",
              padding: 14,
              gap: 8,
            }}
          >
            <Text
              localize={false}
              style={{
                color: colors.ink,
                fontSize: 14,
                lineHeight: 22,
                fontWeight: "500",
              }}
            >
              {story.question}
            </Text>
            {!!story.journey?.action && (
              <View style={{ gap: 3 }}>
                <Text
                  style={{
                    color: colors.gold,
                    fontSize: 10,
                    letterSpacing: 1.4,
                  }}
                >
                  YOUR SMALL STEP
                </Text>
                <Text
                  localize={false}
                  style={{ color: "#D9CEE4", fontSize: 13, lineHeight: 21 }}
                >
                  {story.journey.action}
                </Text>
              </View>
            )}
          </View>
          {(following || updatedId === story.id) && (
            <OracleStoryUpdate
              key={story.id}
              cast={story}
              onBusyChange={setBusy}
              onUpdated={(next) => {
                setPicked(next.id);
                setUpdatedId(next.id);
                onUpdated(next);
              }}
            />
          )}
          <View style={{ alignItems: "flex-end" }}>
            <Button
              title="Open this story  ↗"
              kind="ghost"
              disabled={busy}
              onPress={() => router.push(`/oracle/${story.id}`)}
            />
          </View>
        </View>
      )}
      {managing && (
        <View
          style={{
            gap: 4,
            borderTopWidth: 1,
            borderColor: colors.line,
            paddingTop: 8,
          }}
        >
          <Button
            title="Open this story"
            kind="ghost"
            disabled={busy}
            onPress={() => router.push(`/oracle/${story.id}`)}
          />
          {following && currentId !== story.id && (
            <Button
              title="Make this my current story"
              kind="ghost"
              disabled={busy}
              onPress={() => void prefer(story.id)}
            />
          )}
          {currentId === story.id && (
            <Button
              title="Use automatic story order"
              kind="ghost"
              disabled={busy}
              onPress={() => void prefer(null)}
            />
          )}
          {candidates.length > 1 && (
            <Button
              title={switching ? "Close story choices" : "Choose another story"}
              kind="ghost"
              disabled={busy}
              onPress={() => setSwitching(!switching)}
            />
          )}
          <Button
            title="Hide for this visit"
            kind="ghost"
            disabled={busy}
            onPress={() => {
              setHidden([...hidden, story.id]);
              setPicked(null);
              setRevealed(false);
              setManaging(false);
            }}
          />
          {switching && (
            <View style={{ gap: 6 }}>
              {candidates.map((c, i) => (
                <Button
                  key={c.id}
                  title={`${t("Story {number}", { number: i + 1 })} · ${new Date(c.createdAt).toLocaleDateString(currentLang())}`}
                  kind="secondary"
                  disabled={busy}
                  onPress={() => {
                    choose(c.id);
                    setManaging(false);
                  }}
                />
              ))}
            </View>
          )}
        </View>
      )}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}
