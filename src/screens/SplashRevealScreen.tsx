// Animated brand-reveal splash that plays before onboarding.
// Coach mascot slides in from the left, brandmark fades in, then auto-advances.

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { CoachAvatar } from '../components/CoachAvatar';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SplashReveal'>;

const REVEAL_HOLD_MS = 1300;

export function SplashRevealScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const slideX = useRef(new Animated.Value(-260)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const wordTranslate = useRef(new Animated.Value(8)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const advanced = useRef(false);

  useEffect(() => {
    // 1. Mascot slides in from left
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Brand word fades up shortly after
    Animated.parallel([
      Animated.timing(wordOpacity, {
        toValue: 1,
        delay: 520,
        duration: 480,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(wordTranslate, {
        toValue: 0,
        delay: 520,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 3. Auto-advance after hold
    const t = setTimeout(advance, REVEAL_HOLD_MS + 720);
    return () => clearTimeout(t);
  }, []);

  const advance = () => {
    if (advanced.current) return;
    advanced.current = true;
    Animated.timing(screenOpacity, {
      toValue: 0,
      duration: 260,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => navigation.replace('Welcome'));
  };

  return (
    <Animated.View style={[styles.screen, { opacity: screenOpacity, paddingTop: insets.top }]}>
      {/* Tap anywhere to skip */}
      <Pressable style={StyleSheet.absoluteFill} onPress={advance} />
      <View style={styles.row}>
        <Animated.View
          style={{
            transform: [{ translateX: slideX }],
            opacity: fade,
          }}>
          <CoachAvatar size={84} animated={false} />
        </Animated.View>
        <Animated.View
          style={{
            opacity: wordOpacity,
            transform: [{ translateY: wordTranslate }],
            flexDirection: 'row',
            alignItems: 'baseline',
            gap: 6,
          }}>
          <Text style={styles.body}>Body</Text>
          <Text style={styles.factor}>Factor</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 28,
  },
  body: {
    fontFamily: fonts.serif,
    fontSize: 48,
    color: colors.ink,
    letterSpacing: -1.2,
    includeFontPadding: false,
  },
  factor: {
    fontFamily: fonts.serifItalic,
    fontSize: 48,
    color: colors.ink,
    letterSpacing: -0.8,
    includeFontPadding: false,
  },
});
