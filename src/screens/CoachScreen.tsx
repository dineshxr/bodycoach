// AI Coach text chat — daily insight chips + warm conversational thread.

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  ChevronLeftIcon,
  MicIcon,
  SendIcon,
  WaveformIcon,
} from '../components/icons';
import { useStore } from '../data/store';
import { useFadeIn, usePulse } from '../components/animations';
import type { ChatMsg } from '../data/mockData';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Coach'>;

export function CoachScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { data } = useStore();
  const [messages, setMessages] = useState<ChatMsg[]>(data.coachThread);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, typing]);

  const send = () => {
    if (!input.trim()) return;
    const text = input;
    setMessages((m) => [...m, { from: 'user', text, time: 'now' }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply = /run|reminder|set/i.test(text)
        ? "yes! i'll set it for 1hr before any session you log as a run. i'll also nudge you if i don't see a snack logged ~hour out."
        : 'happy to dig in. want me to look at your last 7 days, or just today?';
      setMessages((m) => [...m, { from: 'coach', text: reply, time: 'now' }]);
    }, 1800);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeftIcon size={20} color={colors.ink} strokeWidth={1.8} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={styles.coachTitleRow}>
            <View style={styles.coachAvatar}>
              <LinearGradient
                colors={[colors.lilac, colors.sky]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
              />
            </View>
            <Text style={styles.coachName}>coach</Text>
          </View>
          <View style={styles.statusRow}>
            <PulseDot color={colors.mint} />
            <Text style={styles.statusText}>looking at your log</Text>
          </View>
        </View>
        <Pressable onPress={() => navigation.navigate('Voice')} style={styles.voiceBtn}>
          <LinearGradient
            colors={[colors.lilac, colors.sky]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
          />
          <WaveformIcon size={16} color="#fff" strokeWidth={1.8} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingVertical: 20 }}>
        {data.coachInsights.length > 0 && (
          <View style={{ marginBottom: 18 }}>
            <Text style={styles.lookingLabel}>looking at today</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>
              {data.coachInsights.map((insight, i) => (
                <InsightChip key={i} type={insight.type} text={insight.text} />
              ))}
            </ScrollView>
          </View>
        )}

        {messages.map((m, i) => (
          <Bubble key={i} m={m} delay={i * 30} />
        ))}
        {typing && <TypingBubble />}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: insets.bottom + 14 }]}>
        <View style={styles.composerInner}>
          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={send}
            returnKeyType="send"
            placeholder="ask coach anything…"
            placeholderTextColor={colors.ink3}
            style={styles.composerInput}
          />
          {input ? (
            <Pressable onPress={send} style={styles.sendDark}>
              <SendIcon size={16} color={colors.bg} strokeWidth={1.8} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.navigate('Voice')}
              style={styles.sendVoice}>
              <LinearGradient
                colors={[colors.lilac, colors.sky]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
              />
              <MicIcon size={16} color="#fff" strokeWidth={1.8} />
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function PulseDot({ color }: { color: string }) {
  const p = usePulse();
  return <Animated.View style={[styles.pulseDot, { backgroundColor: color }, p]} />;
}

function InsightChip({ type, text }: { type: 'win' | 'nudge' | 'info'; text: string }) {
  const palette =
    type === 'win'
      ? { bg: colors.mintSoft, dot: colors.mint }
      : type === 'nudge'
      ? { bg: colors.peachSoft, dot: colors.peach }
      : { bg: colors.skySoft, dot: colors.sky };
  return (
    <View style={[styles.chip, { backgroundColor: palette.bg }]}>
      <View style={[styles.chipDot, { backgroundColor: palette.dot }]} />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

function Bubble({ m, delay }: { m: ChatMsg; delay: number }) {
  const fade = useFadeIn(delay);
  const isCoach = m.from === 'coach';
  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          justifyContent: isCoach ? 'flex-start' : 'flex-end',
          marginBottom: 10,
        },
        fade,
      ]}>
      <View
        style={[
          styles.bubble,
          isCoach
            ? {
                backgroundColor: colors.cardSolid,
                borderTopLeftRadius: 4,
                borderTopRightRadius: 20,
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
              }
            : {
                backgroundColor: colors.ink,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 4,
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
              },
        ]}>
        <Text style={[styles.bubbleText, { color: isCoach ? colors.ink : colors.bg }]}>
          {m.text}
        </Text>
      </View>
    </Animated.View>
  );
}

function TypingBubble() {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 10 }}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: colors.cardSolid,
            flexDirection: 'row',
            gap: 5,
            alignItems: 'center',
            paddingVertical: 13,
            paddingHorizontal: 18,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 20,
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
          },
        ]}>
        {[0, 1, 2].map((i) => (
          <TypingDot key={i} />
        ))}
      </View>
    </View>
  );
}

function TypingDot() {
  const p = usePulse();
  return <Animated.View style={[styles.typingDot, p]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.cardSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    gap: 2,
  },
  coachTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coachAvatar: {
    width: 22,
    height: 22,
    borderRadius: 99,
    overflow: 'hidden',
  },
  coachName: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mint,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  voiceBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lookingLabel: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    paddingLeft: 12,
    borderRadius: 99,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  chipText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: colors.ink,
  },
  bubble: {
    maxWidth: '78%',
    paddingVertical: 11,
    paddingHorizontal: 16,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  bubbleText: {
    fontFamily: fonts.sans,
    fontSize: 14.5,
    lineHeight: 21,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.lilac,
  },
  composer: {
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  composerInner: {
    backgroundColor: colors.cardStrong,
    borderRadius: 26,
    paddingVertical: 8,
    paddingLeft: 18,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  composerInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  sendDark: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendVoice: {
    width: 36,
    height: 36,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
