// Body Factor brandmark — small leaf glyph + serif wordmark.
// "Body" in regular serif, "Factor" in italic for a quiet editorial accent.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

type Props = { size?: number; color?: string };

export function BrandMark({ size = 22, color = colors.ink }: Props) {
  return (
    <View style={styles.row}>
      <Svg width={size * 0.95} height={size * 0.95} viewBox="0 0 20 20" fill="none">
        <Path d="M10 18 V 9" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
        <Path
          d="M10 11 C 6 11, 4 9, 4 6 C 7 6, 10 8, 10 11 Z"
          fill={colors.mint}
          stroke={color}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
        <Path
          d="M10 9 C 14 9, 16 7, 16 4 C 13 4, 10 6, 10 9 Z"
          fill={colors.lilac}
          stroke={color}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </Svg>
      <View style={styles.wordRow}>
        <Text style={[styles.body, { fontSize: size, color }]}>Body</Text>
        <Text style={[styles.factor, { fontSize: size, color }]}>Factor</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  body: {
    fontFamily: fonts.serif,
    letterSpacing: -0.4,
    includeFontPadding: false,
  },
  factor: {
    fontFamily: fonts.serifItalic,
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
});
