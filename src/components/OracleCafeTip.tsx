import { Linking, Pressable, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import type { OracleCafe } from "@/lib/oracle-contract";
import { useT } from "@/lib/i18n";
import { colors } from "@/lib/theme";

export function OracleCafeTip({ cafe }: { cafe: OracleCafe }) {
  const t = useT();
  return (
    <View
      style={{
        gap: 4,
        paddingTop: 12,
        borderTopWidth: 1,
        borderColor: colors.line,
      }}
    >
      <Text
        localize={false}
        style={{ color: colors.ink, fontSize: 15, fontWeight: "600" }}
      >
        {cafe.name}
      </Text>
      <Text
        localize={false}
        style={{ color: colors.muted, fontSize: 13, lineHeight: 20 }}
      >
        {cafe.address}
      </Text>
      {cafe.drink && (
        <Text
          localize={false}
          style={{ color: colors.ink, fontSize: 13, lineHeight: 20 }}
        >
          {t("I’d order a {drink}.", { drink: cafe.drink })}
        </Text>
      )}
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 20 }}>
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(cafe.mapsUrl)}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ color: colors.gold, fontSize: 13 }}>Open map ↗</Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(cafe.website)}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ color: colors.gold, fontSize: 13 }}>
            Check menu and hours ↗
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
