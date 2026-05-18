// Add Meal — bottom sheet (modal) with text describe + 3 entry methods + voice CTA.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  BarcodeIcon,
  CameraIcon,
  ChevronRightIcon,
  MicIcon,
  SearchIcon,
  SendIcon,
  SparkleFilledIcon,
} from '../components/icons';
import { useStore } from '../data/store';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddSheet'>;

export function AddSheetScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const { appendThinking, estimateAndResolve, startWorkout, hasNutritionApi } = useStore();

  const onStartWorkout = async () => {
    close();
    const w = await startWorkout();
    navigation.navigate('Workout', { workoutId: w.id });
  };

  const onLogWeight = () => {
    close();
    navigation.navigate('WeightEntry');
  };

  const slide = useRef(new Animated.Value(400)).current;
  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 360,
      easing: Easing.bezier(0.32, 0.72, 0, 1),
      useNativeDriver: true,
    }).start();
  }, [slide]);

  const close = () => navigation.goBack();

  const submit = () => {
    const desc = text.trim();
    if (!desc) return;
    const id = appendThinking(desc);
    // Fire-and-forget — the entry shows a "thinking" shimmer until the
    // Perplexity round-trip resolves it (or flips it to an error state).
    estimateAndResolve(id, desc).catch(() => {});
    close();
  };

  return (
    <View style={styles.scrim}>
      <Pressable onPress={close} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.kbWrap}
        pointerEvents="box-none">
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + 20, transform: [{ translateY: slide }] },
          ]}>
          <View style={styles.handle} />

          <Text style={styles.title}>add a meal</Text>
          <Text style={styles.sub}>describe it in your own words, or pick a method</Text>
          {!hasNutritionApi && (
            <View style={styles.warnBanner}>
              <Text style={styles.warnText}>
                Coach can't estimate macros until EXPO_PUBLIC_PERPLEXITY_API_KEY is set in .env.
              </Text>
            </View>
          )}

          <View style={styles.input}>
            <SparkleFilledIcon size={16} color={colors.lilac} />
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="bowl of oats with berries and almond butter…"
              placeholderTextColor={colors.ink3}
              style={styles.inputField}
              returnKeyType="send"
              onSubmitEditing={submit}
            />
            {!!text && (
              <Pressable onPress={submit} style={styles.sendBtn}>
                <SendIcon size={15} color="#fff" strokeWidth={1.8} />
              </Pressable>
            )}
          </View>

          <View style={styles.methodRow}>
            <Method
              icon={<CameraIcon size={20} color={colors.ink} />}
              label="snap"
              sub="ai parses"
              onPress={() => {
                close();
                navigation.navigate('Photo');
              }}
            />
            <Method
              icon={<SearchIcon size={20} color={colors.ink} />}
              label="search"
              sub="500k+ db"
              onPress={() => {
                close();
                navigation.navigate('Search');
              }}
            />
            <Method
              icon={<BarcodeIcon size={20} color={colors.ink} />}
              label="scan"
              sub="barcode"
              onPress={() => {
                close();
                navigation.navigate('Photo');
              }}
            />
          </View>

          <View style={styles.quickRow}>
            <QuickAction
              icon={<DumbbellIcon />}
              label="workout"
              sub="log sets + reps"
              onPress={onStartWorkout}
            />
            <QuickAction
              icon={<ScaleIcon />}
              label="weight"
              sub="track trend"
              onPress={onLogWeight}
            />
          </View>

          <Pressable
            onPress={() => {
              close();
              navigation.navigate('Voice');
            }}
            style={({ pressed }) => [styles.voiceCta, { opacity: pressed ? 0.85 : 1 }]}>
            <LinearGradient
              colors={[colors.lilacSoft, colors.skySoft]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.voiceIcon}>
              <LinearGradient
                colors={[colors.lilac, colors.sky]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
              />
              <MicIcon size={18} color="#fff" strokeWidth={1.8} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.voiceTitle}>talk to coach instead</Text>
              <Text style={styles.voiceSub}>live voice — log + ask in one go</Text>
            </View>
            <ChevronRightIcon size={18} color={colors.ink2} />
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  sub,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.quick, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      <View style={styles.quickIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.quickLabel}>{label}</Text>
        <Text style={styles.quickSub}>{sub}</Text>
      </View>
      <ChevronRightIcon size={16} color={colors.ink3} />
    </Pressable>
  );
}

function DumbbellIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x={2} y={9} width={3} height={6} rx={1} fill={colors.ink} />
      <Rect x={19} y={9} width={3} height={6} rx={1} fill={colors.ink} />
      <Rect x={6} y={10.5} width={12} height={3} rx={1} fill={colors.ink} />
    </Svg>
  );
}

function ScaleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={5} width={16} height={14} rx={3} stroke={colors.ink} strokeWidth={1.6} />
      <Path
        d="M8 10 L12 14 L16 9"
        stroke={colors.ink}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function Method({
  icon,
  label,
  sub,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.method, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <View style={styles.methodIcon}>{icon}</View>
      <Text style={styles.methodLabel}>{label}</Text>
      <Text style={styles.methodSub}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(20,15,10,0.32)',
    justifyContent: 'flex-end',
  },
  kbWrap: {
    width: '100%',
  },
  sheet: {
    width: '100%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.16,
    shadowRadius: 40,
    elevation: 20,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink3,
    marginBottom: 12,
  },
  warnBanner: {
    backgroundColor: colors.peachSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  warnText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: '#7A4423',
    lineHeight: 16,
  },
  input: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 1,
  },
  inputField: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    padding: 0,
  },
  sendBtn: {
    width: 32,
    height: 32,
    borderRadius: 99,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  method: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 6,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 1,
  },
  methodIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 13.5,
    color: colors.ink,
  },
  methodSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.ink3,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  quick: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 1,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink,
  },
  quickSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.ink3,
  },
  voiceCta: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  voiceIcon: {
    width: 38,
    height: 38,
    borderRadius: 99,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  voiceTitle: {
    fontFamily: fonts.sansMed,
    fontSize: 14.5,
    color: colors.ink,
  },
  voiceSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink2,
  },
});
