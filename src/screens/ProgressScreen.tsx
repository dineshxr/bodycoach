// Progress dashboard — weight trend, workout consistency heatmap, key stats.

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useStore } from '../data/store';
import { Sparkline } from '../components/Sparkline';
import { Heatmap } from '../components/Heatmap';
import { EXERCISES_BY_ID, MUSCLE_LABELS } from '../lib/exercises';
import {
  dayKey,
  daysAgo,
  formatWeight,
  lbsToKg,
  shortDayLabel,
} from '../lib/units';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

export function ProgressScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { units, weights, workouts, data, startWorkout } = useStore();

  const onStartWorkout = async () => {
    const w = await startWorkout();
    navigation.navigate('Workout', { workoutId: w.id });
  };

  const recentWeights = useMemo(() => weights.slice(-30), [weights]);
  const weightDelta = useMemo(() => {
    if (recentWeights.length < 2) return null;
    const first = recentWeights[0].value;
    const last = recentWeights[recentWeights.length - 1].value;
    return { delta: last - first, days: recentWeights.length };
  }, [recentWeights]);

  // Workout consistency over the last 12 weeks. Intensity = total sets that day,
  // normalized so a "big" day saturates the cell.
  const workoutHeatValues = useMemo(() => {
    const setsByDay: Record<string, number> = {};
    for (const w of workouts) {
      if (!w.endedAt) continue; // only count finished workouts
      const sets = w.exercises.reduce((acc, e) => acc + e.sets.filter((s) => s.done).length, 0);
      setsByDay[w.date] = (setsByDay[w.date] ?? 0) + sets;
    }
    const peak = Math.max(20, ...Object.values(setsByDay));
    const normalized: Record<string, number> = {};
    for (const [d, n] of Object.entries(setsByDay)) {
      normalized[d] = Math.min(1, n / peak);
    }
    return normalized;
  }, [workouts]);

  const finishedWorkouts = workouts.filter((w) => w.endedAt);
  const thisWeekCount = useMemo(() => {
    const cutoff = daysAgo(6);
    return finishedWorkouts.filter((w) => w.date >= cutoff).length;
  }, [finishedWorkouts]);

  // Personal records — top weight per exercise across all finished workouts.
  const prs = useMemo(() => {
    const top: Record<string, { weight: number; reps: number; date: string }> = {};
    for (const w of finishedWorkouts) {
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          if (!s.done) continue;
          const cur = top[ex.exerciseId];
          if (!cur || s.weight > cur.weight) {
            top[ex.exerciseId] = { weight: s.weight, reps: s.reps, date: w.date };
          }
        }
      }
    }
    return Object.entries(top)
      .map(([id, v]) => ({ id, ...v, name: EXERCISES_BY_ID[id]?.name ?? id }))
      .sort((a, b) => b.weight - a.weight);
  }, [finishedWorkouts]);

  // Daily calorie totals from the demo log + workouts could feed this in the
  // future. For now show today's totals as a small stat.
  const todayCal = data.today.reduce(
    (acc, e) =>
      acc + (e.status === 'logged' || e.status === 'ai' ? e.cal ?? 0 : 0),
    0
  );

  const trendValues = recentWeights.map((w) =>
    units === 'metric' ? lbsToKg(w.value) : w.value
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <Text style={styles.title}>Progress</Text>
        <View style={styles.back} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Stat row */}
        <View style={styles.statRow}>
          <Stat label="streak" value={`${data.user.streak}`} accent={colors.peach} />
          <Stat
            label="this week"
            value={`${thisWeekCount}`}
            sub={`workout${thisWeekCount === 1 ? '' : 's'}`}
            accent={colors.mint}
          />
          <Stat
            label="today"
            value={`${todayCal}`}
            sub="kcal"
            accent={colors.sky}
          />
        </View>

        {/* Weight trend */}
        <Card title="Weight trend" sub={recentWeights.length ? `last ${recentWeights.length} entries` : ''}>
          {recentWeights.length === 0 ? (
            <EmptyState
              text="No weight entries yet."
              cta="Log weight"
              onPress={() => navigation.navigate('WeightEntry')}
            />
          ) : (
            <View>
              <View style={styles.weightHead}>
                <Text style={styles.weightCurrent}>
                  {formatWeight(recentWeights[recentWeights.length - 1].value, units)}
                </Text>
                {weightDelta && (
                  <View
                    style={[
                      styles.deltaPill,
                      {
                        backgroundColor:
                          weightDelta.delta === 0
                            ? colors.bgDeep
                            : weightDelta.delta < 0
                            ? colors.mintSoft
                            : colors.peachSoft,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.deltaText,
                        {
                          color:
                            weightDelta.delta < 0 ? '#1F5A47' : colors.ink,
                        },
                      ]}>
                      {weightDelta.delta > 0 ? '+' : ''}
                      {(units === 'metric'
                        ? lbsToKg(weightDelta.delta)
                        : weightDelta.delta
                      ).toFixed(1)}{' '}
                      {units === 'metric' ? 'kg' : 'lbs'} · {weightDelta.days}d
                    </Text>
                  </View>
                )}
              </View>
              <Sparkline values={trendValues} width={320} height={90} />
              <View style={styles.weightFootRow}>
                <Text style={styles.weightFoot}>
                  {shortDayLabel(recentWeights[0].date)}
                </Text>
                <Text style={styles.weightFoot}>
                  {shortDayLabel(recentWeights[recentWeights.length - 1].date)}
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* Consistency */}
        <Card title="Workout consistency" sub="last 12 weeks">
          <Heatmap valueByDay={workoutHeatValues} weeks={12} />
          <View style={styles.heatLegendRow}>
            <Text style={styles.heatLegendLabel}>less</Text>
            <View style={[styles.heatChip, { backgroundColor: colors.bgDeep }]} />
            <View style={[styles.heatChip, { backgroundColor: '#D2E7DD' }]} />
            <View style={[styles.heatChip, { backgroundColor: '#A6D6C2' }]} />
            <View style={[styles.heatChip, { backgroundColor: colors.mint }]} />
            <Text style={styles.heatLegendLabel}>more</Text>
          </View>
        </Card>

        {/* PRs */}
        <Card title="Personal records" sub={prs.length ? `top sets across ${finishedWorkouts.length} workouts` : ''}>
          {prs.length === 0 ? (
            <EmptyState
              text="Finish a workout to start tracking PRs."
              cta="Start workout"
              onPress={onStartWorkout}
            />
          ) : (
            <View style={{ gap: 8 }}>
              {prs.slice(0, 6).map((pr) => {
                const def = EXERCISES_BY_ID[pr.id];
                return (
                  <View key={pr.id} style={styles.prRow}>
                    <Text style={styles.prName}>{pr.name}</Text>
                    <View style={styles.prRight}>
                      <Text style={styles.prWeight}>
                        {formatWeight(pr.weight, units, { decimals: 0 })}
                      </Text>
                      <Text style={styles.prReps}>× {pr.reps}</Text>
                      <Text style={styles.prMuscle}>
                        {def ? MUSCLE_LABELS[def.muscle] : ''}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

function Card({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>{title}</Text>
        {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statDot, { backgroundColor: accent }]} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

function EmptyState({
  text,
  cta,
  onPress,
}: {
  text: string;
  cta: string;
  onPress: () => void;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: 6 }}>
      <Text style={styles.emptyText}>{text}</Text>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.emptyCta,
          { opacity: pressed ? 0.8 : 1 },
        ]}>
        <Text style={styles.emptyCtaText}>{cta}</Text>
      </Pressable>
    </View>
  );
}

function ChevronLeft() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 6l-6 6 6 6"
        stroke={colors.ink}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 16,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'flex-start',
    gap: 2,
  },
  statDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    marginBottom: 6,
  },
  statValue: {
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  statLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink2,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  statSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.ink3,
  },
  card: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  cardHead: {
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 14,
    color: colors.ink,
  },
  cardSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    marginTop: 2,
  },
  weightHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weightCurrent: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  deltaPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  deltaText: {
    fontFamily: fonts.sansSemi,
    fontSize: 11.5,
  },
  weightFootRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  weightFoot: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    color: colors.ink3,
  },
  heatLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  heatLegendLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.ink3,
    marginHorizontal: 4,
  },
  heatChip: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  prRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  prName: {
    flex: 1,
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink,
  },
  prRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  prWeight: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.ink,
  },
  prReps: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.ink2,
  },
  prMuscle: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    color: colors.ink3,
    width: 60,
    textAlign: 'right',
  },
  emptyText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
    textAlign: 'center',
  },
  emptyCta: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colors.ink,
  },
  emptyCtaText: {
    fontFamily: fonts.sansSemi,
    fontSize: 13,
    color: colors.bg,
  },
});
