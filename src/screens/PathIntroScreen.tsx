// Onboarding step 2 — mascot greets the user, speech bubble teases the path.

import React from 'react';
import { View, StyleSheet, Pressable, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { ProgressBar } from '../components/ProgressBar';
import { SpeechBubble } from '../components/SpeechBubble';
import { CoachAvatar } from '../components/CoachAvatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFadeIn } from '../components/animations';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PathIntro'>;

export function PathIntroScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const bubbleAnim = useFadeIn(120, 6);
  const avatarAnim = useFadeIn(280, 10);
  const ctaAnim = useFadeIn(520, 8);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <ProgressBar value={0.2} style={styles.progress} />
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.bubbleWrap, bubbleAnim]}>
          <SpeechBubble tail="down">
            Let's build a nutrition path just for you.
          </SpeechBubble>
        </Animated.View>

        <Animated.View style={[styles.avatarWrap, avatarAnim]}>
          <CoachAvatar size={160} />
        </Animated.View>
      </View>

      <Animated.View style={[styles.bottom, ctaAnim]}>
        <PrimaryButton
          label="Continue"
          variant="dark"
          onPress={() => navigation.navigate('GoalQuestion')}
        />
      </Animated.View>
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  bubbleWrap: {
    alignItems: 'center',
    maxWidth: 280,
  },
  avatarWrap: {
    marginTop: 8,
  },
  bottom: {
    paddingTop: 8,
  },
});
