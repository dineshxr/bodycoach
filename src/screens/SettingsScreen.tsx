// Settings — currently houses notifications + an onboarding reset for dev.
// Reached from the gear icon on Home.

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useStore } from '../data/store';
import { NOTIF_TIME_LABELS, PLATFORM_NOTE } from '../lib/notifications';
import { formatWeight } from '../lib/units';
import { isAvailable, signIn, AppleAuthentication } from '../lib/apple';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    notifPermission,
    notifMaster,
    notifNudge,
    notifEndOfDay,
    enableNotifications,
    disableNotifications,
    setNotifNudge,
    setNotifEndOfDay,
    resetOnboarding,
    units,
    setUnits,
    weights,
    profile,
    setAppleProfile,
    hasNutritionApi,
  } = useStore();
  const latestWeight = weights[weights.length - 1];
  const [appleSupported, setAppleSupported] = useState(false);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    isAvailable().then(setAppleSupported);
  }, []);

  const onAppleSignIn = async () => {
    if (signing) return;
    setSigning(true);
    try {
      const p = await signIn();
      if (p) await setAppleProfile(p);
    } catch (e: any) {
      if (e?.code !== 'ERR_CANCELED' && e?.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign-in failed', e?.message ?? 'Please try again.');
      }
    } finally {
      setSigning(false);
    }
  };

  const onSignOut = () => {
    Alert.alert('Sign out?', 'Your local data stays. You can sign back in anytime.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => setAppleProfile(null),
      },
    ]);
  };

  const onMasterToggle = async (next: boolean) => {
    if (next) {
      const ok = await enableNotifications();
      if (!ok && !notifPermission) {
        Alert.alert(
          'Notifications blocked',
          'Enable notifications for Body Factor in system settings to let your coach check in.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
    } else {
      await disableNotifications();
    }
  };

  const onResetOnboarding = () => {
    Alert.alert(
      'Reset onboarding?',
      'You\'ll see the welcome flow again next time you open the app.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'SplashReveal' }],
              })
            );
          },
        },
      ]
    );
  };

  const subToggleDisabled = !notifMaster;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.back}>
          <ChevronLeft />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.back} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Section title="Account">
          {profile ? (
            <View style={styles.profileRow}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileInitial}>
                  {(profile.name?.[0] ?? profile.email?.[0] ?? '?').toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>
                  {profile.name ?? 'Signed in'}
                </Text>
                {profile.email ? (
                  <Text style={styles.profileEmail}>{profile.email}</Text>
                ) : (
                  <Text style={styles.profileEmail}>Apple ID linked</Text>
                )}
              </View>
              <Pressable
                onPress={onSignOut}
                style={({ pressed }) => [
                  styles.signOutBtn,
                  { opacity: pressed ? 0.7 : 1 },
                ]}>
                <Text style={styles.signOutText}>sign out</Text>
              </Pressable>
            </View>
          ) : appleSupported ? (
            <View style={{ paddingVertical: 14, paddingHorizontal: 14 }}>
              <Text style={styles.accountLead}>
                Sign in to keep your profile across devices.
              </Text>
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
          ) : (
            <View style={{ paddingVertical: 14, paddingHorizontal: 14 }}>
              <Text style={styles.accountLead}>
                Apple Sign-In is only available on iOS.
              </Text>
            </View>
          )}
        </Section>

        <Section title="Coach intelligence">
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Macro estimation</Text>
              <Text style={styles.rowSub}>
                {hasNutritionApi
                  ? 'Powered by Perplexity Sonar — your meals get real macros.'
                  : 'Not configured. Set EXPO_PUBLIC_PERPLEXITY_API_KEY in .env.'}
              </Text>
            </View>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: hasNutritionApi ? colors.mint : colors.peach },
              ]}
            />
          </View>
        </Section>

        <Section title="Body">
          <Pressable
            style={styles.linkRow}
            onPress={() => navigation.navigate('WeightEntry')}>
            <View style={{ flex: 1 }}>
              <Text style={styles.linkLabel}>Log weight</Text>
              <Text style={styles.linkSub}>
                {latestWeight
                  ? `Last: ${formatWeight(latestWeight.value, units)} · ${latestWeight.date}`
                  : 'Track your trend over time'}
              </Text>
            </View>
          </Pressable>
          <View style={[styles.row, { gap: 0 }]}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Units</Text>
              <Text style={styles.rowSub}>
                Used for weight + exercise loads across the app
              </Text>
            </View>
            <UnitsToggle value={units} onChange={setUnits} />
          </View>
          <Pressable
            style={styles.linkRow}
            onPress={() => navigation.navigate('Progress')}>
            <View style={{ flex: 1 }}>
              <Text style={styles.linkLabel}>View progress</Text>
              <Text style={styles.linkSub}>Weight, workouts, PRs</Text>
            </View>
          </Pressable>
        </Section>

        <Section title="Notifications">
          <Row
            label="Coach check-ins"
            sub={
              notifPermission
                ? 'Allow the coach to send you scheduled nudges'
                : 'Permission needed. Toggle on to request access.'
            }>
            <Switch
              value={notifMaster}
              onValueChange={onMasterToggle}
              trackColor={{ false: colors.bgDeep, true: colors.mint }}
              thumbColor={Platform.OS === 'android' ? colors.bg : undefined}
            />
          </Row>
          <Row
            label="Logging nudge"
            sub={`Daily at ${NOTIF_TIME_LABELS.nudge} — gentle reminder if today's log looks light`}
            disabled={subToggleDisabled}>
            <Switch
              value={notifMaster && notifNudge}
              onValueChange={setNotifNudge}
              disabled={subToggleDisabled}
              trackColor={{ false: colors.bgDeep, true: colors.mint }}
              thumbColor={Platform.OS === 'android' ? colors.bg : undefined}
            />
          </Row>
          <Row
            label="End-of-day reflection"
            sub={`Daily at ${NOTIF_TIME_LABELS.endOfDay} — wrap-up check-in with the coach`}
            disabled={subToggleDisabled}>
            <Switch
              value={notifMaster && notifEndOfDay}
              onValueChange={setNotifEndOfDay}
              disabled={subToggleDisabled}
              trackColor={{ false: colors.bgDeep, true: colors.mint }}
              thumbColor={Platform.OS === 'android' ? colors.bg : undefined}
            />
          </Row>
          {PLATFORM_NOTE ? <Text style={styles.platformNote}>{PLATFORM_NOTE}</Text> : null}
        </Section>

        <Section title="Account">
          <Pressable style={styles.linkRow} onPress={onResetOnboarding}>
            <Text style={styles.linkLabel}>Reset onboarding</Text>
            <Text style={styles.linkSub}>For testing the welcome flow</Text>
          </Pressable>
        </Section>

        <Text style={styles.versionText}>Body Factor · v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({
  label,
  sub,
  disabled,
  children,
}: {
  label: string;
  sub?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.row, disabled && { opacity: 0.45 }]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      <View>{children}</View>
    </View>
  );
}

function UnitsToggle({
  value,
  onChange,
}: {
  value: 'imperial' | 'metric';
  onChange: (v: 'imperial' | 'metric') => void;
}) {
  return (
    <View style={styles.segmentWrap}>
      {(['imperial', 'metric'] as const).map((u) => {
        const active = value === u;
        return (
          <Pressable
            key={u}
            onPress={() => onChange(u)}
            style={[styles.segment, active && styles.segmentActive]}>
            <Text
              style={[styles.segmentText, active && styles.segmentTextActive]}>
              {u === 'imperial' ? 'lbs' : 'kg'}
            </Text>
          </Pressable>
        );
      })}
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
  },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 28,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    color: colors.ink3,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  sectionBody: {
    backgroundColor: colors.cardSolid,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 15,
    color: colors.ink,
  },
  rowSub: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: colors.ink2,
    lineHeight: 17,
  },
  linkRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 2,
  },
  linkLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 15,
    color: colors.ink,
  },
  linkSub: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: colors.ink2,
  },
  platformNote: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    lineHeight: 17,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  versionText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink3,
    textAlign: 'center',
    marginTop: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.bgDeep,
    borderRadius: 999,
    padding: 3,
    marginRight: 16,
    alignSelf: 'center',
  },
  segment: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  segmentActive: {
    backgroundColor: colors.cardStrong,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  segmentText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.ink2,
    letterSpacing: 0.3,
  },
  segmentTextActive: {
    color: colors.ink,
    fontFamily: fonts.sansSemi,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 99,
    backgroundColor: colors.lilacSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.ink,
  },
  profileName: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    color: colors.ink,
  },
  profileEmail: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    color: colors.ink2,
  },
  signOutBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.bgDeep,
  },
  signOutText: {
    fontFamily: fonts.sansMed,
    fontSize: 12,
    color: colors.ink2,
  },
  accountLead: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink2,
    lineHeight: 18,
    marginBottom: 10,
  },
  appleBtn: {
    width: '100%',
    height: 50,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 99,
    marginRight: 4,
  },
});
