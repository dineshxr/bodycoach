// Food detail / edit — opened from a logged entry or after picking from search.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import { Ring } from '../components/Ring';
import {
  ChevronLeftIcon,
  MinusIcon,
  PlusIcon,
  SparkleFilledIcon,
  TrashIcon,
} from '../components/icons';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'FoodDetail'>;

export function FoodDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const entry = route.params.entry;
  const [portion, setPortion] = useState(1);

  const cal = Math.round((entry.cal || 0) * portion);
  const p = Math.round((entry.p || 0) * portion);
  const c = Math.round((entry.c || 0) * portion);
  const f = Math.round((entry.f || 0) * portion);
  const isAi = (entry as { status: string }).status === 'ai';

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <ChevronLeftIcon size={20} color={colors.ink} strokeWidth={1.8} />
        </Pressable>
        <Pill bg={colors.cardSolid} paddingV={8} paddingH={14}>
          <Text style={styles.timeText}>{entry.time || '7:31p'}</Text>
        </Pill>
        <Pressable style={styles.iconBtn}>
          <TrashIcon size={17} color={colors.ink2} strokeWidth={1.7} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 }}>
        <Text style={styles.title}>{entry.name}</Text>
        {isAi && (
          <View style={styles.aiTag}>
            <SparkleFilledIcon size={11} color={colors.lilac} />
            <Text style={styles.aiTagText}>ai estimated · 88% confidence</Text>
          </View>
        )}

        <View style={styles.calRow}>
          <View>
            <Text style={styles.label}>calories</Text>
            <Text style={styles.bigCal}>{cal}</Text>
          </View>
          <Ring size={88} value={cal / 700} color={colors.peach} stroke={6}>
            <Text style={styles.ringPct}>30%</Text>
          </Ring>
        </View>

        <View style={styles.macroGrid}>
          <MacroCard label="protein" value={p} unit="g" color={colors.mint} />
          <MacroCard label="carbs" value={c} unit="g" color={colors.sky} />
          <MacroCard label="fat" value={f} unit="g" color={colors.rose} />
        </View>

        <Text style={[styles.label, { marginTop: 22 }]}>portion</Text>
        <View style={styles.portionBar}>
          <Pressable
            onPress={() => setPortion(Math.max(0.25, portion - 0.25))}
            style={styles.stepBtn}>
            <MinusIcon size={16} color={colors.ink} strokeWidth={1.8} />
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.portionText}>
              {portion === 1 ? '1' : portion}×{' '}
              <Text style={styles.portionItalic}>servings</Text>
            </Text>
          </View>
          <Pressable onPress={() => setPortion(portion + 0.25)} style={styles.stepBtn}>
            <PlusIcon size={16} color={colors.ink} strokeWidth={1.8} />
          </Pressable>
        </View>

        <View style={styles.coachNote}>
          <LinearGradient
            colors={[colors.lilacSoft, colors.skySoft]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[StyleSheet.absoluteFill, { borderRadius: 18 }]}
          />
          <View style={styles.coachNoteHead}>
            <SparkleFilledIcon size={13} color={colors.lilac} />
            <Text style={styles.coachNoteTitle}>coach's note</Text>
          </View>
          <Text style={styles.coachNoteBody}>
            decent post-run carb refuel — the eggs help the protein gap from earlier. you're at 87% of your protein goal already 🌱
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 18 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>cancel</Text>
        </Pressable>
        <Pressable onPress={() => navigation.popToTop()} style={styles.saveBtn}>
          <Text style={styles.saveText}>save</Text>
        </Pressable>
      </View>
    </View>
  );
}

function MacroCard({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
}) {
  return (
    <View style={styles.macroCard}>
      <Text style={styles.macroLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
        <Text style={[styles.macroValue, { color }]}>{value}</Text>
        <Text style={styles.macroUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.cardSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    color: colors.ink,
    letterSpacing: -0.32,
    marginBottom: 6,
    marginTop: 12,
    lineHeight: 36,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 18,
  },
  aiTagText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.lilac,
  },
  calRow: {
    marginTop: 22,
    paddingVertical: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  bigCal: {
    fontFamily: fonts.serif,
    fontSize: 64,
    color: colors.ink,
    letterSpacing: -1,
    lineHeight: 64,
  },
  ringPct: {
    fontFamily: fonts.sansMed,
    fontSize: 10,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  macroCard: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 12,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  macroLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  macroValue: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 30,
  },
  macroUnit: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
  },
  portionBar: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portionText: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.ink,
    lineHeight: 30,
  },
  portionItalic: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: colors.ink2,
  },
  coachNote: {
    marginTop: 18,
    padding: 16,
    borderRadius: 18,
    overflow: 'hidden',
  },
  coachNoteHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  coachNoteTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    color: colors.ink,
  },
  coachNoteBody: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.ink,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink2,
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: colors.ink,
    alignItems: 'center',
  },
  saveText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.bg,
  },
});
