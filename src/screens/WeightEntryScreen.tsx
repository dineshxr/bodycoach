// Bottom-sheet modal to log today's weight.
// Pre-fills with the latest entry so users can nudge up/down quickly.

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useStore } from '../data/store';
import { Sparkline } from '../components/Sparkline';
import { kgToLbs, lbsToKg, unitSuffix, formatWeight } from '../lib/units';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'WeightEntry'>;

export function WeightEntryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { units, weights, addWeight } = useStore();

  const slide = useRef(new Animated.Value(400)).current;
  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 360,
      easing: Easing.bezier(0.32, 0.72, 0, 1),
      useNativeDriver: true,
    }).start();
  }, [slide]);

  const last = weights[weights.length - 1];
  const prefill = useMemo(() => {
    if (!last) return '';
    const v = units === 'metric' ? lbsToKg(last.value) : last.value;
    return v % 1 === 0 ? String(Math.round(v)) : v.toFixed(1);
  }, [last, units]);

  const [value, setValue] = useState(prefill);

  const close = () => navigation.goBack();

  const submit = async () => {
    const num = parseFloat(value);
    if (!num || num <= 0 || num > 1500) return;
    const lbs = units === 'metric' ? kgToLbs(num) : num;
    await addWeight(lbs);
    close();
  };

  const trendValues = weights.slice(-14).map((w) =>
    units === 'metric' ? lbsToKg(w.value) : w.value
  );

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

          <Text style={styles.title}>log weight</Text>
          <Text style={styles.sub}>today, in {unitSuffix(units)}</Text>

          <View style={styles.inputRow}>
            <TextInput
              autoFocus
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder={units === 'metric' ? '70.0' : '155.0'}
              placeholderTextColor={colors.ink3}
              style={styles.input}
              onSubmitEditing={submit}
              returnKeyType="done"
              maxLength={6}
            />
            <Text style={styles.unit}>{unitSuffix(units)}</Text>
          </View>

          {weights.length > 1 ? (
            <View style={styles.trendBox}>
              <View style={styles.trendHead}>
                <Text style={styles.trendLabel}>recent trend</Text>
                <Text style={styles.trendLast}>
                  {last ? formatWeight(last.value, units) : '—'}
                </Text>
              </View>
              <Sparkline
                values={trendValues}
                width={300}
                height={70}
                stroke={colors.ink}
                fill={colors.mint}
              />
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>
                Your trend chart will appear here once you've logged a few days.
              </Text>
            </View>
          )}

          <Pressable
            onPress={submit}
            disabled={!value}
            style={({ pressed }) => [
              styles.cta,
              {
                backgroundColor: !value ? colors.bgDeep : colors.ink,
                opacity: pressed && value ? 0.92 : 1,
              },
            ]}>
            <Text style={[styles.ctaText, { color: !value ? colors.ink3 : colors.bg }]}>
              save
            </Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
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
    paddingHorizontal: 22,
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
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink3,
    marginBottom: 18,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairlineStrong,
  },
  input: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: 56,
    color: colors.ink,
    padding: 0,
    letterSpacing: -1,
  },
  unit: {
    fontFamily: fonts.sansMed,
    fontSize: 18,
    color: colors.ink2,
  },
  trendBox: {
    marginTop: 20,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 6,
  },
  trendHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  trendLabel: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  trendLast: {
    fontFamily: fonts.sansMed,
    fontSize: 13,
    color: colors.ink,
  },
  placeholder: {
    marginTop: 20,
    paddingVertical: 22,
    paddingHorizontal: 14,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
  },
  placeholderText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
    textAlign: 'center',
    lineHeight: 18,
  },
  cta: {
    marginTop: 22,
    height: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: fonts.sansSemi,
    fontSize: 16,
  },
});
