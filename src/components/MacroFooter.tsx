// Macro footer pill — sits at bottom of Home, shows cal progress + C/P/F.

import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, macroColors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { FlameIcon } from './icons';

type Props = {
  cal: number;
  carbs: number;
  protein: number;
  fat: number;
  goalCal?: number;
  onPress?: () => void;
};

export function MacroFooter({ cal, carbs, protein, fat, goalCal = 2100, onPress }: Props) {
  const pct = Math.max(0, Math.min(1, cal / goalCal));
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bar,
        { transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}>
      <View style={[styles.fill, { width: `${pct * 100}%` }]}>
        <LinearGradient
          colors={[colors.peachSoft, '#F8E5D6']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.calGroup}>
        <FlameIcon size={15} color={colors.peach} filled strokeWidth={1.6} />
        <Text style={styles.calNum}>{cal}</Text>
        <Text style={styles.calGoal}>/ {goalCal}</Text>
      </View>
      <Dot />
      <MacroPart label="C" value={carbs} color={macroColors.carbs} />
      <Dot />
      <MacroPart label="P" value={protein} color={macroColors.protein} />
      <Dot />
      <MacroPart label="F" value={fat} color={macroColors.fat} />
    </Pressable>
  );
}

function MacroPart({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.macroPart}>
      <Text style={[styles.macroLabel, { color }]}>{label}</Text>
      <Text style={styles.macroVal}>{value}</Text>
    </View>
  );
}

function Dot() {
  return <View style={styles.dot} />;
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 16,
    backgroundColor: colors.cardSolid,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    opacity: 0.55,
  },
  calGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  calNum: {
    fontFamily: fonts.monoSemi,
    fontSize: 14,
    color: colors.ink,
  },
  calGoal: {
    fontSize: 11,
    color: colors.ink3,
    marginLeft: 1,
  },
  macroPart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  macroLabel: {
    fontSize: 11,
    fontFamily: fonts.sansBold,
  },
  macroVal: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 99,
    backgroundColor: colors.ink4,
  },
});
