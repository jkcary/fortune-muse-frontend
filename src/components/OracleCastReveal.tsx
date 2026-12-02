import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LocalizedText as Text } from "./LocalizedText";
import { HexagramGlyph } from "./OracleArt";
import { Button } from "./ui";
import type { Basis } from "@/lib/oracle";
import { useT } from "@/lib/i18n";
import { colors, fonts } from "@/lib/theme";

export function OracleCastReveal({
  basis,
  reduced,
  onClose,
  onReveal,
}: {
  basis: Basis;
  reduced: boolean;
  onClose: () => void;
  onReveal: () => void;
}) {
  const progress = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const t = useT();
  const { primary, moving } = basis;

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduced]);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={onClose}
      accessibilityLabel={t("Your hexagram")}
    >
      <SafeAreaView style={s.overlay}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, s.backdrop, { opacity: progress }]}
        />
        <ScrollView contentContainerStyle={s.center} bounces={false}>
          <Animated.View
            accessibilityViewIsModal
            style={[
              s.content,
              {
                opacity: progress,
                transform: [
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 0.85, 1],
                      outputRange: [48, -4, 0],
                    }),
                  },
                  {
                    scale: progress.interpolate({
                      inputRange: [0, 0.85, 1],
                      outputRange: [0.88, 1.02, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={s.card}>
              <View style={s.face}>
                <Text style={s.label}>
                  {t("HEXAGRAM")} {String(primary.number).padStart(2, "0")}
                </Text>
                <View style={s.medallion}>
                  <HexagramGlyph
                    size={104}
                    bits={primary.bits}
                    moving={moving}
                    color={colors.gold}
                  />
                </View>
                <Text accessibilityRole="header" style={s.name}>
                  {primary.name}
                </Text>
                <Text style={s.keyword}>{primary.keyword}</Text>
                <View style={s.actions}>
                  <Button
                    title="Reveal your reading"
                    onPress={onReveal}
                    style={s.reveal}
                  />
                  <Button
                    title="Back to the compass"
                    kind="ghost"
                    onPress={onClose}
                  />
                </View>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1 },
  backdrop: { backgroundColor: "rgba(10, 9, 12, 0.90)" },
  center: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  content: { width: "100%", maxWidth: 340, gap: 12 },
  card: {
    backgroundColor: "#211F24",
    borderColor: colors.goldDeep,
    borderWidth: 1,
    borderRadius: 14,
    padding: 7,
    boxShadow: "0px 18px 48px #00000080",
  },
  face: {
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: "center",
    gap: 14,
  },
  label: { color: colors.gold, fontSize: 12, letterSpacing: 2 },
  medallion: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.ink,
    textAlign: "center",
  },
  keyword: { color: colors.muted, fontSize: 14, textAlign: "center" },
  actions: { width: "100%", gap: 10, marginTop: 8 },
  reveal: { borderRadius: 6 },
});
