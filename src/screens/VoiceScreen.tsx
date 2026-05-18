// AI Coach live voice — full-screen orb that listens, thinks, speaks.
// Real mic recording via expo-audio with live metering driving the orb bars.
// The thinking/speaking response remains scripted (no AI backend).

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import { ChatIcon, RefreshIcon, StopIcon, XIcon } from '../components/icons';
import {
  useBreath,
  useMeteringBars,
  usePulse,
  useShimmerOpacity,
  useWaveBars,
} from '../components/animations';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Voice'>;

type State = 'listening' | 'thinking' | 'speaking';

const RECORDER_OPTS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

export function VoiceScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<State>('listening');
  const [transcript, setTranscript] = useState('logged my chipotle bowl. what should i eat tonight?');
  const [coachLine, setCoachLine] = useState('');
  const [permGranted, setPermGranted] = useState<boolean | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const recorder = useAudioRecorder(RECORDER_OPTS);
  const recorderState = useAudioRecorderState(recorder, 80);

  // Permission + audio session setup, start recording when listening.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (cancelled) return;
      setPermGranted(status.granted);
      if (!status.granted) return;
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: true,
        });
        await recorder.prepareToRecordAsync();
        recorder.record();
      } catch (e) {
        // Swallow — fall back to muted bars.
      }
    })();
    return () => {
      cancelled = true;
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause/resume the recorder as we cycle through demo states.
  useEffect(() => {
    if (!permGranted) return;
    if (state === 'listening' && !recorderState.isRecording) {
      try {
        recorder.record();
      } catch {
        // ignore
      }
    }
    if (state !== 'listening' && recorderState.isRecording) {
      try {
        recorder.pause();
      } catch {
        // ignore
      }
    }
  }, [state, permGranted, recorder, recorderState.isRecording]);

  // Demo state machine — kicks off after we've had a chance to listen briefly.
  // Real AI integration would replace this with transcribe → respond.
  useEffect(() => {
    const seq: Array<{ delay: number; fn: () => void }> = [
      { delay: 2400, fn: () => setState('thinking') },
      {
        delay: 1300,
        fn: () => {
          setState('speaking');
          setCoachLine(
            "based on your bowl — you're solid on carbs and protein for the day. for dinner i'd lean lighter: maybe a salmon plate with greens. you'll land right at goal."
          );
        },
      },
      {
        delay: 5800,
        fn: () => {
          setState('listening');
          setTranscript('perfect. set a reminder?');
          setCoachLine('');
        },
      },
      { delay: 1800, fn: () => setState('thinking') },
      {
        delay: 1100,
        fn: () => {
          setState('speaking');
          setCoachLine("done. i'll ping you at 6:30 with a couple options.");
        },
      },
    ];
    let acc = 0;
    const timers = seq.map((s) => {
      acc += s.delay;
      return setTimeout(s.fn, acc);
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  // Local 1Hz timer for the "live · 0:42" pill.
  useEffect(() => {
    const t = setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const stateColor =
    state === 'listening' ? colors.mint : state === 'thinking' ? colors.lilac : colors.sky;

  const close = () => {
    try {
      recorder.stop();
    } catch {
      // ignore
    }
    navigation.goBack();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <LinearGradient
        colors={['#F2E5F4', colors.bg]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topBar}>
        <Pill bg={colors.cardSubtle} paddingV={7} paddingH={12}>
          <PulseDot color={colors.mint} />
          <Text style={styles.liveText}>live · {fmtTime(elapsed)}</Text>
        </Pill>
        <Pressable onPress={close} style={styles.closeBtn}>
          <XIcon size={18} color={colors.ink} strokeWidth={1.8} />
        </Pressable>
      </View>

      <View style={styles.center}>
        <Orb
          state={state}
          metering={recorderState.metering}
          micActive={!!permGranted && state === 'listening'}
        />
        <Text style={[styles.stateLabel, { color: stateColor }]}>{state}</Text>

        <View style={styles.captionWrap}>
          {permGranted === false ? (
            <PermissionPrompt
              onRequest={async () => {
                const status = await AudioModule.requestRecordingPermissionsAsync();
                setPermGranted(status.granted);
                if (status.granted) {
                  try {
                    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
                    await recorder.prepareToRecordAsync();
                    recorder.record();
                  } catch {
                    // ignore
                  }
                } else if (!status.canAskAgain) {
                  Alert.alert(
                    'Microphone off',
                    'Enable the microphone in system settings to talk to your coach.'
                  );
                }
              }}
            />
          ) : state === 'listening' ? (
            <Text style={styles.serifLine}>"{transcript}"</Text>
          ) : state === 'thinking' ? (
            <ShimmerLine>checking your day so far…</ShimmerLine>
          ) : (
            <Text style={styles.serifSpeak}>{coachLine}</Text>
          )}
        </View>
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + 30 }]}>
        <ControlBtn icon={<RefreshIcon size={20} color={colors.ink2} />} label="restart" />
        <Pressable onPress={close} style={styles.stopBtn}>
          <StopIcon size={26} color={colors.bg} strokeWidth={1.8} />
        </Pressable>
        <ControlBtn icon={<ChatIcon size={20} color={colors.ink2} />} label="text" />
      </View>
    </View>
  );
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

function PermissionPrompt({ onRequest }: { onRequest: () => void }) {
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Text style={styles.serifLine}>your mic is off</Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.ink3, textAlign: 'center' }}>
        Body Factor needs your microphone to talk with you.
      </Text>
      <Pressable onPress={onRequest} style={styles.permBtn}>
        <Text style={styles.permBtnText}>enable mic</Text>
      </Pressable>
    </View>
  );
}

function PulseDot({ color }: { color: string }) {
  const p = usePulse();
  return <Animated.View style={[{ width: 6, height: 6, borderRadius: 99, backgroundColor: color }, p]} />;
}

function ShimmerLine({ children }: { children: React.ReactNode }) {
  const opacity = useShimmerOpacity();
  return <Animated.Text style={[styles.serifShimmer, { opacity }]}>{children}</Animated.Text>;
}

function ControlBtn({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View style={styles.controlBtn}>
      <View style={styles.controlIcon}>{icon}</View>
      <Text style={styles.controlLabel}>{label}</Text>
    </View>
  );
}

function Orb({
  state,
  metering,
  micActive,
}: {
  state: State;
  metering: number | null | undefined;
  micActive: boolean;
}) {
  const breath = useBreath();
  const breath2 = useBreath(3400);
  const speakingBars = useWaveBars(5, state === 'speaking');
  const listeningBars = useMeteringBars(metering, 7, micActive);

  return (
    <View style={styles.orbWrap}>
      <Animated.View style={[styles.halo1, breath]}>
        <LinearGradient
          colors={[colors.lilacSoft, 'transparent']}
          start={{ x: 0.3, y: 0.3 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 999 }]}
        />
      </Animated.View>
      <Animated.View style={[styles.halo2, breath2]}>
        <LinearGradient
          colors={[colors.skySoft, 'transparent']}
          start={{ x: 0.7, y: 0.6 }}
          end={{ x: 0, y: 0 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 999 }]}
        />
      </Animated.View>

      <Animated.View style={[styles.orbCore, breath]}>
        <LinearGradient
          colors={[colors.lilac, colors.sky, colors.mint]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
        />
        <View style={styles.orbHighlight} />
        <View style={styles.barsRow}>
          {state === 'listening'
            ? listeningBars.map((h, i) => (
                <View
                  key={`m${i}`}
                  style={{
                    width: 4,
                    borderRadius: 99,
                    backgroundColor: 'rgba(255,255,255,0.85)',
                    height: h,
                  }}
                />
              ))
            : state === 'speaking'
            ? speakingBars.map((h, i) => (
                <Animated.View
                  key={`s${i}`}
                  style={{
                    width: 4,
                    borderRadius: 99,
                    backgroundColor: 'rgba(255,255,255,0.85)',
                    height: h,
                  }}
                />
              ))
            : null}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.ink2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.cardSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbWrap: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo1: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: 999,
    overflow: 'hidden',
    opacity: 0.9,
  },
  halo2: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 999,
    overflow: 'hidden',
    opacity: 0.8,
  },
  orbCore: {
    width: 132,
    height: 132,
    borderRadius: 99,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.lilac,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 12,
  },
  orbHighlight: {
    position: 'absolute',
    top: 16,
    left: 22,
    width: 50,
    height: 26,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stateLabel: {
    marginTop: 36,
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  captionWrap: {
    marginTop: 18,
    paddingHorizontal: 36,
    maxWidth: 360,
    alignItems: 'center',
  },
  serifLine: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    lineHeight: 30,
    color: colors.ink,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  serifShimmer: {
    fontFamily: fonts.serifItalic,
    fontSize: 22,
    color: colors.lilac,
    textAlign: 'center',
  },
  serifSpeak: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.ink,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  permBtn: {
    marginTop: 12,
    backgroundColor: colors.ink,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 99,
  },
  permBtnText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.bg,
  },
  controls: {
    paddingHorizontal: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlBtn: {
    alignItems: 'center',
    gap: 6,
  },
  controlIcon: {
    width: 52,
    height: 52,
    borderRadius: 99,
    backgroundColor: colors.cardSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  controlLabel: {
    fontFamily: fonts.sansMed,
    fontSize: 11,
    color: colors.ink3,
  },
  stopBtn: {
    width: 76,
    height: 76,
    borderRadius: 99,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 6,
  },
});
