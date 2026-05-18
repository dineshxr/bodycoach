// Coach mascot — a rounded diamond holding the leaf glyph.
// Used on onboarding screens as the friendly "coach" character.

import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';
import { useBreath } from './animations';

type Props = {
  size?: number;
  animated?: boolean;
};

export function CoachAvatar({ size = 96, animated = true }: Props) {
  const breath = useBreath(3400);
  const Wrapper: any = animated ? Animated.View : View;

  return (
    <Wrapper style={animated ? breath : undefined}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="mint" cx="35%" cy="32%" r="70%">
            <Stop offset="0%" stopColor="#B7E2D2" />
            <Stop offset="60%" stopColor={colors.mint} />
            <Stop offset="100%" stopColor="#6CB8A0" />
          </RadialGradient>
        </Defs>
        {/* Rounded diamond — a rotated rounded square */}
        <Rect
          x="12"
          y="12"
          width="76"
          height="76"
          rx="18"
          ry="18"
          fill="url(#mint)"
          transform="rotate(45 50 50)"
        />
        {/* Leaf glyph centered */}
        <Path
          d="M50 64 V 49"
          stroke={colors.ink}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <Path
          d="M50 53 C 38 53, 32 47, 32 38 C 41 38, 50 44, 50 53 Z"
          fill="#FCF9F2"
          stroke={colors.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Path
          d="M50 47 C 62 47, 68 41, 68 32 C 59 32, 50 38, 50 47 Z"
          fill="#FCF9F2"
          stroke={colors.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </Svg>
    </Wrapper>
  );
}

// Smaller, non-animated variant used inline in headers.
export function CoachAvatarMark({ size = 36 }: { size?: number }) {
  return (
    <View style={[styles.mark, { width: size, height: size }]}>
      <CoachAvatar size={size} animated={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
