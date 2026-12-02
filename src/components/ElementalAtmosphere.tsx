import { useEffect, useId, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { useCalmMotion } from "./OracleArt";

type ElementKey =
  | "heaven"
  | "earth"
  | "water"
  | "fire"
  | "thunder"
  | "wind"
  | "mountain"
  | "lake";

const TRIGRAM_ELEMENT: Record<string, ElementKey> = {
  "111": "heaven",
  "000": "earth",
  "010": "water",
  "101": "fire",
  "100": "thunder",
  "011": "wind",
  "001": "mountain",
  "110": "lake",
};

const PALETTES: Record<
  ElementKey,
  { skyTop: string; skyMid: string; glow: string; accent: string }
> = {
  heaven: {
    skyTop: "#1A1533",
    skyMid: "#302454",
    glow: "#F5DC9C",
    accent: "#E5C686",
  },
  earth: {
    skyTop: "#1D1728",
    skyMid: "#3A2C3B",
    glow: "#EBC892",
    accent: "#D3A978",
  },
  water: {
    skyTop: "#13192D",
    skyMid: "#223354",
    glow: "#C9E0FA",
    accent: "#9EC2EA",
  },
  fire: {
    skyTop: "#251428",
    skyMid: "#4F263B",
    glow: "#F7C58B",
    accent: "#EAA27E",
  },
  thunder: {
    skyTop: "#191531",
    skyMid: "#352656",
    glow: "#EED69C",
    accent: "#C9B1EA",
  },
  wind: {
    skyTop: "#151D2E",
    skyMid: "#2A394E",
    glow: "#E8D8B0",
    accent: "#B8D0CE",
  },
  mountain: {
    skyTop: "#1A162B",
    skyMid: "#33284A",
    glow: "#F2D4DE",
    accent: "#CBB4DA",
  },
  lake: {
    skyTop: "#171A30",
    skyMid: "#2C3352",
    glow: "#F5DFC2",
    accent: "#D9BEE2",
  },
};

/**
 * Serene procedural nature atmosphere derived from the hexagram's upper & lower trigrams.
 * Gives every reading a calm, living visual canvas before the user reads a single paragraph.
 */
export function ElementalAtmosphere({
  bits,
  height = 176,
}: {
  bits: string;
  height?: number;
}) {
  const id = useId().replace(/:/g, "");
  const reduced = useCalmMotion();
  const breath = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) {
      breath.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 5200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 5200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, breath]);

  const lower = TRIGRAM_ELEMENT[bits.slice(0, 3)] ?? "earth";
  const upper = TRIGRAM_ELEMENT[bits.slice(3, 6)] ?? "heaven";
  const p = PALETTES[upper];
  const lp = PALETTES[lower];

  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={[StyleSheet.absoluteFill, { height, overflow: "hidden" }]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 760 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <Defs>
          <LinearGradient id={id + "sky"} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={p.skyTop} />
            <Stop offset="68%" stopColor={p.skyMid} />
            <Stop offset="100%" stopColor="#14111E" />
          </LinearGradient>
          <RadialGradient id={id + "orb"} cx="78%" cy="32%" r="44%">
            <Stop offset="0%" stopColor={p.glow} stopOpacity="0.48" />
            <Stop offset="45%" stopColor={p.accent} stopOpacity="0.16" />
            <Stop offset="100%" stopColor={p.skyMid} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={id + "hill"} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={lp.skyMid} stopOpacity="0.82" />
            <Stop offset="100%" stopColor="#14111E" stopOpacity="0.98" />
          </LinearGradient>
        </Defs>
        <Rect width="760" height="220" fill={`url(#${id}sky)`} />
        <Rect width="760" height="220" fill={`url(#${id}orb)`} />

        {/* Subtle celestial stars & orbit arc */}
        <Path
          d="M 420 -20 A 260 260 0 0 0 740 165"
          fill="none"
          stroke={p.glow}
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        {[
          [92, 34, 1.5, 0.7],
          [168, 58, 1.1, 0.5],
          [245, 28, 1.8, 0.8],
          [340, 48, 1.2, 0.5],
          [460, 32, 1.6, 0.75],
          [545, 64, 1.2, 0.45],
          [685, 36, 1.7, 0.75],
        ].map(([cx, cy, r, op], i) => (
          <Circle key={i} cx={cx} cy={cy} r={r} fill="#FFF7DF" opacity={op} />
        ))}

        {/* Upper trigram sky motif */}
        {(upper === "fire" || upper === "heaven") && (
          <Circle cx="595" cy="70" r="26" fill={p.glow} opacity="0.28" />
        )}
        {(upper === "water" || upper === "mountain" || upper === "lake") && (
          <Path
            d="M598 46C584 48 575 61 577 75C579 89 592 98 606 96C595 93 588 83 589 72C590 61 597 52 606 49C603 47 601 46 598 46Z"
            fill={p.glow}
            opacity="0.72"
          />
        )}
        {upper === "wind" && (
          <G stroke={p.glow} strokeOpacity="0.28" strokeWidth="1.2" fill="none">
            <Path d="M 110 72 Q 240 48 390 74 T 660 66" />
            <Path d="M 170 96 Q 310 76 470 96 T 720 88" />
          </G>
        )}
        {upper === "thunder" && (
          <Path
            d="M 592 38 L 574 74 H 592 L 580 108 L 612 66 H 593 Z"
            fill={p.glow}
            opacity="0.45"
          />
        )}

        {/* Lower trigram serene landscape */}
        {lower === "mountain" || lower === "earth" ? (
          <G>
            <Path
              d="M 0 185 Q 130 115 265 162 T 535 138 T 760 165 L 760 220 L 0 220 Z"
              fill={`url(#${id}hill)`}
            />
            <Path
              d="M 0 202 Q 190 156 380 186 T 760 176 L 760 220 L 0 220 Z"
              fill="#14111E"
              opacity="0.75"
            />
          </G>
        ) : lower === "water" || lower === "lake" ? (
          <G>
            <Rect y="156" width="760" height="64" fill={`url(#${id}hill)`} />
            {[168, 180, 194, 208].map((y, i) => (
              <Path
                key={y}
                d={`M ${60 + i * 30} ${y} Q 240 ${y - 4} 420 ${y} T 720 ${y}`}
                fill="none"
                stroke={p.glow}
                strokeOpacity={0.28 - i * 0.05}
                strokeWidth="1.1"
              />
            ))}
          </G>
        ) : (
          <Path
            d="M 0 190 Q 210 146 420 174 T 760 160 L 760 220 L 0 220 Z"
            fill={`url(#${id}hill)`}
          />
        )}
      </Svg>

      {/* Soft breathing glow overlay */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: p.glow,
            opacity: breath.interpolate({
              inputRange: [0, 1],
              outputRange: [0.01, 0.06],
            }),
          },
        ]}
      />
    </View>
  );
}
