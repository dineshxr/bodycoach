// Search — text search of food database with recents + frequently logged.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import { ChevronLeftIcon, SearchIcon, XIcon } from '../components/icons';
import { useStore } from '../data/store';
import type { SearchResult } from '../data/mockData';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export function SearchScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { data, appendLogged } = useStore();
  const [q, setQ] = useState('');

  const filtered = q
    ? data.searchResults.filter(
        (r) =>
          r.name.toLowerCase().includes(q.toLowerCase()) ||
          r.brand.toLowerCase().includes(q.toLowerCase())
      )
    : [];

  const onPick = (r: SearchResult) => {
    // Insert into today's log first so the detail screen has a real entry
    // (with id) to edit — otherwise saves have nothing to write back to.
    const id = appendLogged(r.name, { cal: r.cal, p: r.p, c: r.c, f: r.f });
    const entry = data.today.find((e) => e.id === id) ?? {
      id,
      name: r.name,
      status: 'logged' as const,
      cal: r.cal,
      p: r.p,
      c: r.c,
      f: r.f,
      time: 'now',
    };
    navigation.replace('FoodDetail', { entry });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeftIcon size={20} color={colors.ink} strokeWidth={1.8} />
        </Pressable>
        <View style={styles.searchBar}>
          <SearchIcon size={17} color={colors.ink3} strokeWidth={1.8} />
          <TextInput
            autoFocus
            value={q}
            onChangeText={setQ}
            placeholder="search 500k+ foods…"
            placeholderTextColor={colors.ink3}
            style={styles.input}
          />
          {!!q && (
            <Pressable onPress={() => setQ('')}>
              <XIcon size={15} color={colors.ink3} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingVertical: 14 }}>
        {!q && (
          <>
            <Section>recent</Section>
            <View style={styles.recentRow}>
              {data.recentSearches.map((r) => (
                <Pill key={r} bg={colors.cardSubtle} paddingV={8} paddingH={14} onPress={() => setQ(r)}>
                  <Text style={styles.recentText}>{r}</Text>
                </Pill>
              ))}
            </View>

            <Section>frequently logged</Section>
            {data.searchResults.slice(0, 4).map((r) => (
              <ResultRow key={r.name + r.brand} result={r} onPick={onPick} />
            ))}
          </>
        )}

        {!!q && filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>hmm, nothing matches "{q}"</Text>
            <Text style={styles.emptySub}>try a different word, or describe it to coach instead</Text>
          </View>
        )}

        {!!q &&
          filtered.map((r) => (
            <ResultRow key={r.name + r.brand} result={r} onPick={onPick} />
          ))}
      </ScrollView>
    </View>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

function ResultRow({
  result,
  onPick,
}: {
  result: SearchResult;
  onPick: (r: SearchResult) => void;
}) {
  return (
    <Pressable
      onPress={() => onPick(result)}
      style={({ pressed }) => [styles.resultRow, { opacity: pressed ? 0.7 : 1 }]}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.resultName}>{result.name}</Text>
        <Text style={styles.resultBrand}>
          {result.brand} · {result.serving}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.resultCal}>
          {result.cal} <Text style={styles.resultCalUnit}>cal</Text>
        </Text>
        <Text style={styles.resultMacros}>
          p {result.p} · c {result.c} · f {result.f}
        </Text>
      </View>
    </Pressable>
  );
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
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.cardSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    backgroundColor: colors.cardSolid,
    borderRadius: 99,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    padding: 0,
  },
  section: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    color: colors.ink3,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 4,
  },
  recentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  recentText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: colors.ink2,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink3,
    textAlign: 'center',
  },
  resultRow: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  resultName: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    marginBottom: 2,
  },
  resultBrand: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
  },
  resultCal: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.ink2,
  },
  resultCalUnit: {
    fontSize: 11,
    color: colors.ink3,
  },
  resultMacros: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ink3,
  },
});
