import { useEffect, useState } from "react";
import { Animated, View } from "react-native";
import Svg, { Circle, Rect } from "react-native-svg";
import { OracleCompass } from "./OracleCompass";

/** Close the same instrument opened on arrival, using only this cast's real lines. */
export function OracleSeal({
  bits,
  love,
  size = 320,
  progress,
}: {
  bits: string;
  love: boolean;
  size?: number;
  progress: Animated.Value;
}) {
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const listener = progress.addListener(({ value }) =>
      setLit(Math.min(6, Math.max(0, Math.ceil(value * 9)))),
    );
    return () => progress.removeListener(listener);
  }, [progress]);
  const accent = love ? "#C9ABAC" : "#D3B982";
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, alignSelf: "center" }}
    >
      <Animated.View
        style={{
          opacity: progress.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.35, 0.95, 1],
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 0.75, 1],
                outputRange: [1.08, 0.97, 1],
              }),
            },
          ],
        }}
      >
        <OracleCompass size={size} bits={bits} lit={lit} still />
      </Animated.View>
      {[0, 1, 2].map((i) => {
        const angle = ((-90 + i * 120) * Math.PI) / 180;
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: size / 2 - 12,
              top: size / 2 - 12,
              width: 24,
              height: 24,
              opacity: progress.interpolate({
                inputRange: [0, 0.55, 0.75, 1],
                outputRange: [0.9, 0.7, 0, 0],
              }),
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 0.75, 1],
                    outputRange: [Math.cos(angle) * size * 0.43, 0, 0],
                  }),
                },
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 0.75, 1],
                    outputRange: [Math.sin(angle) * size * 0.43, 0, 0],
                  }),
                },
                {
                  scale: progress.interpolate({
                    inputRange: [0, 0.75, 1],
                    outputRange: [1, 0.3, 0.3],
                  }),
                },
              ],
            }}
          >
            <Svg width="24" height="24" viewBox="0 0 24 24" aria-hidden={true}>
              <Circle cx="12" cy="12" r="10" fill="#252227" stroke={accent} />
              <Rect x="9" y="9" width="6" height="6" fill={accent} />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}
