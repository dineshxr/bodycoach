// Home — today's log, top brand bar, macro footer.

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import { MacroFooter } from '../components/MacroFooter';
import { BrandMark } from '../components/BrandMark';
import { SourceCircles } from '../components/SourceCircles';
import {
  ChartIcon,
  DumbbellIcon,
  FlameIcon,
  PlusIcon,
  SettingsIcon,
  SparkleFilledIcon,
} from '../components/icons';
import { useStore } from '../data/store';
import { EXERCISES_BY_ID } from '../lib/exercises';
import { dayKey, formatWeight, formatSetWeight } from '../lib/units';
import { useFadeIn, useShimmerOpacity } from '../components/animations';
import type { LogEntry } from '../data/mockData';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { data, workouts, weights, units } = useStore();
  const insets = useSafeAreaInsets();
  const { user, today } = data;
  const todayStr = dayKey();
  const todayWorkouts = workouts.filter((w) => w.date === todayStr);
  const todayWeight = weights.find((w) => w.date === todayStr);
  const totals = today.reduce(
    (acc, e) => {
      if (e.status === 'logged' || e.status === 'ai') {
        acc.cal += e.cal || 0;
        acc.p += e.p || 0;
        acc.c += e.c || 0;
        acc.f += e.f || 0;
      }
      return acc;
    },
    { cal: 0, p: 0, c: 0, f: 0 }
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.navigate('Coach')} style={styles.brand}>
          <BrandMark size={16} />
        </Pressable>
        <Pill bg={colors.cardSolid} paddingV={9} paddingH={22}>
          <Text style={styles.todayText}>today</Text>
        </Pill>
        <Pill bg={colors.cardSolid} paddingV={9} paddingH={12} style={styles.streakPill}>
          <Pressable onPress={() => navigation.navigate('Coach')} style={styles.streakInner}>
            <FlameIcon size={15} color={colors.peach} filled />
            <Text style={styles.streakNum}>{user.streak}</Text>
          </Pressable>
          <View style={styles.streakDivider} />
          <Pressable onPress={() => navigation.navigate('Progress')}>
            <ChartIcon size={16} color={colors.ink} strokeWidth={1.7} />
          </Pressable>
          <View style={styles.streakDivider} />
          <Pressable onPress={() => navigation.navigate('Settings')}>
            <SettingsIcon size={16} color={colors.ink} strokeWidth={1.7} />
          </Pressable>
        </Pill>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}>
        {todayWeight && (
          <Pressable
            onPress={() => navigation.navigate('WeightEntry')}
            style={styles.bodyRow}>
            <View style={styles.bodyRowDot} />
            <Text style={styles.bodyRowText}>
              {formatWeight(todayWeight.value, units)} <Text style={styles.bodyRowSub}>weight</Text>
            </Text>
          </Pressable>
        )}

        {todayWorkouts.map((w) => {
          const totalSets = w.exercises.reduce(
            (acc, e) => acc + e.sets.filter((s) => s.done).length,
            0
          );
          const exNames = w.exercises
            .map((e) => EXERCISES_BY_ID[e.exerciseId]?.name)
            .filter(Boolean)
            .slice(0, 3)
            .join(', ');
          const topSet = w.exercises
            .flatMap((e) => e.sets.filter((s) => s.done))
            .reduce(
              (acc, s) => (s.weight > (acc?.weight ?? 0) ? s : acc),
              undefined as undefined | (typeof w.exercises[0]['sets'][0])
            );

          return (
            <Pressable
              key={w.id}
              onPress={() =>
                navigation.navigate(w.endedAt ? 'Progress' : 'Workout', { workoutId: w.id } as any)
              }
              style={styles.workoutRow}>
              <View style={styles.workoutLeft}>
                <DumbbellIcon size={18} color={colors.ink} strokeWidth={1.7} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.workoutTitle}>
                    {w.name}
                    {!w.endedAt ? <Text style={styles.workoutLive}>  · live</Text> : null}
                  </Text>
                  <Text style={styles.workoutSub} numberOfLines={1}>
                    {exNames || 'no exercises yet'}
                  </Text>
                </View>
              </View>
              <View style={styles.workoutRight}>
                <Text style={styles.workoutSets}>{totalSets}</Text>
                <Text style={styles.workoutSetsLabel}>sets</Text>
                {topSet && topSet.weight > 0 ? (
                  <Text style={styles.workoutTop}>
                    top {formatSetWeight(topSet.weight, units)}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}

        {today.map((entry, i) => (
          <LogEntryRow
            key={entry.id}
            entry={entry}
            delay={i * 50}
            onPress={() => navigation.navigate('FoodDetail', { entry })}
          />
        ))}

        {today.length === 0 && todayWorkouts.length === 0 && !todayWeight && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>a clean slate</Text>
            <Text style={styles.emptyBody}>
              tap the + below to log a meal, a workout, or today's weight.
            </Text>
          </View>
        )}

        <Pressable onPress={() => navigation.navigate('AddSheet')} style={styles.addHint}>
          <PlusIcon size={15} color={colors.ink3} strokeWidth={1.8} />
          <Text style={styles.addHintText}>add a meal — describe it, snap it, scan it</Text>
        </Pressable>
      </ScrollView>

      <View style={{ paddingBottom: insets.bottom + 16, paddingTop: 4 }}>
        <MacroFooter
          cal={totals.cal}
          carbs={totals.c}
          protein={totals.p}
          fat={totals.f}
          goalCal={user.goalCal}
          onPress={() => navigation.navigate('Coach')}
        />
      </View>
    </View>
  );
}

function LogEntryRow({
  entry,
  onPress,
  delay,
}: {
  entry: LogEntry;
  onPress: () => void;
  delay: number;
}) {
  const fade = useFadeIn(delay);

  let right: React.ReactNode = null;
  if (entry.status === 'logged') {
    right = (
      <View style={styles.rightInline}>
        <Text style={styles.loggedNum}>{entry.cal}</Text>
        <Text style={styles.calLabel}>cal</Text>
      </View>
    );
  } else if (entry.status === 'thinking') {
    right = <ShimmerText>thinking</ShimmerText>;
  } else if (entry.status === 'sources') {
    right = (
      <View style={styles.rightInline}>
        <SourceCircles count={3} />
        <Text style={styles.sourcesLabel}>{entry.sources} sources</Text>
      </View>
    );
  } else if (entry.status === 'ai') {
    right = (
      <View style={styles.rightInline}>
        <SparkleFilledIcon size={13} color={colors.lilac} />
        <Text style={styles.aiNum}>{entry.cal}</Text>
        <Text style={styles.aiCalLabel}>cal</Text>
      </View>
    );
  } else if (entry.status === 'error') {
    right = (
      <View style={styles.rightInline}>
        <Text style={styles.errorBadge}>retry</Text>
      </View>
    );
  }

  return (
    <Pressable onPress={onPress}>
      <Animated.View style={[styles.row, fade]}>
        <Text style={styles.entryText}>{entry.name}</Text>
        <View style={{ paddingTop: 1 }}>{right}</View>
      </Animated.View>
    </Pressable>
  );
}

function ShimmerText({ children }: { children: React.ReactNode }) {
  const opacity = useShimmerOpacity();
  return (
    <Animated.Text style={[styles.shimmer, { opacity }]}>
      {children}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todayText: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    color: colors.ink,
  },
  streakPill: {
    gap: 10,
  },
  streakInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  streakNum: {
    fontFamily: fonts.monoSemi,
    fontSize: 13,
    color: colors.ink,
  },
  streakDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  list: {
    flex: 1,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  bodyRowDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.mint,
  },
  bodyRowText: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.ink,
    letterSpacing: -0.2,
  },
  bodyRowSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink3,
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.cardSolid,
    borderRadius: 16,
    marginVertical: 6,
    gap: 12,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  workoutLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  workoutTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 14.5,
    color: colors.ink,
  },
  workoutLive: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.mint,
  },
  workoutSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    marginTop: 1,
  },
  workoutRight: {
    alignItems: 'flex-end',
    gap: 1,
  },
  workoutSets: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  workoutSetsLabel: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  workoutTop: {
    fontFamily: fonts.mono,
    fontSize: 10.5,
    color: colors.ink2,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 6,
  },
  emptyTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 26,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  emptyBody: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    color: colors.ink2,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 19,
  },
  errorBadge: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: '#7E2C2C',
    backgroundColor: colors.roseSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  entryText: {
    fontFamily: fonts.sans,
    fontSize: 15.5,
    lineHeight: 22,
    color: colors.ink,
    flex: 1,
    paddingRight: 12,
  },
  rightInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  loggedNum: {
    fontFamily: fonts.monoMed,
    fontSize: 14,
    color: colors.ink2,
  },
  calLabel: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ink3,
    marginLeft: 2,
  },
  shimmer: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.lilac,
  },
  sourcesLabel: {
    fontSize: 14,
    color: colors.ink3,
    fontFamily: fonts.sans,
  },
  aiNum: {
    fontFamily: fonts.monoSemi,
    fontSize: 14,
    color: colors.lilac,
    marginLeft: 4,
  },
  aiCalLabel: {
    fontSize: 11,
    color: colors.lilac,
    opacity: 0.7,
    marginLeft: 2,
    fontFamily: fonts.mono,
  },
  addHint: {
    marginTop: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.10)',
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addHintText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.ink3,
  },
});
