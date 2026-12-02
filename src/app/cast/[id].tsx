import { LocalizedText as Text } from "@/components/LocalizedText";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  Copy,
  Display,
  Eyebrow,
  OracleShell,
  Panel,
} from "@/components/OracleShell";
import { OracleCompass } from "@/components/OracleCompass";
import { OracleCastReveal } from "@/components/OracleCastReveal";
import { useCalmMotion } from "@/components/OracleArt";
import { Button, ErrorText, Loading } from "@/components/ui";
import { oracle } from "@/lib/oracle";
import { useOracleCast } from "@/lib/useOracleCast";
import { COIN_TOSS_MS, useCoinSound } from "@/lib/useCoinSound";
import { useT } from "@/lib/i18n";
import { colors } from "@/lib/theme";

const STEP_SPIN_MS = 750;
const STEP_PAUSE_MS = 420;

export default function Ritual() {
  const { id, quick } = useLocalSearchParams<{ id: string; quick?: string }>();
  const focused = useIsFocused();
  const { cast, setCast, error, setError, reload } = useOracleCast(id);
  const [busy, setBusy] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [dismissedReveal, setDismissedReveal] = useState<string | null>(null);
  const { width, height } = useWindowDimensions();
  const mobile = width < 760;
  const rotation = useRef(new Animated.Value(0)).current;
  const reduced = useCalmMotion();
  const sound = useCoinSound();
  const t = useT();
  const alive = useRef(true);
  const lock = useRef(false);
  const autoCast = useRef(false);
  const request = useRef<AbortController | null>(null);
  const activeAnimation = useRef<Animated.CompositeAnimation | null>(null);
  useEffect(() => {
    alive.current = true;
    setBusy(false);
    setSpinning(false);
    return () => {
      alive.current = false;
      request.current?.abort();
      request.current = null;
      lock.current = false;
      activeAnimation.current?.stop();
      sound.stop();
    };
  }, [id, sound.stop]);
  function wait(ms: number, signal: AbortSignal) {
    if (ms <= 0 || signal.aborted) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        signal.removeEventListener("abort", finish);
        resolve();
      };
      const timer = setTimeout(finish, ms);
      signal.addEventListener("abort", finish, { once: true });
    });
  }
  async function toss(instant = false) {
    if (!cast || lock.current || cast.rounds.length >= 6) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      if (instant) {
        const started = Date.now();
        sound.play();
        setSpinning(true);
        const animation = Animated.timing(rotation, {
          toValue: 1,
          duration: COIN_TOSS_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        });
        activeAnimation.current = animation;
        if (!reduced) {
          rotation.setValue(0);
          animation.start();
        }
        const result = await oracle("/oracle/casts/" + id + "/rounds", {
          body: { complete: true },
          signal: controller.signal,
        });
        const remaining =
          Math.max(!reduced ? COIN_TOSS_MS : 0, sound.enabled ? 1180 : 0) -
          (Date.now() - started);
        await wait(remaining, controller.signal);
        animation.stop();
        if (
          !alive.current ||
          controller.signal.aborted ||
          request.current !== controller
        )
          return;
        rotation.setValue(0);
        setSpinning(false);
        setCast(result.cast);
        return;
      }
      // One click spins consecutively through all remaining rounds (up to 6) with a rhythmic pause between each spin.
      for (let nextIndex = cast.rounds.length; nextIndex < 6; nextIndex++) {
        if (
          !alive.current ||
          controller.signal.aborted ||
          request.current !== controller
        )
          return;
        const started = Date.now();
        sound.play();
        setSpinning(true);
        const spinDuration = reduced ? 160 : STEP_SPIN_MS;
        const animation = Animated.timing(rotation, {
          toValue: 1,
          duration: spinDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        });
        activeAnimation.current = animation;
        if (!reduced) {
          rotation.setValue(0);
          animation.start();
        }
        const result = await oracle("/oracle/casts/" + id + "/rounds", {
          body: { index: nextIndex },
          signal: controller.signal,
        });
        const remaining = spinDuration - (Date.now() - started);
        await wait(remaining, controller.signal);
        animation.stop();
        if (
          !alive.current ||
          controller.signal.aborted ||
          request.current !== controller
        )
          return;
        rotation.setValue(0);
        setSpinning(false);
        setCast(result.cast);
        if (nextIndex < 5) {
          await wait(reduced ? 180 : STEP_PAUSE_MS, controller.signal);
        }
      }
    } catch (e: any) {
      if (alive.current && request.current === controller) {
        sound.stop();
        setError(e.message);
      }
    } finally {
      clearTimeout(timeout);
      activeAnimation.current?.stop();
      if (request.current === controller) {
        lock.current = false;
        request.current = null;
        if (alive.current) {
          rotation.setValue(0);
          setSpinning(false);
          setBusy(false);
        }
      }
    }
  }
  useEffect(() => {
    if (
      quick === "1" &&
      cast &&
      cast.id === id &&
      cast.rounds.length === 0 &&
      !autoCast.current
    ) {
      autoCast.current = true;
      void toss(false);
    }
  }, [quick, cast, id]);
  if (!cast || cast.id !== id)
    return (
      <OracleShell>
        <View style={{ paddingVertical: 70 }}>
          {error ? (
            <Panel>
              <Copy>{error}</Copy>
              <Button title="Try again" onPress={() => void reload()} />
              <Button
                title="Begin a new reading"
                kind="secondary"
                onPress={() => router.push("/ask")}
              />
            </Panel>
          ) : (
            <Loading label="Returning to your ritual…" />
          )}
        </View>
      </OracleShell>
    );
  const n = cast.rounds.length;
  const basis = n === 6 ? cast.basis : null;
  const showReveal = focused && !busy && dismissedReveal !== cast.id;
  const reveal = () => router.replace("/oracle/" + id);
  const last = cast.rounds.at(-1);
  const compassSize = Math.max(
    240,
    Math.min(width - 36, height - 380, mobile ? 340 : 420),
  );
  return (
    <OracleShell immersive>
      <View
        style={{
          alignItems: "center",
          paddingTop: 18,
          paddingBottom: 28,
          gap: 10,
        }}
      >
        <Eyebrow>02 / THE COIN RITUAL</Eyebrow>
        <Display size={mobile ? 35 : 48}>
          {n === 6 ? "A pattern emerges." : "Let your question take shape."}
        </Display>
        <View style={{ maxWidth: 620 }}>
          <Copy muted localize={false}>
            “{cast.question}”
          </Copy>
        </View>
        <View style={{ marginVertical: 8 }}>
          <OracleCompass
            size={compassSize}
            still
            rounds={cast.rounds}
            spin={spinning && !reduced ? rotation : undefined}
          />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          {[0, 1, 2].map((i) => (
            <Animated.View
              key={i}
              style={[
                s.coin,
                {
                  transform: [
                    {
                      rotateY: rotation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", "360deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={s.coinHole} />
              <Text style={s.coinValue}>
                {spinning ? "·" : last ? last.coins[i] : "·"}
              </Text>
            </Animated.View>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={s.status}>
          {spinning
            ? t("Casting line {n} of 6…", { n: Math.min(n + 1, 6) })
            : n === 6
              ? "Your six lines are complete."
              : last
                ? "Line " +
                  n +
                  " · " +
                  last.coins.join(" + ") +
                  " = " +
                  last.value
                : "Three coins. One intention."}
        </Text>
        <View style={{ flexDirection: "row", gap: 7, marginTop: 4 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View
              key={i}
              style={{
                width: mobile ? 32 : 42,
                height: 2,
                backgroundColor: i < n ? colors.gold : colors.line,
              }}
            />
          ))}
        </View>
        <Text style={s.progress}>{n} / 6</Text>
        <View style={{ width: "100%", maxWidth: 420, gap: 8 }}>
          <ErrorText>{error}</ErrorText>
          {sound.unavailable && (
            <Text accessibilityLiveRegion="polite" style={s.status}>
              Coin sounds are unavailable here. You can still cast.
            </Text>
          )}
          {n < 6 && (
            <>
              <Button
                title={
                  busy
                    ? t("Casting line {n} of 6…", { n: Math.min(n + 1, 6) })
                    : n === 0
                      ? "Cast all 6 lines  ↗"
                      : t("Continue casting ({n}/6)  ↗", { n })
                }
                loading={busy}
                onPress={() => void toss(false)}
                style={{ borderRadius: 6 }}
              />
              <Button
                title="Skip animation & finish now"
                kind="ghost"
                disabled={busy}
                onPress={() => void toss(true)}
              />
            </>
          )}
          {n === 6 && (!basis || !showReveal) && (
            <Button
              title={basis ? "Reveal your reading" : "Try again"}
              onPress={basis ? reveal : () => void reload()}
              style={{ borderRadius: 6 }}
            />
          )}
          <Text style={s.status}>
            Each cast is saved as it happens. You can pause or refresh.
          </Text>
          <Text style={s.status}>
            Built from the bottom up. Rose-colored lines are moving lines — they
            turn into their opposite.
          </Text>
          <Button
            title="How does this work? ↗"
            kind="ghost"
            onPress={() => router.push("/method")}
          />
        </View>
      </View>
      {basis && showReveal && (
        <OracleCastReveal
          key={cast.id}
          basis={basis}
          reduced={reduced}
          onClose={() => setDismissedReveal(cast.id)}
          onReveal={reveal}
        />
      )}
    </OracleShell>
  );
}
const s = StyleSheet.create({
  coin: {
    width: 33,
    height: 33,
    borderRadius: 20,
    backgroundColor: "#A88B55",
    borderWidth: 1,
    borderColor: "#D5BB87",
    alignItems: "center",
    justifyContent: "center",
  },
  coinHole: {
    width: 7,
    height: 7,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderColor: "#DEC796",
  },
  coinValue: { position: "absolute", bottom: 1, fontSize: 7, color: "#362B1D" },
  soundButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: {
    fontSize: 10,
    color: colors.gold,
    letterSpacing: 2,
    textAlign: "center",
  },
  status: {
    fontSize: 11,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 19,
  },
});
