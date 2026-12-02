import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { CompassEntrance } from "./CompassEntrance";
import { Copy, Eyebrow, OracleShell } from "./OracleShell";
import { OracleStorySky } from "./OracleStorySky";
import { OracleReturnHome } from "./OracleReturnHome";
import { GardenInvitation } from "./GardenInvitation";
import { OracleGlowButton } from "./OracleGlowButton";
import {
  ArchDoorIcon,
  CareerStarIcon,
  ChatHaloIcon,
  ConstellationIcon,
  StarSproutIcon,
  TwinMoonsIcon,
} from "./OracleIcons";
import { isKeptStory, isSavedReading, mergeStory } from "@/lib/storyReturn";
import type { OracleReturnPreferences } from "@/lib/oracle-contract";
import { Button, ErrorText, Loading } from "./ui";
import { latestCast, oracle, pendingCast, type OracleCast } from "@/lib/oracle";
import { useSession } from "@/lib/session";
import { colors, fonts } from "@/lib/theme";

export default function Explore() {
  const { width } = useWindowDimensions();
  const mobile = width < 760;
  const { me } = useSession();
  const [startingNew, setStartingNew] = useState(false);
  const [recent, setRecent] = useState<OracleCast | null>(null);
  const [casts, setCasts] = useState<OracleCast[]>([]);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<{
    id: string;
    chapter: string;
  } | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setCasts([]);
      setOwnerId(null);
      setRecent(null);
      setCurrentId(null);
      setHighlight(null);
      setError("");
      void (async () => {
        if (me) {
          const pending = await pendingCast.get();
          if (!active) return;
          if (pending) {
            await pendingCast.set(null);
            if (active) router.replace(`/oracle/${pending}`);
            return;
          }
          try {
            const result = await oracle<{
              casts: OracleCast[];
              returnPreferences?: OracleReturnPreferences;
            }>("/oracle/journal");
            if (active) {
              setCasts(result.casts);
              setOwnerId(me.id);
              setCurrentId(result.returnPreferences?.currentCastId ?? null);
            }
          } catch {
            if (active)
              setError(
                "Your stories could not load. Try again when you’re ready.",
              );
          }
        } else {
          const id = await latestCast.get();
          if (!id || !active) return;
          try {
            const result = await oracle<{ cast: OracleCast }>(
              `/oracle/casts/${id}`,
            );
            if (active && !result.cast.privateMode) setRecent(result.cast);
          } catch {
            /* Expired guest stories are not return invitations. */
          }
        }
      })();
      return () => {
        active = false;
      };
    }, [me?.id, reload]),
  );
  const visibleCasts = ownerId === me?.id ? casts : [];
  const hasStory = visibleCasts.some((c) => isSavedReading(c));
  const hasConstellation = visibleCasts.some((c) => isKeptStory(c));
  const resolvingStories = Boolean(me && ownerId !== me.id && !error);
  function updateStory(next: OracleCast) {
    setCasts((previous) =>
      previous.map((c) => (c.id === next.id ? mergeStory(c, next) : c)),
    );
    const chapter = next.journey?.updates.at(-1)?.id;
    if (chapter) setHighlight({ id: next.id, chapter });
  }
  return (
    <OracleShell
      key={startingNew ? "ritual" : "home"}
      immersive={startingNew}
    >
      {me && hasStory && !startingNew && (
        <>
          <View
            style={{
              flexDirection: width >= 900 ? "row" : "column",
              alignItems: "flex-start",
              gap: 12,
              marginTop: 20,
            }}
          >
            <View
              style={
                width >= 900 && hasConstellation
                  ? { flex: 1, minWidth: 0 }
                  : { width: "100%" }
              }
            >
              <OracleReturnHome
                key={me.id}
                casts={visibleCasts}
                currentId={currentId}
                onPreference={setCurrentId}
                onUpdated={updateStory}
              />
            </View>
            {hasConstellation && (
              <View
                style={
                  width >= 900 ? { flex: 1, minWidth: 0 } : { width: "100%" }
                }
              >
                <OracleStorySky
                  compact
                  casts={visibleCasts}
                  highlightedId={highlight?.id}
                  highlightKey={highlight?.chapter}
                />
              </View>
            )}
          </View>
          <View style={{ gap: 10, paddingVertical: 18 }}>
            <Eyebrow>A NEW POSSIBILITY</Eyebrow>
            <Copy muted>Have something else on your mind?</Copy>
            <OracleGlowButton
              title="Explore a new question"
              onPress={() => setStartingNew(true)}
            />
          </View>
        </>
      )}
      {!!error && (
        <View style={{ paddingTop: 20 }}>
          <ErrorText>{error}</ErrorText>
          <Button
            title="Try loading my stories again"
            kind="ghost"
            onPress={() => setReload((n) => n + 1)}
          />
        </View>
      )}
      {resolvingStories && (
        <View style={{ paddingVertical: 70 }}>
          <Loading label="Returning to your stories…" />
        </View>
      )}
      {!resolvingStories && (!hasStory || startingNew) && <CompassEntrance />}
      {startingNew && hasStory && (
        <Button
          title="Return to my stories"
          kind="ghost"
          onPress={() => setStartingNew(false)}
        />
      )}
      <View style={{ paddingTop: 28, paddingBottom: 16, gap: 6 }}>
        <Eyebrow>START WHERE YOU ARE</Eyebrow>
        <Text style={s.title}>What’s on your mind tonight?</Text>
      </View>
      <View style={{ flexDirection: mobile ? "column" : "row", gap: 14 }}>
        {(
          [
            [
              "wealth",
              "01",
              "A choice at work",
              "Next role, new direction, or a bold move.",
              "Find my next step ↗",
              <CareerStarIcon key="c" size={42} />,
            ],
            [
              "love",
              "02",
              "Someone on my mind",
              "A hard conversation or a closer bond.",
              "Explore my connection ↗",
              <TwinMoonsIcon key="l" size={42} />,
            ],
            [
              "wealth",
              "03",
              "A little curiosity",
              "No big dilemma—just one small spark.",
              "See what opens up ↗",
              <StarSproutIcon key="s" size={42} />,
            ],
          ] as const
        ).map(([topic, n, title, copy, label, icon]) => (
          <Pressable
            key={n}
            accessibilityRole="link"
            onPress={() =>
              router.push({
                pathname: "/ask",
                params: {
                  topic,
                  ...(n === "03" ? { starter: "curiosity" } : {}),
                },
              })
            }
            style={({ pressed }) => [
              s.path,
              { opacity: pressed ? 0.85 : 1, flex: mobile ? undefined : 1 },
            ]}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {icon}
              <Text
                style={{
                  color: n === "02" ? colors.love : colors.gold,
                  fontSize: 11,
                  letterSpacing: 2,
                }}
              >
                {n} /
              </Text>
            </View>
            <Text style={s.pathTitle}>{title}</Text>
            <Text style={s.description}>{copy}</Text>
            <Text style={{ color: colors.gold, fontSize: 12, marginTop: 6 }}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      <GardenInvitation />
      {recent && (
        <View style={s.resume}>
          <Text style={s.small}>
            {recent.journey?.action
              ? "Your small step is waiting here."
              : "Your last question is waiting."}
          </Text>
          <Button
            title="Continue my story ↗"
            kind="ghost"
            onPress={() =>
              router.push((recent.basis ? "/oracle/" : "/cast/") + recent.id)
            }
          />
        </View>
      )}
      <View
        style={{
          paddingTop: 34,
          flexDirection: mobile ? "column" : "row",
          gap: 12,
        }}
      >
        {(
          [
            ["01", "Ask in your words", "Chat with Selene or 30s quick cast", <ChatHaloIcon key="1" size={20} />],
            ["02", "Open one door", "Two calm angles on your crossroads", <ArchDoorIcon key="2" size={20} />],
            ["03", "Keep one step", "Return anytime as things unfold", <ConstellationIcon key="3" size={20} />],
          ] as const
        ).map(([n, title, copy, icon]) => (
          <View
            key={n}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: "#1A1526",
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: "#261E38",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {icon}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.ink, fontSize: 14, fontWeight: "500" }}>
                {title}
              </Text>
              <Text style={s.small}>{copy}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ paddingVertical: 42, gap: 12, alignItems: "center" }}>
        <Text style={s.small}>
          Rooted in the I Ching. Made for your own judgment.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          <Button
            title="Explore the method"
            kind="ghost"
            onPress={() => router.push("/method")}
          />
          <Button
            title="See a sample reading ↗"
            kind="ghost"
            onPress={() => router.push("/sample")}
          />
        </View>
      </View>
    </OracleShell>
  );
}
const s = StyleSheet.create({
  hero: { alignItems: "center", gap: 18 },
  micro: { color: "#C6B4D0", fontSize: 9, letterSpacing: 1.2, lineHeight: 18 },
  small: { color: colors.muted, fontSize: 12, lineHeight: 21 },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 31,
    lineHeight: 39,
  },
  path: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    padding: 24,
    gap: 14,
  },
  pathTitle: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 27,
    lineHeight: 33,
  },
  description: { color: colors.muted, fontSize: 13, lineHeight: 23, flex: 1 },
  resume: {
    paddingTop: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
});
