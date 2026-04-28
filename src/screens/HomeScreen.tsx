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
import { SproutMark } from '../components/SproutMark';
import { SourceCircles } from '../components/SourceCircles';
import {
  FlameIcon,
  PlusIcon,
  SettingsIcon,
  SparkleFilledIcon,
} from '../components/icons';
import { useStore } from '../data/store';
import { useFadeIn, useShimmerOpacity } from '../components/animations';
import type { LogEntry } from '../data/mockData';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { data } = useStore();
  const insets = useSafeAreaInsets();
  const { user, today } = data;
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
          <SproutMark size={22} />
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
          <Pressable onPress={() => navigation.navigate('Coach')}>
            <SettingsIcon size={16} color={colors.ink} strokeWidth={1.7} />
          </Pressable>
        </Pill>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}>
        {today.map((entry, i) => (
          <LogEntryRow
            key={entry.id}
            entry={entry}
            delay={i * 50}
            onPress={() => navigation.navigate('FoodDetail', { entry })}
          />
        ))}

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
