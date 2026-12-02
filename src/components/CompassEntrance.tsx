import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LocalizedText as Text } from "./LocalizedText";
import { OracleCompass } from "./OracleCompass";
import { useCalmMotion } from "./OracleArt";
import { useT } from "@/lib/i18n";
import { colors, fonts } from "@/lib/theme";

export function CompassEntrance() {
  const { width, height } = useWindowDimensions();
  const mobile = width < 760;
  const size = Math.min(
    mobile ? width - 26 : 640,
    mobile ? height * 0.48 : height * 0.62,
  );
  const reduced = useCalmMotion();
  const t = useT();
  const spin = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(0)).current;
  const raysSpin = useRef(new Animated.Value(0)).current;
  const active = useRef<Animated.CompositeAnimation | null>(null);
  const raysLoop = useRef<Animated.CompositeAnimation | null>(null);
  const locked = useRef(false);
  const visible = useRef(false);
  const arrivalTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [stage, setStage] = useState<"idle" | "turning" | "opened">("idle");
  const [focused, setFocused] = useState(false);
  const navigate = useCallback(
    () => router.push({ pathname: "/ask", params: { ritual: "opened" } }),
    [],
  );
  useFocusEffect(
    useCallback(() => {
      visible.current = true;
      locked.current = false;
      setStage("idle");
      spin.setValue(0);
      lift.setValue(0);
      raysSpin.setValue(0);
      return () => {
        visible.current = false;
        if (arrivalTimer.current) clearTimeout(arrivalTimer.current);
        active.current?.stop();
        raysLoop.current?.stop();
        locked.current = true;
      };
    }, [spin, lift, raysSpin]),
  );
  useEffect(() => {
    if (stage !== "opened") return;
    const timer = setTimeout(
      () => {
        if (visible.current) navigate();
      },
      reduced ? 450 : 1400,
    );
    arrivalTimer.current = timer;
    return () => clearTimeout(timer);
  }, [stage, navigate, reduced]);
  // An accessibility preference changed during the opening must also stop rotation.
  useEffect(() => {
    if (reduced && locked.current && stage === "turning") {
      active.current?.stop();
      raysLoop.current?.stop();
      spin.setValue(0);
      lift.setValue(1);
      setStage("opened");
    }
  }, [reduced, stage, spin, lift]);
  function open() {
    if (locked.current) return;
    locked.current = true;
    setStage("turning");
    if (reduced) {
      lift.setValue(1);
      setStage("opened");
      return;
    }
    raysSpin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(raysSpin, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
      }),
    );
    raysLoop.current = loop;
    const animation = Animated.sequence([
      Animated.timing(spin, {
        toValue: 1,
        duration: 2400,
        easing: Easing.bezier(0.2, 0.65, 0.15, 1),
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(lift, {
        toValue: 1,
        duration: 1050,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: Platform.OS !== "web",
      }),
    ]);
    active.current = animation;
    loop.start();
    animation.start(({ finished }) => {
      if (finished) setStage("opened");
    });
  }
  return (
    <View
      style={[
        s.stage,
        {
          minHeight: Math.max(mobile ? 600 : 720, height - (mobile ? 78 : 94)),
          paddingTop: mobile ? 26 : 30,
        },
      ]}
    >
      <Text style={s.eyebrow}>AN ANCIENT DECISION RITUAL · MODERN CROSSROADS</Text>
      <Text
        accessibilityRole="header"
        style={[
          s.title,
          { fontSize: mobile ? 36 : 49, lineHeight: mobile ? 44 : 60 },
        ]}
      >
        A moment before the answer.
      </Text>
      <Text style={[s.intro, { paddingHorizontal: mobile ? 8 : 0 }]}>
        Career shifts, hard conversations, life crossroads — begin with a touch.
      </Text>
      <Pressable
        onPress={open}
        disabled={stage !== "idle"}
        accessibilityRole="button"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={t("Touch to open the compass")}
        accessibilityState={{
          disabled: stage !== "idle",
          busy: stage === "turning",
        }}
        style={({ pressed }) => [
          s.instrument,
          {
            marginVertical: mobile ? 16 : 12,
            opacity: pressed ? 0.85 : 1,
            borderColor: focused ? colors.gold : "transparent",
          },
        ]}
      >
        <OracleCompass
          size={size}
          spin={stage !== "idle" ? spin : undefined}
          lift={lift}
          raysSpin={stage !== "idle" ? raysSpin : undefined}
        />
        {stage === "idle" && (
          <View pointerEvents="none" style={s.touchLabel}>
            <Text style={s.touchText}>TOUCH TO BEGIN</Text>
          </View>
        )}
      </Pressable>
      <View
        accessibilityLiveRegion="polite"
        style={{ alignItems: "center", gap: 8, minHeight: 57 }}
      >
        <Text style={s.caption}>
          {stage === "idle"
            ? "The compass opens. Your question gives it meaning."
            : stage === "turning"
              ? "Let the compass settle…"
              : "Your disc is open. Tell Selene what brought you here."}
        </Text>
        <Text style={s.note}>
          {stage === "opened"
            ? "Your hexagram will form after you confirm your question."
            : "Free to begin · No account needed"}
        </Text>
      </View>
      <Pressable
        accessibilityRole="link"
        disabled={stage !== "idle"}
        onPress={() => router.push({ pathname: "/ask", params: { mode: "quick" } })}
        style={{ padding: 12, opacity: stage === "idle" ? 1 : 0 }}
      >
        <Text style={s.skip}>In a hurry? 30-second quick cast ↗</Text>
      </Pressable>
      <View style={s.baseline}>
        <View style={s.rule} />
        <Text style={s.baselineText}>ROOTED IN THE I CHING</Text>
        <View style={s.rule} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  stage: { alignItems: "center", paddingBottom: 24 },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 2.2,
    textAlign: "center",
    lineHeight: 18,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    textAlign: "center",
    marginTop: 14,
  },
  intro: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 8,
  },
  instrument: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
  },
  touchLabel: { position: "absolute", top: "69%", alignSelf: "center" },
  touchText: { color: colors.gold, fontSize: 8, letterSpacing: 1.6 },
  caption: {
    color: colors.ink,
    fontFamily: fonts.display,
    fontSize: 17,
    lineHeight: 24,
    textAlign: "center",
  },
  note: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 18,
    textAlign: "center",
  },
  skip: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 20,
    textDecorationLine: "underline",
  },
  baseline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 12,
  },
  baselineText: { color: colors.gold, fontSize: 8, letterSpacing: 2 },
  rule: { width: 34, height: 1, backgroundColor: colors.line },
});
