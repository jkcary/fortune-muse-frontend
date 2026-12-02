import { useState } from "react";
import { Pressable } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { colors } from "@/lib/theme";

/** Shared call to action, with the compass's quiet brass finish. */
export function OracleGlowButton({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => ({
        minHeight: 50,
        width: "100%",
        borderRadius: 6,
        backgroundColor: pressed
          ? "#AF925F"
          : hovered
            ? "#DDC495"
            : colors.gold,
        borderWidth: 1,
        borderColor: focused ? colors.ink : "#D6BD8B",
        outlineWidth: focused ? 2 : 0,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        paddingHorizontal: 22,
      })}
    >
      <Text
        style={{
          fontWeight: "600",
          fontSize: 14,
          lineHeight: 20,
          color: "#211E19",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
