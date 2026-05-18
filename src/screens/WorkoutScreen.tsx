// Active workout — list of exercises with editable sets.
// Lyftr-style flow: tap "+ Add exercise" → ExercisePicker → returns and exercise
// is appended. Each set row has weight + reps inputs and a checkmark to mark
// done. "Finish" stamps endedAt on the workout and pops to Home.

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useStore, type WorkoutSet } from '../data/store';
import { EXERCISES_BY_ID, MUSCLE_LABELS, MUSCLE_TINTS } from '../lib/exercises';
import { kgToLbs, lbsToKg, unitSuffix } from '../lib/units';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Workout'>;

export function WorkoutScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { workoutId } = route.params;
  const {
    workouts,
    units,
    updateSet,
    addSet,
    removeSet,
    removeExercise,
    finishWorkout,
    discardWorkout,
  } = useStore();

  const workout = useMemo(() => workouts.find((w) => w.id === workoutId), [workouts, workoutId]);
  const [elapsed, setElapsed] = useState(0);

  // Update the elapsed time every second so the header timer feels alive.
  useEffect(() => {
    if (!workout || workout.endedAt) return;
    const update = () => setElapsed(Math.floor((Date.now() - workout.startedAt) / 1000));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [workout?.startedAt, workout?.endedAt]);

  if (!workout) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.placeholder}>Workout not found.</Text>
      </View>
    );
  }

  const totalSets = workout.exercises.reduce((acc, e) => acc + e.sets.length, 0);
  const doneSets = workout.exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.done).length,
    0
  );

  const finish = async () => {
    if (workout.exercises.length === 0) {
      Alert.alert('Empty workout', 'Add at least one exercise before finishing.');
      return;
    }
    Alert.alert('Finish workout?', `${doneSets}/${totalSets} sets completed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Finish',
        onPress: async () => {
          await finishWorkout(workout.id);
          navigation.dispatch(
            CommonActions.reset({ index: 0, routes: [{ name: 'Home' }] })
          );
        },
      },
    ]);
  };

  const discard = () => {
    Alert.alert('Discard workout?', "You'll lose any sets you've logged in this session.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: async () => {
          await discardWorkout(workout.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={discard} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{workout.name}</Text>
          <Text style={styles.timer}>{formatElapsed(elapsed)} · {doneSets}/{totalSets} sets</Text>
        </View>
        <Pressable onPress={finish} style={styles.finishBtn}>
          <Text style={styles.finishText}>finish</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}>
        {workout.exercises.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Let's get moving.</Text>
            <Text style={styles.emptyBody}>
              Tap "Add exercise" to pick from the library.
            </Text>
          </View>
        )}

        {workout.exercises.map((ex) => {
          const def = EXERCISES_BY_ID[ex.exerciseId];
          if (!def) return null;
          const tint = MUSCLE_TINTS[def.muscle];
          return (
            <View key={ex.id} style={styles.exCard}>
              <View style={styles.exHeader}>
                <View style={[styles.muscleChip, { backgroundColor: tint.bg }]}>
                  <Text style={[styles.muscleText, { color: tint.ink }]}>
                    {MUSCLE_LABELS[def.muscle]}
                  </Text>
                </View>
                <Text style={styles.exName}>{def.name}</Text>
                <Pressable
                  onPress={() =>
                    Alert.alert(`Remove ${def.name}?`, undefined, [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: () => removeExercise(workout.id, ex.id),
                      },
                    ])
                  }
                  hitSlop={8}
                  style={styles.exRemove}>
                  <Text style={styles.exRemoveText}>×</Text>
                </Pressable>
              </View>

              <View style={styles.setHead}>
                <Text style={[styles.setLabel, { width: 26 }]}>#</Text>
                <Text style={[styles.setLabel, { flex: 1 }]}>{unitSuffix(units)}</Text>
                <Text style={[styles.setLabel, { flex: 1 }]}>reps</Text>
                <View style={{ width: 36 }} />
              </View>

              {ex.sets.map((set, i) => (
                <SetRow
                  key={i}
                  index={i}
                  set={set}
                  units={units}
                  onChange={(next) => updateSet(workout.id, ex.id, i, next)}
                  onRemove={() => removeSet(workout.id, ex.id, i)}
                />
              ))}

              <Pressable
                onPress={() => addSet(workout.id, ex.id)}
                style={({ pressed }) => [
                  styles.addSet,
                  { opacity: pressed ? 0.7 : 1 },
                ]}>
                <Text style={styles.addSetText}>+ add set</Text>
              </Pressable>
            </View>
          );
        })}

        <Pressable
          onPress={() => navigation.navigate('ExercisePicker', { workoutId: workout.id })}
          style={({ pressed }) => [
            styles.addExercise,
            { opacity: pressed ? 0.9 : 1 },
          ]}>
          <Text style={styles.addExerciseText}>+ add exercise</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function SetRow({
  index,
  set,
  units,
  onChange,
  onRemove,
}: {
  index: number;
  set: WorkoutSet;
  units: 'imperial' | 'metric';
  onChange: (s: Partial<WorkoutSet>) => void;
  onRemove: () => void;
}) {
  const displayWeight =
    set.weight === 0
      ? ''
      : (units === 'metric' ? lbsToKg(set.weight) : set.weight).toString();

  const onWeightChange = (txt: string) => {
    const n = parseFloat(txt);
    if (isNaN(n)) {
      onChange({ weight: 0 });
      return;
    }
    onChange({ weight: units === 'metric' ? kgToLbs(n) : n });
  };

  return (
    <View style={[styles.setRow, set.done && styles.setRowDone]}>
      <Text style={[styles.setIndex, set.done && styles.setIndexDone]}>{index + 1}</Text>
      <TextInput
        value={displayWeight}
        onChangeText={onWeightChange}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={colors.ink3}
        style={[styles.setInput, set.done && styles.setInputDone]}
      />
      <TextInput
        value={set.reps === 0 ? '' : String(set.reps)}
        onChangeText={(t) => onChange({ reps: parseInt(t, 10) || 0 })}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={colors.ink3}
        style={[styles.setInput, set.done && styles.setInputDone]}
      />
      <Pressable
        onPress={() => onChange({ done: !set.done })}
        onLongPress={onRemove}
        style={[styles.checkBtn, set.done && styles.checkBtnDone]}>
        {set.done ? <Check /> : null}
      </Pressable>
    </View>
  );
}

function Check() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12 L 10 17 L 19 7"
        stroke={colors.bg}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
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

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  timer: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ink2,
    marginTop: 2,
  },
  finishBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.mint,
  },
  finishText: {
    fontFamily: fonts.sansSemi,
    fontSize: 13,
    color: colors.ink,
  },
  list: {
    paddingHorizontal: 18,
    paddingTop: 12,
    gap: 14,
  },
  emptyState: {
    paddingVertical: 50,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
  },
  emptyBody: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.ink2,
    textAlign: 'center',
  },
  exCard: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    padding: 14,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  muscleChip: {
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 5,
  },
  muscleText: {
    fontFamily: fonts.sansSemi,
    fontSize: 9,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  exName: {
    flex: 1,
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    color: colors.ink,
  },
  exRemove: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exRemoveText: {
    fontFamily: fonts.sans,
    fontSize: 22,
    color: colors.ink3,
    lineHeight: 22,
  },
  setHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
    marginBottom: 6,
  },
  setLabel: {
    fontFamily: fonts.sansSemi,
    fontSize: 10,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderRadius: 10,
  },
  setRowDone: {
    backgroundColor: colors.mintSoft,
  },
  setIndex: {
    width: 26,
    fontFamily: fonts.monoMed,
    fontSize: 13,
    color: colors.ink2,
  },
  setIndexDone: {
    color: colors.ink,
  },
  setInput: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.bg,
    textAlign: 'center',
  },
  setInputDone: {
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1.4,
    borderColor: colors.ink4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: {
    backgroundColor: colors.mint,
    borderColor: colors.mint,
  },
  addSet: {
    paddingVertical: 10,
    marginTop: 4,
    alignItems: 'center',
  },
  addSetText: {
    fontFamily: fonts.sansMed,
    fontSize: 13,
    color: colors.ink2,
  },
  addExercise: {
    marginTop: 4,
    paddingVertical: 16,
    borderRadius: 18,
    backgroundColor: colors.ink,
    alignItems: 'center',
  },
  addExerciseText: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    color: colors.bg,
  },
  placeholder: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.ink2,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
