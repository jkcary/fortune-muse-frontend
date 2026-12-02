import { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

/** A quiet backdrop leaves the engraved instrument, rather than nebulae, in focus. */
export function CelestialBackdrop() {
  const id = useId().replace(/:/g, "");
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { height: 1100, overflow: "hidden" }]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 1100"
        preserveAspectRatio="xMidYMin slice"
      >
        <Defs>
          <RadialGradient id={id}>
            <Stop stopColor="#72604B" stopOpacity=".15" />
            <Stop offset="1" stopColor="#141419" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="720" cy="400" r="620" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
export function PearlSurface() {
  const id = useId().replace(/:/g, "");
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: 20, overflow: "hidden" },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 600 400"
      >
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop stopColor="#D6BD8B" stopOpacity=".035" />
            <Stop offset="1" stopColor="#D6BD8B" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width="600" height="400" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
