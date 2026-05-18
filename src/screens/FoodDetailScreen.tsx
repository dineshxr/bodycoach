// Food detail — opened from a log entry. Everything in the macro panel is
// editable: a tap drops a numeric keyboard in, edits commit to the store on
// save. The live entry is read from the store so Sonar's resolution streams
// in for entries that were still "thinking" when the screen opened.

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import { Ring } from '../components/Ring';
import {
  ChevronLeftIcon,
  RefreshIcon,
  SparkleFilledIcon,
  TrashIcon,
} from '../components/icons';
import { useStore } from '../data/store';
import { useShimmerOpacity } from '../components/animations';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'FoodDetail'>;

export function FoodDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const initial = route.params.entry;
  const { data, updateEntry, deleteEntry, retryEstimate } = useStore();

  // Prefer the live entry from the store so any background resolution (Sonar
  // returning while this screen is open) streams in. Falls back to the route
  // snapshot if the entry was deleted elsewhere.
  const live = useMemo(
    () => data.today.find((e) => e.id === initial.id) ?? initial,
    [data.today, initial]
  );

  // Local edit buffers — only commit to the store on Save so canceling
  // discards changes cleanly.
  const [name, setName] = useState(live.name);
  const [cal, setCal] = useState(numStr(live.cal));
  const [p, setP] = useState(numStr(live.p));
  const [c, setC] = useState(numStr(live.c));
  const [f, setF] = useState(numStr(live.f));
  const [edited, setEdited] = useState(false);

  // If Sonar resolves the entry while this screen is open *and the user
  // hasn't edited anything yet*, pull the new values into the inputs.
  useEffect(() => {
    if (edited) return;
    setName(live.name);
    setCal(numStr(live.cal));
    setP(numStr(live.p));
    setC(numStr(live.c));
    setF(numStr(live.f));
  }, [live.id, live.status, live.cal, live.p, live.c, live.f, live.name, edited]);

  const mark = () => setEdited(true);

  const onSave = () => {
    updateEntry(live.id, {
      name: name.trim() || live.name,
      cal: parseNum(cal),
      p: parseNum(p),
      c: parseNum(c),
      f: parseNum(f),
      // Mark as logged once a human has touched it; preserves the lilac AI
      // sparkle only when values came straight from Sonar untouched.
      status: edited ? 'logged' : live.status === 'error' ? 'logged' : live.status,
      errorMessage: undefined,
    });
    navigation.goBack();
  };

  const onDelete = () => {
    Alert.alert('Delete entry?', 'This removes it from today\'s log.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteEntry(live.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const isThinking = live.status === 'thinking';
  const isAi = live.status === 'ai';
  const isError = live.status === 'error';

  // Calorie ring fills against a simple per-meal benchmark so the visual
  // still reads at a glance without depending on a daily goal context.
  const calNum = parseNum(cal);
  const ringFill = Math.max(0, Math.min(1, calNum / 800));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <ChevronLeftIcon size={20} color={colors.ink} strokeWidth={1.8} />
        </Pressable>
        <Pill bg={colors.cardSolid} paddingV={8} paddingH={14}>
          <Text style={styles.timeText}>{live.time || 'now'}</Text>
        </Pill>
        <Pressable onPress={onDelete} style={styles.iconBtn}>
          <TrashIcon size={17} color={colors.ink2} strokeWidth={1.7} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled">
        <TextInput
          value={name}
          onChangeText={(t) => {
            setName(t);
            mark();
          }}
          style={styles.title}
          multiline
        />

        <StatusRow
          status={live.status}
          sources={live.sources}
          errorMessage={live.errorMessage}
          onRetry={isError ? () => retryEstimate(live.id) : undefined}
        />

        <View style={styles.calRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>calories</Text>
            <View style={styles.calEditWrap}>
              <TextInput
                value={cal}
                onChangeText={(t) => {
                  setCal(sanitize(t));
                  mark();
                }}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={colors.ink4}
                style={styles.bigCal}
                selectTextOnFocus
              />
              <Text style={styles.calUnit}>kcal</Text>
            </View>
          </View>
          <Ring size={88} value={ringFill} color={colors.peach} stroke={6}>
            <Text style={styles.ringPct}>{Math.round(ringFill * 100)}%</Text>
          </Ring>
        </View>

        <View style={styles.macroGrid}>
          <MacroEdit
            label="protein"
            value={p}
            onChange={(t) => {
              setP(sanitize(t));
              mark();
            }}
            color={colors.mint}
          />
          <MacroEdit
            label="carbs"
            value={c}
            onChange={(t) => {
              setC(sanitize(t));
              mark();
            }}
            color={colors.sky}
          />
          <MacroEdit
            label="fat"
            value={f}
            onChange={(t) => {
              setF(sanitize(t));
              mark();
            }}
            color={colors.rose}
          />
        </View>

        <Text style={styles.editHint}>
          Tap any number to edit. Sonar's estimate is a starting point — yours wins.
        </Text>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 18 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>cancel</Text>
        </Pressable>
        <Pressable
          onPress={onSave}
          disabled={isThinking}
          style={[styles.saveBtn, isThinking && { opacity: 0.5 }]}>
          <Text style={styles.saveText}>save</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function MacroEdit({
  label,
  value,
  onChange,
  color,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  color: string;
}) {
  return (
    <View style={styles.macroCard}>
      <Text style={styles.macroLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={colors.ink4}
          style={[styles.macroValue, { color }]}
          selectTextOnFocus
        />
        <Text style={styles.macroUnit}>g</Text>
      </View>
    </View>
  );
}

function StatusRow({
  status,
  sources,
  errorMessage,
  onRetry,
}: {
  status: string;
  sources?: number;
  errorMessage?: string;
  onRetry?: () => void;
}) {
  if (status === 'thinking') {
    return (
      <View style={styles.statusRow}>
        <ShimmerText>coach is looking that up…</ShimmerText>
      </View>
    );
  }
  if (status === 'ai') {
    return (
      <View style={styles.statusRow}>
        <SparkleFilledIcon size={11} color={colors.lilac} />
        <Text style={styles.aiTagText}>
          Sonar estimate{sources ? ` · ${sources} source${sources === 1 ? '' : 's'}` : ''}
        </Text>
      </View>
    );
  }
  if (status === 'logged') {
    return (
      <View style={styles.statusRow}>
        <View style={styles.dotMint} />
        <Text style={styles.loggedTagText}>logged manually</Text>
      </View>
    );
  }
  if (status === 'error') {
    return (
      <View style={styles.statusRow}>
        <View style={styles.dotRose} />
        <Text style={styles.errorTagText}>{errorMessage || 'estimation failed'}</Text>
        {onRetry && (
          <Pressable onPress={onRetry} style={styles.retryBtn}>
            <RefreshIcon size={12} color={colors.ink} strokeWidth={1.8} />
            <Text style={styles.retryText}>retry</Text>
          </Pressable>
        )}
      </View>
    );
  }
  return null;
}

function ShimmerText({ children }: { children: React.ReactNode }) {
  const opacity = useShimmerOpacity();
  return (
    <Animated.Text style={[styles.shimmer, { opacity }]}>{children}</Animated.Text>
  );
}

function numStr(n: number | undefined): string {
  if (n === undefined || n === null) return '';
  return String(Math.round(n));
}

function sanitize(t: string): string {
  // Allow only digits — entry fields are integers.
  return t.replace(/[^\d]/g, '').slice(0, 5);
}

function parseNum(s: string): number {
  if (!s) return 0;
  const n = parseInt(s, 10);
  return isFinite(n) && n >= 0 ? n : 0;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.cardSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.32,
    marginBottom: 6,
    marginTop: 12,
    lineHeight: 36,
    padding: 0,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  aiTagText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.lilac,
  },
  loggedTagText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.ink2,
  },
  errorTagText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: '#7E2C2C',
    flex: 1,
    minWidth: 100,
  },
  dotMint: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.mint,
  },
  dotRose: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.rose,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: colors.cardSolid,
    borderRadius: 999,
  },
  retryText: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink,
  },
  shimmer: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.ink2,
  },
  calRow: {
    marginTop: 18,
    paddingVertical: 22,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  calEditWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  bigCal: {
    fontFamily: fonts.serif,
    fontSize: 56,
    color: colors.ink,
    letterSpacing: -1,
    lineHeight: 60,
    padding: 0,
    minWidth: 80,
  },
  calUnit: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink3,
  },
  ringPct: {
    fontFamily: fonts.sansMed,
    fontSize: 10,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  macroCard: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 12,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  macroLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink3,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  macroValue: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 30,
    padding: 0,
    minWidth: 40,
  },
  macroUnit: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
  },
  editHint: {
    marginTop: 20,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    lineHeight: 17,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink2,
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: colors.ink,
    alignItems: 'center',
  },
  saveText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.bg,
  },
});
