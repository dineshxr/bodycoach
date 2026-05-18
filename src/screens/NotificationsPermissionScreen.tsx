// Onboarding step 4 — invite the user to enable two coach notifications.
// Always proceeds to Home, regardless of permission result.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { ProgressBar } from '../components/ProgressBar';
import { SpeechBubble } from '../components/SpeechBubble';
import { CoachAvatar } from '../components/CoachAvatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { useFadeIn } from '../components/animations';
import { useStore } from '../data/store';
import { NOTIF_TIME_LABELS, PLATFORM_NOTE } from '../lib/notifications';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationsPermission'>;

export function NotificationsPermissionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { enableNotifications } = useStore();
  const [requesting, setRequesting] = useState(false);

  const headerAnim = useFadeIn(60, 6);
  const previewAnim = useFadeIn(180, 8);
  const ctaAnim = useFadeIn(320, 6);

  const goHome = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      })
    );
  };

  const onEnable = async () => {
    if (requesting) return;
    setRequesting(true);
    const granted = await enableNotifications();
    setRequesting(false);
    if (!granted) {
      Alert.alert(
        'Notifications off',
        "No worries — you can enable them later from Settings.",
        [{ text: 'OK', onPress: goHome }]
      );
      return;
    }
    goHome();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <ProgressBar value={0.9} style={styles.progress} />
      </View>

      <Animated.View style={[styles.header, headerAnim]}>
        <CoachAvatar size={56} animated={false} />
        <View style={styles.bubbleWrap}>
          <SpeechBubble tail="down-left">
            Can I check in with you a couple of times a day?
          </SpeechBubble>
        </View>
      </Animated.View>

      <Animated.View style={[styles.previewWrap, previewAnim]}>
        <NotifPreview
          time={NOTIF_TIME_LABELS.nudge}
          title="Quick nudge from your coach"
          body="Didn't see much logged today — want to capture dinner or a snack?"
        />
        <NotifPreview
          time={NOTIF_TIME_LABELS.endOfDay}
          title="How did today feel?"
          body="Tap to reflect on your day with your coach."
        />
        {PLATFORM_NOTE ? <Text style={styles.note}>{PLATFORM_NOTE}</Text> : null}
      </Animated.View>

      <Animated.View style={[styles.bottom, ctaAnim]}>
        <PrimaryButton
          label={requesting ? 'Asking…' : 'Enable notifications'}
          variant="dark"
          onPress={onEnable}
          disabled={requesting}
        />
        <Pressable
          onPress={goHome}
          style={({ pressed }) => [styles.later, { opacity: pressed ? 0.6 : 1 }]}>
          <Text style={styles.laterText}>Maybe later</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function NotifPreview({
  time,
  title,
  body,
}: {
  time: string;
  title: string;
  body: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.appDot}>
          <CoachAvatar size={22} animated={false} />
        </View>
        <Text style={styles.cardApp}>BODY FACTOR</Text>
        <Text style={styles.cardTime}>{time}</Text>
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody}>{body}</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 14,
    marginTop: 20,
    marginBottom: 18,
  },
  bubbleWrap: {
    flex: 1,
    marginBottom: 8,
  },
  previewWrap: {
    flex: 1,
    gap: 12,
  },
  card: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  appDot: {
    width: 22,
    height: 22,
    borderRadius: 6,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardApp: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    color: colors.ink2,
    letterSpacing: 0.5,
    flex: 1,
  },
  cardTime: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.ink3,
  },
  cardTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    color: colors.ink,
    marginBottom: 2,
  },
  cardBody: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    color: colors.ink2,
    lineHeight: 19,
  },
  note: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    lineHeight: 17,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  bottom: {
    paddingTop: 10,
    gap: 4,
  },
  later: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  laterText: {
    fontFamily: fonts.sansMed,
    fontSize: 15,
    color: colors.ink2,
  },
});
