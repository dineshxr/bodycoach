// Searchable exercise library. Adds the picked exercise to the workout
// passed in via route params and pops back.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  SectionList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useStore } from '../data/store';
import { EXERCISES, MUSCLE_LABELS, MUSCLE_TINTS, type Exercise, type MuscleGroup } from '../lib/exercises';
import { SearchIcon } from '../components/icons';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ExercisePicker'>;

const FILTERS: { id: MuscleGroup | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'legs', label: 'Legs' },
  { id: 'core', label: 'Core' },
];

export function ExercisePickerScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { workoutId } = route.params;
  const { addExerciseToWorkout } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<MuscleGroup | 'all'>('all');

  const sections = useMemo(() => {
    const norm = q.trim().toLowerCase();
    const filtered = EXERCISES.filter((e) => {
      if (filter !== 'all' && e.muscle !== filter) return false;
      if (!norm) return true;
      return e.name.toLowerCase().includes(norm);
    });
    const grouped: Record<string, Exercise[]> = {};
    for (const e of filtered) {
      const key = MUSCLE_LABELS[e.muscle];
      (grouped[key] ||= []).push(e);
    }
    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [q, filter]);

  const pick = (e: Exercise) => {
    addExerciseToWorkout(workoutId, e.id);
    navigation.goBack();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <Text style={styles.title}>Add exercise</Text>
        <View style={styles.back} />
      </View>

      <View style={styles.searchWrap}>
        <SearchIcon size={18} color={colors.ink3} strokeWidth={1.8} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="search 30 exercises…"
          placeholderTextColor={colors.ink3}
          style={styles.searchInput}
          autoCorrect={false}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={[
                styles.filterChip,
                active && { backgroundColor: colors.ink, borderColor: colors.ink },
              ]}>
              <Text
                style={[
                  styles.filterChipText,
                  active && { color: colors.bg },
                ]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 28 }}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => <ExerciseRow exercise={item} onPress={() => pick(item)} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No exercises match "{q}".</Text>
        }
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        SectionSeparatorComponent={() => <View style={{ height: 6 }} />}
      />
    </View>
  );
}

function ExerciseRow({ exercise, onPress }: { exercise: Exercise; onPress: () => void }) {
  const tint = MUSCLE_TINTS[exercise.muscle];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { transform: [{ scale: pressed ? 0.99 : 1 }] },
      ]}>
      <View style={[styles.muscleChip, { backgroundColor: tint.bg }]}>
        <Text style={[styles.muscleText, { color: tint.ink }]}>
          {MUSCLE_LABELS[exercise.muscle]}
        </Text>
      </View>
      <Text style={styles.exName}>{exercise.name}</Text>
      <Text style={styles.exCategory}>{exercise.category}</Text>
    </Pressable>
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
    fontSize: 20,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  searchWrap: {
    marginHorizontal: 18,
    backgroundColor: colors.cardSolid,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    padding: 0,
  },
  filterRow: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  filterChipText: {
    fontFamily: fonts.sansMed,
    fontSize: 13,
    color: colors.ink,
  },
  sectionHeader: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingTop: 12,
    paddingBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.cardSolid,
    borderRadius: 16,
  },
  muscleChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  muscleText: {
    fontFamily: fonts.sansSemi,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  exName: {
    flex: 1,
    fontFamily: fonts.sansMed,
    fontSize: 15,
    color: colors.ink,
  },
  exCategory: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.ink3,
    textAlign: 'center',
    paddingVertical: 40,
  },
});
