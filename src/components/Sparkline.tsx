// Small line chart for trends. SVG-based, fixed-size. Pass an array of
// numbers; first → leftmost, last → rightmost. Renders a smooth-ish polyline
// plus a subtle fill underneath. Empty data returns null so callers can
// render their own empty state.

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '../theme/colors';

type Props = {
  values: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
  dotLast?: boolean;
  pad?: number;
};

export function Sparkline({
  values,
  width = 280,
  height = 90,
  stroke = colors.ink,
  fill = colors.mint,
  dotLast = true,
  pad = 6,
}: Props) {
  if (!values || values.length === 0) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const points = values.map((v, i) => {
    const x = pad + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW);
    const y = pad + innerH - ((v - min) / range) * innerH;
    return { x, y };
  });

  // Catmull-Rom-ish smoothing — quadratic bezier through midpoints.
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    d += ` Q ${p0.x} ${p0.y}, ${mx} ${my}`;
  }
  d += ` T ${points[points.length - 1].x} ${points[points.length - 1].y}`;

  const fillPath = `${d} L ${points[points.length - 1].x} ${height - pad} L ${points[0].x} ${height - pad} Z`;

  return (
    <View style={[styles.wrap, { width, height }]}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={fill} stopOpacity={0.55} />
            <Stop offset="100%" stopColor={fill} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={fillPath} fill="url(#sparkFill)" />
        <Path d={d} stroke={stroke} strokeWidth={1.8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {dotLast && (
          <Circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r={3.4}
            fill={stroke}
          />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'transparent',
  },
});
