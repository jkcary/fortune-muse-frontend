import { useId } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { useAmbientMotion } from "@/lib/useAmbientMotion";
import { useI18n, useT } from "@/lib/i18n";

// Bottom-to-top trigram lines arranged in authentic Later Heaven (后天八卦) directions, aligned with the 24 Mountains (0° North = 坎/子 clockwise).
const TRIGRAMS = [
  ["010", "WATER"], // 0° North · 坎 (子)
  ["001", "MOUNTAIN"], // 45° NE · 艮 (艮)
  ["100", "THUNDER"], // 90° East · 震 (卯)
  ["011", "WIND"], // 135° SE · 巽 (巽)
  ["101", "FIRE"], // 180° South · 离 (午)
  ["000", "EARTH"], // 225° SW · 坤 (坤)
  ["110", "LAKE"], // 270° West · 兑 (酉)
  ["111", "HEAVEN"], // 315° NW · 乾 (乾)
] as const;

// Authentic Luopan 24 Mountains (二十四山): 12 Earthly Branches (地支), 8 Heavenly Stems (天干), 4 Corner Trigrams (四维), 15° each starting from 0° North (子).
const TWENTY_FOUR_MOUNTAINS: readonly [
  string,
  "cardinal" | "branch" | "stem" | "trigram",
][] = [
  ["子", "cardinal"], // 0° North
  ["癸", "stem"], // 15°
  ["丑", "branch"], // 30°
  ["艮", "trigram"], // 45° NE
  ["寅", "branch"], // 60°
  ["甲", "stem"], // 75°
  ["卯", "cardinal"], // 90° East
  ["乙", "stem"], // 105°
  ["辰", "branch"], // 120°
  ["巽", "trigram"], // 135° SE
  ["巳", "branch"], // 150°
  ["丙", "stem"], // 165°
  ["午", "cardinal"], // 180° South
  ["丁", "stem"], // 195°
  ["未", "branch"], // 210°
  ["坤", "trigram"], // 225° SW
  ["申", "branch"], // 240°
  ["庚", "stem"], // 255°
  ["酉", "cardinal"], // 270° West
  ["辛", "stem"], // 285°
  ["戌", "branch"], // 300°
  ["乾", "trigram"], // 315° NW
  ["亥", "branch"], // 330°
  ["壬", "stem"], // 345°
];

const KEY_DEGREES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export function CompassMedallion({
  size = 148,
  rounds,
  bits,
  lit = 6,
}: {
  size?: number;
  rounds?: readonly { value: number }[];
  bits?: string;
  lit?: number;
}) {
  const id = useId().replace(/:/g, "");
  const { lang } = useI18n();
  const revealed = rounds !== undefined || bits !== undefined;
  const directions =
    lang === "zh-Hans"
      ? (["北", "东", "南", "西"] as const)
      : lang === "zh-Hant"
        ? (["北", "東", "南", "西"] as const)
        : (["N", "E", "S", "W"] as const);
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" aria-hidden={true}>
      <Defs>
        <LinearGradient id={id + "metal"} x1="0" y1="0" x2="1" y2="1">
          <Stop stopColor="#DEC794" />
          <Stop offset=".35" stopColor="#8E7149" />
          <Stop offset=".65" stopColor="#D3B77E" />
          <Stop offset="1" stopColor="#655035" />
        </LinearGradient>
        <RadialGradient id={id + "face"} cx=".35" cy=".2" r=".95">
          <Stop stopColor="#34312D" />
          <Stop offset="1" stopColor="#15151B" />
        </RadialGradient>
      </Defs>
      <Circle cx="100" cy="103" r="94" fill="#050608" opacity=".6" />
      <Circle cx="100" cy="100" r="93" fill={`url(#${id}metal)`} />
      <Circle
        cx="100"
        cy="100"
        r="89"
        fill={`url(#${id}face)`}
        stroke="#E0C591"
        strokeWidth=".6"
      />
      <Circle
        cx="100"
        cy="100"
        r="80"
        fill="none"
        stroke="#B89A65"
        strokeWidth=".7"
      />
      <Circle
        cx="100"
        cy="100"
        r="75"
        fill="none"
        stroke="#B89A65"
        strokeOpacity=".25"
        strokeDasharray="1 5"
      />
      {revealed ? (
        Array.from({ length: 6 }, (_, i) => {
          const value = rounds?.[i]?.value;
          const bit =
            bits?.[i] ?? (value === undefined ? undefined : String(value % 2));
          const y = 137 - i * 16;
          const fill = value === 6 || value === 9 ? "#C9ABAC" : "#D6BD8B";
          const opacity = i < lit ? 1 : 0.12;
          return bit === undefined ? (
            <Line
              key={i}
              x1="68"
              x2="132"
              y1={y + 3}
              y2={y + 3}
              stroke="#B49B72"
              strokeOpacity=".22"
              strokeDasharray="2 5"
            />
          ) : bit === "1" ? (
            <Rect
              key={i}
              x="65"
              y={y}
              width="70"
              height="6"
              rx="1"
              fill={fill}
              opacity={opacity}
            />
          ) : (
            <G key={i} fill={fill} opacity={opacity}>
              <Rect x="65" y={y} width="28" height="6" rx="1" />
              <Rect x="107" y={y} width="28" height="6" rx="1" />
            </G>
          );
        })
      ) : (
        <G>
          <G stroke="#D6BD8B" fill="none">
            <Circle cx="100" cy="100" r="35" strokeWidth="1" />
            <Circle cx="100" cy="100" r="29" strokeWidth=".5" opacity=".5" />
            <Rect x="89" y="89" width="22" height="22" strokeWidth="1.4" />
          </G>
          {(
            [
              [100, 58, directions[0]],
              [147, 105, directions[1]],
              [100, 152, directions[2]],
              [53, 105, directions[3]],
            ] as const
          ).map(([x, y, label]) => (
            <SvgText
              key={label}
              x={x}
              y={y}
              fill="#D6BD8B"
              fontSize={lang.startsWith("zh") ? 13 : 12}
              fontWeight="600"
              letterSpacing={1}
              textAnchor="middle"
            >
              {label}
            </SvgText>
          ))}
        </G>
      )}
      {[0, 90, 180, 270].map((a) => (
        <Path
          key={a}
          d="M100 17l3 7-3 7-3-7z"
          transform={`rotate(${a} 100 100)`}
          fill="#C6AA76"
        />
      ))}
    </Svg>
  );
}

/** Shared instrument for opening, server-recorded coin rounds, and the closing seal. */
export function OracleCompass({
  size = 560,
  spin,
  lift,
  raysSpin,
  rounds,
  bits,
  lit,
  still = false,
}: {
  size?: number;
  spin?: Animated.Value;
  lift?: Animated.Value;
  raysSpin?: Animated.Value;
  rounds?: readonly { value: number }[];
  bits?: string;
  lit?: number;
  still?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const t = useT();
  const { phase, reduced } = useAmbientMotion(14000, !still && !spin);
  const rotation = spin ?? phase;
  const moving = Boolean(spin) || (!still && !reduced);
  const raySize = size * 1.45;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={{ width: size, height: size, overflow: "visible" }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: lift
              ? lift.interpolate({
                  inputRange: [0, 0.4, 1],
                  outputRange: [1, 0.75, 0.25],
                })
              : 1,
            transform: [
              ...(lift
                ? [
                    {
                      scale: lift.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 0.9],
                      }),
                    },
                  ]
                : []),
              {
                rotate: moving
                  ? rotation.interpolate({
                      inputRange: [0, 1],
                      outputRange: spin
                        ? ["0deg", "1080deg"]
                        : ["-4deg", "4deg"],
                    })
                  : "0deg",
              },
            ],
          },
        ]}
      >
        <Svg
          width={size}
          height={size}
          viewBox="0 0 640 640"
          aria-hidden={true}
        >
          <Defs>
            <LinearGradient id={id + "brass"} x1="0" y1="0" x2="1" y2="1">
              <Stop stopColor="#ECD8A7" />
              <Stop offset=".3" stopColor="#9A7D50" />
              <Stop offset=".6" stopColor="#D0B47B" />
              <Stop offset="1" stopColor="#715A3E" />
            </LinearGradient>
            <RadialGradient id={id + "body"}>
              <Stop stopColor="#25232B" />
              <Stop offset=".8" stopColor="#19191F" />
              <Stop offset="1" stopColor="#24232A" />
            </RadialGradient>
          </Defs>
          <Circle cx="320" cy="324" r="305" fill="#050608" opacity=".5" />
          <Circle
            cx="320"
            cy="320"
            r="303"
            fill={`url(#${id}body)`}
            stroke={`url(#${id}brass)`}
            strokeWidth="2.5"
          />
          {[298, 289, 275, 266, 224, 182, 173, 158, 148].map((r, i) => (
            <Circle
              key={r}
              cx="320"
              cy="320"
              r={r}
              fill="none"
              stroke={`url(#${id}brass)`}
              strokeWidth={i === 3 || i === 6 ? 1.2 : 0.65}
              opacity={i % 2 ? 0.65 : 0.32}
            />
          ))}
          {Array.from({ length: 72 }, (_, i) => {
            const deg = i * 5;
            const isMajor = deg % 45 === 0;
            const isMid = deg % 15 === 0;
            return (
              <Line
                key={deg}
                x1="320"
                x2="320"
                y1="22"
                y2={isMajor ? 40 : isMid ? 34 : 29}
                stroke={isMajor ? "#EBD39D" : "#C6AA76"}
                strokeWidth={isMajor ? 1.4 : isMid ? 0.95 : 0.55}
                opacity={isMajor ? 0.95 : isMid ? 0.72 : 0.36}
                transform={`rotate(${deg} 320 320)`}
              />
            );
          })}
          {KEY_DEGREES.map((deg) => (
            <SvgText
              key={deg}
              x="320"
              y="52"
              fill={deg % 90 === 0 ? "#EBD39D" : "#C6AA76"}
              fontSize="8.5"
              fontWeight={deg % 90 === 0 ? "600" : "400"}
              letterSpacing="0.8"
              textAnchor="middle"
              opacity={deg % 90 === 0 ? 0.95 : 0.78}
              transform={`rotate(${deg} 320 320)`}
            >
              {deg}°
            </SvgText>
          ))}
          {TRIGRAMS.map(([bits, name], i) => (
            <G key={name} transform={`rotate(${i * 45} 320 320)`}>
              <Line
                x1="320"
                x2="320"
                y1="55"
                y2="96"
                stroke="#AE8E5C"
                strokeWidth=".65"
                opacity=".45"
                transform="rotate(22.5 320 320)"
              />
              <SvgText
                x="320"
                y="69"
                fill="#CDB17E"
                fontSize="8.5"
                letterSpacing="1.8"
                textAnchor="middle"
              >
                {t(name)}
              </SvgText>
              {[...bits].map((bit, j) =>
                bit === "1" ? (
                  <Rect
                    key={j}
                    x="303"
                    y={92 - j * 7.5}
                    width="34"
                    height="3.5"
                    rx=".5"
                    fill="#D3B982"
                  />
                ) : (
                  <G key={j} fill="#D3B982">
                    <Rect
                      x="303"
                      y={92 - j * 7.5}
                      width="13.5"
                      height="3.5"
                      rx=".5"
                    />
                    <Rect
                      x="323.5"
                      y={92 - j * 7.5}
                      width="13.5"
                      height="3.5"
                      rx=".5"
                    />
                  </G>
                ),
              )}
            </G>
          ))}
          {TWENTY_FOUR_MOUNTAINS.map(([label, kind], i) => {
            const deg = i * 15;
            const fill =
              kind === "cardinal"
                ? "#F2DDA8"
                : kind === "trigram"
                  ? "#D8B3A6"
                  : kind === "stem"
                    ? "#C8AE7B"
                    : "#DFC58E";
            return (
              <G key={label} transform={`rotate(${deg} 320 320)`}>
                <Line
                  x1="320"
                  x2="320"
                  y1="96"
                  y2="138"
                  stroke="#AE8E5C"
                  strokeWidth={deg % 45 === 0 ? 0.75 : 0.45}
                  opacity={deg % 45 === 0 ? 0.55 : 0.3}
                  transform="rotate(7.5 320 320)"
                />
                <SvgText
                  x="320"
                  y="121"
                  fill={fill}
                  fontSize={kind === "cardinal" ? 12 : 10.5}
                  fontWeight={kind === "cardinal" ? "600" : "400"}
                  textAnchor="middle"
                  opacity={kind === "cardinal" ? 1 : 0.88}
                >
                  {label}
                </SvgText>
              </G>
            );
          })}
          {Array.from({ length: 64 }, (_, i) => (
            <G key={i} transform={`rotate(${(i * 360) / 64} 320 320)`}>
              <Line
                x1="320"
                x2="320"
                y1="152"
                y2={i % 8 === 0 ? 168 : 160}
                stroke="#C2A36B"
                opacity={i % 8 === 0 ? 0.8 : 0.3}
              />
              {i % 8 === 0 && <Path d="M320 137l2 4-2 4-2-4z" fill="#C2A36B" />}
            </G>
          ))}
          <Path d="M320 16l5 12-5 12-5-12z" fill="#E1C996" />
          <Circle
            cx="320"
            cy="320"
            r="137"
            fill="none"
            stroke="#C2A36B"
            strokeWidth=".5"
            opacity=".3"
          />
          {[45, 135, 225, 315].map((a) => (
            <Path
              key={a}
              d="M320 185v18m-4-14h8"
              transform={`rotate(${a} 320 320)`}
              stroke="#C2A36B"
              strokeWidth=".7"
              opacity=".6"
            />
          ))}
        </Svg>
      </Animated.View>
      {/* Static layer: ambient metallic specular sheen + Tianxin Shidao (天心十道) crosshairs that stay fixed while the dial rotates */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: lift
              ? lift.interpolate({
                  inputRange: [0, 0.4, 1],
                  outputRange: [1, 0.6, 0.12],
                })
              : 1,
            transform: lift
              ? [
                  {
                    scale: lift.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 0.9],
                    }),
                  },
                ]
              : [],
          },
        ]}
      >
        <Svg
          width={size}
          height={size}
          viewBox="0 0 640 640"
          aria-hidden={true}
        >
          <Defs>
            <LinearGradient
              id={id + "sheen"}
              x1="0.12"
              y1="0.08"
              x2="0.88"
              y2="0.92"
            >
              <Stop offset="0%" stopColor="#FFF7DE" stopOpacity="0.11" />
              <Stop offset="34%" stopColor="#FFF7DE" stopOpacity="0.02" />
              <Stop offset="55%" stopColor="#000000" stopOpacity="0" />
              <Stop offset="82%" stopColor="#E6C37A" stopOpacity="0.05" />
              <Stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
            </LinearGradient>
          </Defs>
          <Circle cx="320" cy="320" r="302" fill={`url(#${id}sheen)`} />
          <G stroke="#D98A7C" strokeWidth="0.9" opacity="0.62">
            <Line x1="320" y1="16" x2="320" y2="208" />
            <Line x1="320" y1="432" x2="320" y2="624" />
            <Line x1="16" y1="320" x2="208" y2="320" />
            <Line x1="432" y1="320" x2="624" y2="320" />
          </G>
          {[0, 90, 180, 270].map((a) => (
            <Path
              key={a}
              d="M320 11l3.5 7-3.5 7-3.5-7z"
              transform={`rotate(${a} 320 320)`}
              fill="#E49B8D"
              opacity="0.82"
            />
          ))}
        </Svg>
      </Animated.View>
      {lift && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: (size - raySize) / 2,
            top: (size - raySize) / 2,
            width: raySize,
            height: raySize,
            opacity: lift.interpolate({
              inputRange: [0, 0.15, 0.65, 1],
              outputRange: [0, 0.75, 1, 0.95],
            }),
            transform: [
              {
                scale: lift.interpolate({
                  inputRange: [0, 0.75, 1],
                  outputRange: [0.35, 1.08, 1.18],
                }),
              },
              {
                rotate: (raysSpin ?? lift).interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", raysSpin ? "360deg" : "90deg"],
                }),
              },
            ],
          }}
        >
          <Svg
            width={raySize}
            height={raySize}
            viewBox="0 0 600 600"
            aria-hidden={true}
          >
            <Defs>
              <RadialGradient id={id + "halo"} cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#FFF7DB" stopOpacity="0.95" />
                <Stop offset="26%" stopColor="#F2CE7E" stopOpacity="0.62" />
                <Stop offset="58%" stopColor="#C89543" stopOpacity="0.18" />
                <Stop offset="100%" stopColor="#C89543" stopOpacity="0" />
              </RadialGradient>
              <LinearGradient id={id + "beam"} x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.78" />
                <Stop offset="45%" stopColor="#E7BF6D" stopOpacity="0.34" />
                <Stop offset="100%" stopColor="#E7BF6D" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Circle cx="300" cy="300" r="275" fill={`url(#${id}halo)`} />
            {Array.from({ length: 24 }, (_, i) => {
              const major = i % 2 === 0;
              const halfW = major ? 15 : 7;
              const tipY = major ? 14 : 68;
              return (
                <Path
                  key={i}
                  d={`M 300 300 L ${300 - halfW} ${tipY} L ${300 + halfW} ${tipY} Z`}
                  fill={`url(#${id}beam)`}
                  opacity={major ? 0.72 : 0.42}
                  transform={`rotate(${i * 15} 300 300)`}
                />
              );
            })}
            <Circle
              cx="300"
              cy="300"
              r="142"
              fill="none"
              stroke="#F7DDA0"
              strokeWidth="1.5"
              strokeOpacity="0.45"
            />
          </Svg>
        </Animated.View>
      )}
      <Animated.View
        style={{
          position: "absolute",
          left: size * 0.325,
          top: size * 0.325,
          width: size * 0.35,
          height: size * 0.35,
          transform: lift
            ? [
                {
                  scale: lift.interpolate({
                    inputRange: [0, 0.35, 0.78, 1],
                    outputRange: [1, 1.48, 2.32, 2.12],
                  }),
                },
                {
                  rotate: lift.interpolate({
                    inputRange: [0, 0.55, 1],
                    outputRange: ["0deg", "16deg", "0deg"],
                  }),
                },
              ]
            : [],
        }}
      >
        <CompassMedallion
          size={size * 0.35}
          rounds={rounds}
          bits={bits}
          lit={lit}
        />
      </Animated.View>
    </View>
  );
}
