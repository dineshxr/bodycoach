// Onboarding step 3 — "What's your top goal?" with selectable rows and
// a small mascot in the header. On selection the speech bubble updates and
// the Continue button enables.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { ProgressBar } from '../components/ProgressBar';
import { SpeechBubble } from '../components/SpeechBubble';
import { CoachAvatar } from '../components/CoachAvatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFadeIn } from '../components/animations';
import { useStore, type OnboardingGoal } from '../data/store';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'GoalQuestion'>;

type Option = {
  id: OnboardingGoal;
  label: string;
  glyph: 'scale' | 'dumbbell' | 'sparkle' | 'bolt' | 'heart' | 'unicorn';
  tint: string;
};

const OPTIONS: Option[] = [
  { id: 'lose', label: 'Lose weight', glyph: 'scale', tint: colors.peachSoft },
  { id: 'build', label: 'Build muscle', glyph: 'dumbbell', tint: colors.mintSoft },
  { id: 'mindful', label: 'Eat more mindfully', glyph: 'sparkle', tint: colors.lilacSoft },
  { id: 'energy', label: 'Better energy', glyph: 'bolt', tint: colors.skySoft },
  { id: 'condition', label: 'Manage a condition', glyph: 'heart', tint: colors.roseSoft },
  { id: 'other', label: 'Something else', glyph: 'unicorn', tint: colors.bgDeep },
];

export function GoalQuestionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useStore();
  const [selected, setSelected] = useState<OnboardingGoal | null>(null);

  const headerAnim = useFadeIn(60, 6);
  const listAnim = useFadeIn(160, 8);
  const ctaAnim = useFadeIn(280, 6);

  const bubbleText = useMemo(
    () => (selected ? 'Smart move. Future you approves.' : "What's your top goal?"),
    [selected]
  );

  const onContinue = async () => {
    if (!selected) return;
    // Persist the goal now; the notifications step always proceeds to Home,
    // so onboarding is effectively complete from the user's perspective.
    await completeOnboarding(selected);
    navigation.navigate('NotificationsPermission');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <ProgressBar value={0.55} style={styles.progress} />
      </View>

      <Animated.View style={[styles.header, headerAnim]}>
        <CoachAvatar size={56} animated={false} />
        <View style={styles.bubbleWrap}>
          <SpeechBubble tail="down-left">{bubbleText}</SpeechBubble>
        </View>
      </Animated.View>

      <Animated.View style={[styles.listWrap, listAnim]}>
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}>
          {OPTIONS.map((opt) => (
            <OptionRow
              key={opt.id}
              option={opt}
              selected={selected === opt.id}
              onPress={() => setSelected(opt.id)}
            />
          ))}
        </ScrollView>
      </Animated.View>

      <Animated.View style={[styles.bottom, ctaAnim]}>
        <PrimaryButton
          label="Continue"
          variant="dark"
          disabled={!selected}
          onPress={onContinue}
          trailing={selected ? <ArrowRight /> : null}
        />
      </Animated.View>
    </View>
  );
}

function OptionRow({
  option,
  selected,
  onPress,
}: {
  option: Option;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        { transform: [{ scale: pressed ? 0.985 : 1 }] },
      ]}>
      <View style={[styles.glyphWrap, { backgroundColor: option.tint }]}>
        <Glyph kind={option.glyph} />
      </View>
      <Text style={[styles.rowLabel, selected && styles.rowLabelSelected]}>
        {option.label}
      </Text>
    </Pressable>
  );
}

function Glyph({ kind }: { kind: Option['glyph'] }) {
  const ink = colors.ink;
  switch (kind) {
    case 'scale':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Rect x={4} y={5} width={16} height={14} rx={3} stroke={ink} strokeWidth={1.6} />
          <Path d="M8 10 L12 14 L16 9" stroke={ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'dumbbell':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Rect x={3} y={9} width={3} height={6} rx={1} fill={ink} />
          <Rect x={18} y={9} width={3} height={6} rx={1} fill={ink} />
          <Rect x={7} y={10.5} width={10} height={3} rx={1} fill={ink} />
        </Svg>
      );
    case 'sparkle':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3 L13.5 9.5 L20 11 L13.5 12.5 L12 19 L10.5 12.5 L4 11 L10.5 9.5 Z"
            fill={ink}
          />
        </Svg>
      );
    case 'bolt':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M13 3 L5 13 H 11 L9 21 L19 10 H 13 L13 3 Z"
            fill={ink}
          />
        </Svg>
      );
    case 'heart':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20 C 4 14, 4 8, 8 6 C 10.5 5, 12 7, 12 9 C 12 7, 13.5 5, 16 6 C 20 8, 20 14, 12 20 Z"
            fill={ink}
          />
        </Svg>
      );
    case 'unicorn':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={13} r={6} stroke={ink} strokeWidth={1.6} />
          <Path d="M12 7 L10 2 L14 3 Z" fill={ink} />
          <Circle cx={10} cy={12} r={1} fill={ink} />
          <Circle cx={14} cy={12} r={1} fill={ink} />
        </Svg>
      );
  }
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

function ArrowRight() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12 H 19 M 13 6 L 19 12 L 13 18"
        stroke={colors.bg}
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
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 4,
  },
  back: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
    marginTop: 20,
    marginBottom: 16,
  },
  bubbleWrap: {
    flex: 1,
    marginBottom: 8,
  },
  listWrap: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 4,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.hairline,
  },
  rowSelected: {
    borderColor: colors.lilac,
    backgroundColor: colors.lilacSoft,
  },
  glyphWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 16,
    color: colors.ink,
  },
  rowLabelSelected: {
    fontFamily: fonts.sansSemi,
  },
  bottom: {
    paddingTop: 10,
  },
});
