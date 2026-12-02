import { useEffect, useId, useRef, useState } from "react";
import { Animated, Platform, Pressable, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { router } from "expo-router";
import { LocalizedText as Text } from "./LocalizedText";
import { Copy, Eyebrow } from "./OracleShell";
import { Button } from "./ui";
import { useCalmMotion } from "./OracleArt";
import { STORY_STATUS, isKeptStory, updateLabel } from "@/lib/storyReturn";
import type { OracleCast } from "@/lib/oracle";
import { colors, fonts } from "@/lib/theme";
import { currentLang, useT } from "@/lib/i18n";

const positions = [
  [36, 82],
  [100, 44],
  [166, 93],
  [236, 53],
  [303, 83],
  [370, 31],
  [430, 68],
];
export function OracleStorySky({
  casts,
  highlightedId,
  highlightKey,
  compact = false,
}: {
  casts: OracleCast[];
  highlightedId?: string;
  highlightKey?: string;
  compact?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const t = useT();
  const reduced = useCalmMotion();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [mapWidth, setMapWidth] = useState(0);
  const pulse = useRef(new Animated.Value(1)).current;
  const mapHeight = compact ? 104 : 156;
  const kept = casts.filter((c) => isKeptStory(c));
  const stories = kept.slice(0, 7);
  const coords = stories.length === 1 ? [[232, 68]] : positions;
  // Keep an older story visible when its chapter was just updated.
  const highlighted = kept.find((c) => c.id === highlightedId);
  if (highlighted && !stories.some((c) => c.id === highlightedId))
    stories.splice(6, 1, highlighted);
  const chosen = stories.find((c) => c.id === selected);
  const hoveredStory =
    hovered && hovered !== selected
      ? stories.find((c) => c.id === hovered) ?? null
      : null;
  useEffect(() => {
    if (!highlightKey || reduced) {
      pulse.setValue(1);
      return;
    }
    pulse.setValue(0.65);
    const animation = Animated.timing(pulse, {
      toValue: 1,
      duration: 1100,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [highlightKey, reduced, pulse]);
  if (!stories.length) return null;
  return (
    <View
      style={[
        {
          minHeight: compact ? 248 : undefined,
          borderWidth: 1,
          borderColor: "rgba(214, 189, 139, 0.26)",
          borderRadius: compact ? 22 : 26,
          padding: compact ? 20 : 24,
          backgroundColor: "#241A33",
          gap: compact ? 12 : 16,
          marginVertical: compact ? 0 : 18,
        },
        Platform.OS === "web" &&
          ({
            boxShadow:
              "0 14px 36px rgba(7, 4, 14, 0.48), 0 2px 8px rgba(7, 4, 14, 0.32), inset 0 1px 0 rgba(255, 245, 220, 0.07)",
          } as any),
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        {compact ? (
          <Text
            style={{
              color: colors.gold,
              fontSize: 10,
              letterSpacing: 1.6,
              fontWeight: "600",
            }}
          >
            MY CONSTELLATION
          </Text>
        ) : (
          <Eyebrow>MY CONSTELLATION</Eyebrow>
        )}
        {compact && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("All saved readings")}
            onPress={() => router.push("/journal")}
            style={{ minHeight: 36, justifyContent: "center" }}
          >
            <Text style={{ color: colors.gold, fontSize: 12 }}>
              All saved readings ↗
            </Text>
          </Pressable>
        )}
      </View>
      {compact && (
        <Text style={{ color: "#C6B7D4", fontSize: 12, lineHeight: 19 }}>
          Each star is a saved reading — tap any star to revisit it.
        </Text>
      )}
      {!compact && (
        <Text
          accessibilityRole="header"
          style={{ color: colors.ink, fontFamily: fonts.display, fontSize: 30 }}
        >
          Your own small constellation.
        </Text>
      )}
      {!compact && (
        <Copy muted>One star for each story. A new node for each update.</Copy>
      )}
      <Animated.View
        onLayout={(event) => setMapWidth(event.nativeEvent.layout.width)}
        style={{
          opacity: pulse,
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          backgroundColor: "#171124",
          borderWidth: 1,
          borderColor: "rgba(189, 154, 187, 0.16)",
        }}
      >
        <Svg
          width="100%"
          height={mapHeight}
          viewBox="0 0 465 140"
          accessibilityLabel={t("Your recent saved stories")}
        >
          <Defs>
            <RadialGradient id={id + "nebula"} cx="50%" cy="50%" r="55%">
              <Stop offset="0%" stopColor="#5D427B" stopOpacity="0.34" />
              <Stop offset="65%" stopColor="#281C3E" stopOpacity="0.12" />
              <Stop offset="100%" stopColor="#171124" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id={id + "starGlow"} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.9" />
              <Stop offset="40%" stopColor="#E8C88A" stopOpacity="0.35" />
              <Stop offset="100%" stopColor="#E8C88A" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="465" height="140" fill={`url(#${id}nebula)`} />
          {/* Ambient twilight starfield & orbital arc so the sky feels serene even with 1 story */}
          <Path
            d="M 24 114 Q 232 22 442 106"
            stroke="#BD9ABB"
            strokeOpacity="0.16"
            strokeWidth="0.9"
            strokeDasharray="2 6"
            fill="none"
          />
          {[
            [42, 32, 1.1, 0.45],
            [86, 98, 1.3, 0.38],
            [128, 38, 1, 0.5],
            [176, 112, 1.2, 0.35],
            [214, 24, 1, 0.4],
            [274, 108, 1.3, 0.4],
            [316, 30, 1.1, 0.48],
            [358, 96, 1.2, 0.36],
            [412, 42, 1.4, 0.5],
            [438, 86, 1, 0.35],
          ].map(([cx, cy, r, op], idx) => (
            <Circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill="#F5E9FF"
              opacity={op}
            />
          ))}
          {stories.length === 1 && (
            <G opacity="0.45">
              <Path
                d="M 134 90 L 232 68 L 336 48"
                stroke="#C9A8CC"
                strokeWidth="0.9"
                strokeDasharray="3 6"
                fill="none"
              />
              <Circle cx="134" cy="90" r="3" fill="none" stroke="#C9A8CC" strokeWidth="1" />
              <Circle cx="336" cy="48" r="3" fill="none" stroke="#C9A8CC" strokeWidth="1" />
            </G>
          )}
          {stories.length > 1 && (
            <Path
              d={stories
                .map(
                  (_, i) =>
                    `${i ? "L" : "M"}${coords[i][0]} ${coords[i][1]}`,
                )
                .join(" ")}
              stroke="#BD9ABB"
              strokeWidth="1"
              strokeDasharray="3 6"
              fill="none"
            />
          )}
          {stories.map((c, i) => {
            const [x, y] = coords[i];
            const updates = c.journey!.updates;
            const color =
              c.journey!.status === "paused" ? "#B8A5C6" : colors.gold;
            return (
              <G key={c.id} transform={`translate(${x}, ${y})`}>
                <Circle r={20} fill={`url(#${id}starGlow)`} />
                {(selected === c.id || highlightedId === c.id) && (
                  <Circle
                    r={22}
                    stroke={colors.gold}
                    strokeWidth={1}
                    fill="none"
                  />
                )}
                <Path
                  d="M 0 -10 L 2.2 -2.2 L 10 0 L 2.2 2.2 L 0 10 L -2.2 2.2 L -10 0 L -2.2 -2.2 Z"
                  fill={color}
                  opacity={0.92}
                />
                <Circle
                  r={updates.length ? 4.5 : 3.5}
                  fill="#FFF7DF"
                  stroke={color}
                  strokeWidth={1}
                />
                {updates.map((u, n) => {
                  const angle =
                    (n * Math.PI * 2) / Math.max(updates.length, 1) -
                    Math.PI / 2;
                  const nx = Math.cos(angle) * 18,
                    ny = Math.sin(angle) * 18;
                  return (
                    <G key={u.id}>
                      <Line
                        x1={0}
                        y1={0}
                        x2={nx}
                        y2={ny}
                        stroke={color}
                        strokeWidth={0.75}
                      />
                      <Circle cx={nx} cy={ny} r={2} fill={color} />
                    </G>
                  );
                })}
              </G>
            );
          })}
        </Svg>
        {mapWidth > 0 &&
          stories.map((c, i) => {
            const scale = Math.min(mapWidth / 465, mapHeight / 140);
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={t("Open star {number}", { number: i + 1 })}
                accessibilityState={{ expanded: selected === c.id }}
                onHoverIn={() => setHovered(c.id)}
                onHoverOut={() =>
                  setHovered((prev) => (prev === c.id ? null : prev))
                }
                onPress={() => {
                  setSelected(selected === c.id ? null : c.id);
                  setRevealed(false);
                }}
                style={{
                  position: "absolute",
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  left:
                    (mapWidth - 465 * scale) / 2 + coords[i][0] * scale - 22,
                  top:
                    (mapHeight - 140 * scale) / 2 +
                    coords[i][1] * scale -
                    22,
                }}
              />
            );
          })}
        {hoveredStory && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 10,
              top: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 99,
              backgroundColor: "rgba(23, 17, 36, 0.92)",
              borderWidth: 1,
              borderColor: "rgba(232, 200, 160, 0.35)",
            }}
          >
            <Text
              localize={false}
              style={{ color: colors.gold, fontSize: 11, lineHeight: 16 }}
            >
              ✦{" "}
              {hoveredStory.basis
                ? `${t("HEXAGRAM")} ${String(hoveredStory.basis.primary.number).padStart(2, "0")} · ${t(hoveredStory.basis.primary.name)}`
                : t("Saved story")}{" "}
              ·{" "}
              {new Date(hoveredStory.createdAt).toLocaleDateString(
                currentLang(),
                { month: "short", day: "numeric" },
              )}
            </Text>
          </View>
        )}
      </Animated.View>
      {compact ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <Text
            localize={false}
            style={{ color: "#C6B7D4", fontSize: 11, lineHeight: 17 }}
          >
            {t("{count} stories", { count: kept.length })} ·{" "}
            {t("{count} updates", {
              count: kept.reduce((sum, c) => sum + c.journey!.updates.length, 0),
            })}
          </Text>
          {kept.length >= 3 && (
            <Text
              style={{
                color: colors.gold,
                fontSize: 11,
                lineHeight: 17,
              }}
            >
              ✦ {t("Constellation taking shape")}
            </Text>
          )}
        </View>
      ) : (
        <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 19 }}>
          Each light is a story you chose to keep.
        </Text>
      )}
      {!compact && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {stories.map((c, i) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={t("Story {number}", { number: i + 1 })}
              accessibilityState={{ expanded: selected === c.id }}
              onPress={() => {
                setSelected(selected === c.id ? null : c.id);
                setRevealed(false);
              }}
              style={{
                borderColor: selected === c.id ? colors.gold : colors.line,
                borderWidth: 1,
                borderRadius: 14,
                padding: 13,
                minHeight: 44,
                gap: 6,
              }}
            >
              <Text
                localize={false}
                style={{ color: colors.ink, fontSize: 12 }}
              >
                {t("Story {number}", { number: i + 1 })} ·{" "}
                {new Date(c.createdAt).toLocaleDateString(currentLang(), {
                  month: "short",
                  day: "numeric",
                })}
              </Text>
              <Text
                localize={false}
                style={{ color: colors.gold, fontSize: 11 }}
              >
                {t(STORY_STATUS[c.journey!.status])} ·{" "}
                {t("{count} updates", { count: c.journey!.updates.length })}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      {chosen && (
        <View
          style={{
            gap: 10,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "rgba(214, 189, 139, 0.24)",
            backgroundColor: "#1B1528",
            padding: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text
              localize={false}
              style={{ color: colors.gold, fontSize: 11, letterSpacing: 1 }}
            >
              {chosen.basis
                ? `${t("HEXAGRAM")} ${String(chosen.basis.primary.number).padStart(2, "0")} · ${t(chosen.basis.primary.name)}`
                : t("Saved story")}{" "}
              ·{" "}
              {new Date(chosen.createdAt).toLocaleDateString(currentLang(), {
                month: "short",
                day: "numeric",
              })}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Close")}
              onPress={() => {
                setSelected(null);
                setRevealed(false);
              }}
              style={{ paddingHorizontal: 6, paddingVertical: 2 }}
            >
              <Text style={{ color: colors.muted, fontSize: 14 }}>✕</Text>
            </Pressable>
          </View>
          <Text
            localize={false}
            style={{
              color: colors.ink,
              fontSize: 14,
              lineHeight: 22,
              fontWeight: "500",
            }}
          >
            {chosen.question}
          </Text>
          {!!chosen.journey?.action && (
            <Text
              localize={false}
              style={{ color: colors.muted, fontSize: 13, lineHeight: 21 }}
            >
              ✦ {chosen.journey.action}
            </Text>
          )}
          {chosen.journey!.updates.length > 0 && (
            <Button
              title={
                revealed
                  ? "Hide past updates"
                  : t("Show {count} updates", {
                      count: chosen.journey!.updates.length,
                    })
              }
              kind="ghost"
              onPress={() => setRevealed(!revealed)}
            />
          )}
          {revealed &&
            chosen
              .journey!.updates.slice()
              .reverse()
              .map((update) => (
                <View
                  key={update.id}
                  style={{
                    borderLeftWidth: 1,
                    borderColor: colors.gold,
                    paddingLeft: 12,
                    gap: 4,
                  }}
                >
                  <Text
                    localize={false}
                    style={{ color: colors.gold, fontSize: 11 }}
                  >
                    {t(updateLabel(update))} ·{" "}
                    {new Date(update.createdAt).toLocaleDateString(
                      currentLang(),
                    )}
                  </Text>
                  {!!update.text && (
                    <Copy localize={false}>{update.text}</Copy>
                  )}
                </View>
              ))}
          <Button
            title="Open this story  ↗"
            kind="secondary"
            onPress={() => router.push(`/oracle/${chosen.id}`)}
          />
        </View>
      )}
      {!compact && (
        <Button
          title="View all stories"
          kind="ghost"
          onPress={() => router.push("/journal")}
        />
      )}
    </View>
  );
}
