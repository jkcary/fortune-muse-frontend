import Svg, { Circle, Defs, Path, RadialGradient, Stop } from "react-native-svg";
import { colors } from "@/lib/theme";

type IconProps = { size?: number; color?: string };

/** Glowing north-star / career compass emblem for Work & Career cards. */
export function CareerStarIcon({ size = 40, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden>
      <Defs>
        <RadialGradient id="careerGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="22" cy="22" r="20" fill="url(#careerGlow)" />
      <Circle cx="22" cy="22" r="14" stroke={color} strokeOpacity="0.35" strokeWidth="1" />
      <Path
        d="M22 6L24.8 18.2L37 22L24.8 25.8L22 38L19.2 25.8L7 22L19.2 18.2L22 6Z"
        fill={color}
        fillOpacity="0.18"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <Circle cx="22" cy="22" r="2.2" fill={color} />
    </Svg>
  );
}

/** Twin crescents / warm orbit emblem for Love & Connection cards. */
export function TwinMoonsIcon({ size = 40, color = colors.love }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden>
      <Defs>
        <RadialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="22" cy="22" r="20" fill="url(#moonGlow)" />
      <Path
        d="M20.5 11.5C15.2 12.2 11.5 16.8 12.2 22.1C12.9 27.4 17.5 31.1 22.8 30.4C19.2 29.4 16.9 25.9 17.4 22C17.8 18.5 20.1 15.6 23.1 14.5C22.3 12.9 21.4 12 20.5 11.5Z"
        fill={color}
        fillOpacity="0.26"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <Circle cx="27.5" cy="21" r="6.2" stroke={colors.gold} strokeWidth="1.2" strokeOpacity="0.85" />
      <Circle cx="27.5" cy="21" r="2" fill={colors.gold} />
    </Svg>
  );
}

/** Starlight sprout emblem for Curiosity / Small Change cards. */
export function StarSproutIcon({ size = 40, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden>
      <Defs>
        <RadialGradient id="sproutGlow" cx="50%" cy="45%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <Stop offset="100%" stopColor={color} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="22" cy="20" r="19" fill="url(#sproutGlow)" />
      <Path
        d="M22 34V18M22 25C16.5 25 13 21.2 13 15.5C18.5 15.5 22 18.8 22 25ZM22 21C27.5 21 31 17.4 31 12C25.5 12 22 15.2 22 21Z"
        fill={color}
        fillOpacity="0.16"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M22 7L23 10L26 11L23 12L22 15L21 12L18 11L21 10L22 7Z"
        fill={color}
      />
    </Svg>
  );
}

/** Compact step & mode icons (18-20px). */
export function SparkIcon({ size = 16, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d="M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8L12 2.5Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChatHaloIcon({ size = 16, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d="M5 18.5V7.5C5 5.8 6.3 4.5 8 4.5H16C17.7 4.5 19 5.8 19 7.5V13.5C19 15.2 17.7 16.5 16 16.5H9.2L5 18.5Z"
        fill={color}
        fillOpacity="0.15"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Circle cx="9.5" cy="10.5" r="1" fill={color} />
      <Circle cx="12" cy="10.5" r="1" fill={color} />
      <Circle cx="14.5" cy="10.5" r="1" fill={color} />
    </Svg>
  );
}

export function QuickBoltIcon({ size = 16, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d="M13.5 2.5L5.5 13.5H12L10.5 21.5L18.5 10.5H12L13.5 2.5Z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArchDoorIcon({ size = 18, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d="M6 20V10C6 6.7 8.7 4 12 4C15.3 4 18 6.7 18 10V20M4 20H20"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <Circle cx="14.5" cy="13" r="1.1" fill={color} />
    </Svg>
  );
}

export function ConstellationIcon({ size = 18, color = colors.gold }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d="M5 17L10 11L15 14L19 6"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="5" cy="17" r="2" fill={color} />
      <Circle cx="10" cy="11" r="2" fill={color} />
      <Circle cx="15" cy="14" r="1.8" fill={color} />
      <Circle cx="19" cy="6" r="2.2" fill={color} />
    </Svg>
  );
}

export function ActionStepIcon({
  step,
  size = 18,
}: {
  step: number;
  size?: number;
}) {
  const color = step === 3 ? colors.love : colors.gold;
  if (step === 0) {
    // 1. Pick — compass target
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.4" />
        <Circle cx="12" cy="12" r="4.2" stroke={color} strokeOpacity="0.65" strokeWidth="1.3" />
        <Circle cx="12" cy="12" r="1.6" fill={color} />
      </Svg>
    );
  }
  if (step === 1) {
    // 2. Do — serene clock / movement
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.4" />
        <Path
          d="M12 7.5V12L15.2 14"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (step === 2) {
    // 3. Use these words — quote bubble
    return <ChatHaloIcon size={size} color={color} />;
  }
  // 4. Finish — star check
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Circle cx="12" cy="12" r="8.5" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="1.4" />
      <Path
        d="M8.5 12.2L11 14.7L15.8 9.6"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
