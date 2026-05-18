// Onboarding step 1 — "Eat by knowing".
// Big serif headline with playful inline pill annotations (echoes the Brilliant
// reference where "learning / doing / growing" are stacked as code-tag pills).

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFadeIn } from '../components/animations';
import { useStore } from '../data/store';
import { isAvailable, signIn, AppleAuthentication } from '../lib/apple';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setAppleProfile } = useStore();
  const headlineAnim = useFadeIn(80, 10);
  const tagsAnim = useFadeIn(280, 6);
  const subAnim = useFadeIn(500, 6);
  const ctaAnim = useFadeIn(700, 8);
  const [appleSupported, setAppleSupported] = useState(false);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    isAvailable().then(setAppleSupported);
  }, []);

  const onAppleSignIn = async () => {
    if (signing) return;
    setSigning(true);
    try {
      const profile = await signIn();
      if (profile) {
        await setAppleProfile(profile);
        navigation.navigate('PathIntro');
      }
    } catch (e: any) {
      if (e?.code !== 'ERR_CANCELED' && e?.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign-in failed', e?.message ?? 'Please try again.');
      }
    } finally {
      setSigning(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
      <View style={styles.contentWrap}>
        {/* Stacked serif headline */}
        <Animated.View style={[styles.headlineWrap, headlineAnim]}>
          <View style={styles.lineRow}>
            <Text style={styles.headline}>Eat</Text>
            <Sparkle />
          </View>

          <Animated.View style={[styles.tagsRow, tagsAnim]}>
            <CodeTag>while <Italic>mindful</Italic></CodeTag>
            <UnderlineSquiggle />
          </Animated.View>

          <Text style={styles.headline}>by</Text>

          <Animated.View style={[styles.tagsRow, tagsAnim]}>
            <CodeTag>if <Italic>hungry</Italic></CodeTag>
          </Animated.View>

          <View style={styles.lineRow}>
            <Text style={styles.headline}>knowing</Text>
            <BlueDot />
          </View>

          <Animated.View style={[styles.tagsRow, tagsAnim]}>
            <CodeTag>keep <Italic>growing</Italic></CodeTag>
          </Animated.View>

          <Animated.View style={[styles.tagsRow, tagsAnim]}>
            <CodeTag muted>bummer</CodeTag>
          </Animated.View>
        </Animated.View>
      </View>

      <Animated.View style={[styles.bottom, subAnim]}>
        <Text style={styles.sub}>
          Your gentle body coach. Snap, ask, log — get smarter every meal.
        </Text>
        <Animated.View style={ctaAnim}>
          <PrimaryButton
            label="Continue"
            variant="filled"
            onPress={() => navigation.navigate('PathIntro')}
          />
          {appleSupported ? (
            <View style={styles.appleWrap}>
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={
                  AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
                }
                buttonStyle={
                  AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                cornerRadius={28}
                style={styles.appleBtn}
                onPress={onAppleSignIn}
              />
            </View>
          ) : Platform.OS === 'ios' ? null : (
            <Pressable
              onPress={() => navigation.navigate('PathIntro')}
              style={({ pressed }) => [styles.signIn, { opacity: pressed ? 0.6 : 1 }]}>
              <Text style={styles.signInText}>Sign in</Text>
            </Pressable>
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function Italic({ children }: { children: React.ReactNode }) {
  return <Text style={styles.italic}>{children}</Text>;
}

function CodeTag({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <View style={[styles.tag, muted && styles.tagMuted]}>
      <Text style={styles.tagText}>{children}</Text>
      <Text style={styles.tagCaret}> ⌄</Text>
    </View>
  );
}

function Sparkle() {
  return (
    <View style={styles.decor}>
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={5} fill={colors.peach} />
        <Circle cx={19} cy={6} r={2} fill={colors.peachSoft} />
      </Svg>
    </View>
  );
}

function BlueDot() {
  return (
    <View style={styles.decor}>
      <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <Circle cx={14} cy={14} r={8} fill={colors.sky} />
        <Circle cx={14} cy={14} r={8} stroke={colors.ink} strokeWidth={1.2} />
      </Svg>
    </View>
  );
}

function UnderlineSquiggle() {
  return (
    <Svg width={120} height={10} viewBox="0 0 120 10" fill="none" style={styles.squiggle}>
      <Path
        d="M2 6 Q 14 1, 28 5 T 56 5 T 84 5 T 116 5"
        stroke={colors.ink}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },
  contentWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  headlineWrap: {
    alignItems: 'flex-start',
    gap: 6,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  headline: {
    fontFamily: fonts.serif,
    fontSize: 76,
    lineHeight: 78,
    color: colors.ink,
    letterSpacing: -2,
    includeFontPadding: false,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 2,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#E6E1F4',
    borderRadius: 6,
  },
  tagMuted: {
    backgroundColor: colors.bgDeep,
  },
  tagText: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
  },
  tagCaret: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.ink2,
  },
  italic: {
    fontFamily: fonts.serifItalic,
    fontSize: 14,
    color: colors.ink,
  },
  decor: {
    marginBottom: 6,
  },
  squiggle: {
    marginLeft: 2,
  },
  bottom: {
    gap: 14,
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink2,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  signIn: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 10,
  },
  signInText: {
    fontFamily: fonts.sansMed,
    fontSize: 15,
    color: colors.ink,
  },
  appleWrap: {
    marginTop: 12,
  },
  appleBtn: {
    width: '100%',
    height: 56,
  },
});
