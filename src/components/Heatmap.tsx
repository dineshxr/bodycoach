// Consistency heatmap — 7 rows (days of week) x N columns (weeks). Each cell
// represents one calendar day. `valueByDay` maps "YYYY-MM-DD" → intensity
// (0..1). Cells with no data render at zero intensity.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { dayKey } from '../lib/units';

type Props = {
  valueByDay: Record<string, number>; // 0..1
  weeks?: number; // how many columns to show; default 12
  cellSize?: number;
  gap?: number;
  baseColor?: string; // peak fill; lower intensities fade toward bg
};

const DOW_LABELS = ['M', '', 'W', '', 'F', '', ''];

export function Heatmap({
  valueByDay,
  weeks = 12,
  cellSize = 14,
  gap = 4,
  baseColor = colors.mint,
}: Props) {
  // Build a grid of [day-of-week][week] keys. Most-recent week is the
  // rightmost column; today sits in the bottom-right area (offset by today's
  // day-of-week).
  const today = new Date();
  // Roll back to Monday of the current week.
  const dowMon = (today.getDay() + 6) % 7; // 0..6 (Mon..Sun)
  const startOfThisWeek = new Date(today);
  startOfThisWeek.setDate(today.getDate() - dowMon);
  // Build columns oldest → newest
  const columns: string[][] = []; // [colIndex][dayOfWeek] = "YYYY-MM-DD"
  for (let w = weeks - 1; w >= 0; w--) {
    const colStart = new Date(startOfThisWeek);
    colStart.setDate(startOfThisWeek.getDate() - w * 7);
    const col: string[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(colStart);
      day.setDate(colStart.getDate() + d);
      col.push(dayKey(day));
    }
    columns.push(col);
  }

  const todayKey = dayKey(today);

  return (
    <View style={styles.row}>
      <View style={styles.dowCol}>
        {DOW_LABELS.map((label, i) => (
          <View key={i} style={{ height: cellSize, marginBottom: gap, justifyContent: 'center' }}>
            <Text style={styles.dow}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.grid, { gap }]}>
        {columns.map((col, ci) => (
          <View key={ci} style={{ gap }}>
            {col.map((key) => {
              const v = valueByDay[key] ?? 0;
              const isFuture = key > todayKey;
              const isToday = key === todayKey;
              return (
                <View
                  key={key}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: isFuture
                        ? 'transparent'
                        : cellColor(baseColor, v),
                      borderWidth: isToday ? 1.2 : 0,
                      borderColor: isToday ? colors.ink : 'transparent',
                    },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function cellColor(base: string, v: number) {
  if (v <= 0) return colors.bgDeep;
  // Three steps of intensity over the soft → solid range.
  if (v < 0.34) return mix(colors.bgDeep, base, 0.35);
  if (v < 0.67) return mix(colors.bgDeep, base, 0.7);
  return base;
}

// Quick hex mix; tolerates "#RRGGBB" inputs only.
function mix(a: string, b: string, t: number) {
  const pa = parse(a);
  const pb = parse(b);
  const r = Math.round(pa.r + (pb.r - pa.r) * t);
  const g = Math.round(pa.g + (pb.g - pa.g) * t);
  const bl = Math.round(pa.b + (pb.b - pa.b) * t);
  return `rgb(${r},${g},${bl})`;
}

function parse(hex: string) {
  const m = hex.replace('#', '');
  return {
    r: parseInt(m.slice(0, 2), 16),
    g: parseInt(m.slice(2, 4), 16),
    b: parseInt(m.slice(4, 6), 16),
  };
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  dowCol: {
    paddingTop: 2,
  },
  dow: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.ink3,
    width: 12,
    textAlign: 'right',
  },
  grid: {
    flexDirection: 'row',
  },
  cell: {
    borderRadius: 3,
  },
});
