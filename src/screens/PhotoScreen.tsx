// Photo log — real camera viewfinder → analyzing orb → AI parsed sheet.
// Camera capture + library import via expo-camera + expo-image-picker.
// AI parsing remains mocked (no backend in scope).

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  ScrollView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Pill } from '../components/Pill';
import {
  FlashIcon,
  ImageIcon,
  RefreshIcon,
  SparkleIcon,
  SparkleFilledIcon,
  XIcon,
} from '../components/icons';
import { useBreath, useFadeIn, useShimmerOpacity } from '../components/animations';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Photo'>;

type Stage = 'viewfinder' | 'analyzing' | 'parsed';

type ParsedItem = {
  name: string;
  cal: number;
  p: number;
  c: number;
  f: number;
  conf: number;
};

const PARSED: ParsedItem[] = [
  { name: 'grilled chicken breast', cal: 230, p: 43, c: 0, f: 5, conf: 0.92 },
  { name: 'jasmine rice', cal: 205, p: 4, c: 45, f: 0.4, conf: 0.88 },
  { name: 'roasted broccoli with olive oil', cal: 95, p: 4, c: 9, f: 6, conf: 0.81 },
  { name: 'sesame seeds (garnish)', cal: 25, p: 1, c: 1, f: 2, conf: 0.62 },
];

export function PhotoScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>('viewfinder');
  const [facing, setFacing] = useState<CameraType>('back');
  const [torch, setTorch] = useState(false);
  const [shotUri, setShotUri] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  const handleAnalyze = () => {
    setStage('analyzing');
    setTimeout(() => setStage('parsed'), 2400);
  };

  const capture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });
      if (photo?.uri) setShotUri(photo.uri);
      handleAnalyze();
    } catch (e) {
      // Fall through to mock if camera errors (e.g. simulator without camera).
      handleAnalyze();
    }
  };

  const pickFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setShotUri(result.assets[0].uri);
      handleAnalyze();
    }
  };

  return (
    <View style={styles.screen}>
      {/* Camera feed (or permission gate) */}
      {permission?.granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          enableTorch={torch}
        />
      ) : (
        <CameraFallback
          status={permission}
          onRequest={requestPermission}
        />
      )}

      <View style={[styles.topBar, { top: insets.top + 6 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.glassRound}>
          <XIcon size={18} color="#fff" strokeWidth={1.8} />
        </Pressable>
        <Pill bg="rgba(255,255,255,0.18)" paddingV={8} paddingH={14}>
          <SparkleIcon size={14} color="#fff" strokeWidth={1.8} />
          <Text style={styles.aiTag}>ai food vision</Text>
        </Pill>
        <Pressable
          onPress={() => setTorch((v) => !v)}
          style={[styles.glassRound, torch && { backgroundColor: 'rgba(255,255,255,0.45)' }]}>
          <FlashIcon size={18} color="#fff" strokeWidth={1.8} />
        </Pressable>
      </View>

      {stage === 'viewfinder' && <Reticle />}
      {stage === 'analyzing' && <AnalyzingOverlay shotUri={shotUri} />}

      {stage === 'parsed' && (
        <ParsedSheet
          shotUri={shotUri}
          insets={insets}
          onRetake={() => {
            setShotUri(null);
            setStage('viewfinder');
          }}
          onConfirm={() => navigation.popToTop()}
        />
      )}

      {stage === 'viewfinder' && (
        <View style={[styles.captureRow, { bottom: insets.bottom + 30 }]}>
          <Pressable onPress={pickFromLibrary} style={styles.glassRound44}>
            <ImageIcon size={20} color="#fff" strokeWidth={1.7} />
          </Pressable>
          <Pressable
            onPress={capture}
            disabled={!permission?.granted}
            style={[styles.shutterOuter, !permission?.granted && { opacity: 0.4 }]}>
            <View style={styles.shutterInner}>
              <LinearGradient
                colors={[colors.lilac, colors.sky]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
              />
            </View>
          </Pressable>
          <Pressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            style={styles.glassRound44}>
            <RefreshIcon size={20} color="#fff" strokeWidth={1.7} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

function CameraFallback({
  status,
  onRequest,
}: {
  status: ReturnType<typeof useCameraPermissions>[0];
  onRequest: () => void;
}) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['#5b463a', '#3a2c25', '#241b18']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.permWrap}>
        <Text style={styles.permTitle}>camera off</Text>
        <Text style={styles.permSub}>
          {status?.canAskAgain === false
            ? 'enable camera in system settings to log meals from photos.'
            : 'Body Factor needs your camera to log meals from photos.'}
        </Text>
        {status?.canAskAgain !== false && (
          <Pressable onPress={onRequest} style={styles.permBtn}>
            <Text style={styles.permBtnText}>enable camera</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function Reticle() {
  return (
    <View style={styles.reticleWrap} pointerEvents="none">
      {(
        [
          { top: 0, left: 0 },
          { top: 0, right: 0 },
          { bottom: 0, left: 0 },
          { bottom: 0, right: 0 },
        ] as const
      ).map((corner, i) => (
        <View
          key={i}
          style={[
            styles.corner,
            {
              borderTopWidth: 'top' in corner ? 2 : 0,
              borderBottomWidth: 'bottom' in corner ? 2 : 0,
              borderLeftWidth: 'left' in corner ? 2 : 0,
              borderRightWidth: 'right' in corner ? 2 : 0,
              ...corner,
            },
          ]}
        />
      ))}
      <Text style={styles.reticleHint}>center your plate in the frame</Text>
    </View>
  );
}

function AnalyzingOverlay({ shotUri }: { shotUri: string | null }) {
  const breath = useBreath();
  const shimmer = useShimmerOpacity();
  return (
    <View style={styles.analyzingOverlay}>
      {shotUri && <Image source={{ uri: shotUri }} style={StyleSheet.absoluteFill} blurRadius={6} />}
      <View style={styles.analyzingScrim} />
      <View style={styles.analyzingInner}>
        <Animated.View style={[styles.analyzingOrb, breath]}>
          <LinearGradient
            colors={[colors.lilac, colors.sky]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: 99 }]}
          />
        </Animated.View>
        <Animated.Text style={[styles.analyzingTitle, { opacity: shimmer }]}>
          looking at your plate…
        </Animated.Text>
        <Text style={styles.analyzingSub}>identifying ingredients · estimating portions</Text>
      </View>
    </View>
  );
}

function ParsedSheet({
  shotUri,
  insets,
  onRetake,
  onConfirm,
}: {
  shotUri: string | null;
  insets: { bottom: number };
  onRetake: () => void;
  onConfirm: () => void;
}) {
  const slide = useRef(new Animated.Value(400)).current;
  useEffect(() => {
    Animated.timing(slide, {
      toValue: 0,
      duration: 360,
      easing: Easing.bezier(0.32, 0.72, 0, 1),
      useNativeDriver: true,
    }).start();
  }, [slide]);

  const total = PARSED.reduce((a, x) => a + x.cal, 0);

  return (
    <Animated.View
      style={[
        styles.parsedSheet,
        { paddingBottom: insets.bottom + 18, transform: [{ translateY: slide }] },
      ]}>
      <View style={styles.handle} />
      <View style={styles.parsedTitleRow}>
        {shotUri && <Image source={{ uri: shotUri }} style={styles.shotThumb} />}
        <View style={{ flex: 1 }}>
          <Text style={styles.parsedTitle}>i see {PARSED.length} things</Text>
          <View style={styles.parsedSubRow}>
            <SparkleFilledIcon size={11} color={colors.lilac} />
            <Text style={styles.parsedSub}>tap to edit · long-press to remove</Text>
          </View>
        </View>
      </View>

      <ScrollView style={{ maxHeight: 320 }}>
        {PARSED.map((item, i) => (
          <ParsedRow key={i} item={item} delay={i * 70} />
        ))}
      </ScrollView>

      <View style={styles.parsedActions}>
        <Pressable onPress={onRetake} style={styles.actionGhost}>
          <Text style={styles.actionGhostText}>retake</Text>
        </Pressable>
        <Pressable onPress={onConfirm} style={styles.actionPrimary}>
          <Text style={styles.actionPrimaryText}>log {total} cal</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

function ParsedRow({ item, delay }: { item: ParsedItem; delay: number }) {
  const fade = useFadeIn(delay);
  return (
    <Animated.View style={[styles.parsedRow, fade]}>
      <View style={styles.parsedRowTop}>
        <Text style={styles.parsedName}>{item.name}</Text>
        <Text style={styles.parsedCal}>
          {item.cal} <Text style={styles.parsedCalUnit}>cal</Text>
        </Text>
      </View>
      <View style={styles.parsedRowBottom}>
        <Text style={styles.parsedMacro}>p {item.p}g</Text>
        <Text style={styles.parsedMacro}>c {item.c}g</Text>
        <Text style={styles.parsedMacro}>f {item.f}g</Text>
        <Text style={[styles.parsedConf, { color: item.conf > 0.85 ? colors.mint : colors.peach }]}>
          {Math.round(item.conf * 100)}% confident
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1a1815',
    overflow: 'hidden',
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  glassRound: {
    width: 40,
    height: 40,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassRound44: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTag: {
    fontFamily: fonts.sansMed,
    fontSize: 13,
    color: '#fff',
  },
  reticleWrap: {
    position: 'absolute',
    top: '22%',
    left: '8%',
    right: '8%',
    height: '52%',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: 'rgba(255,255,255,0.85)',
    borderRadius: 6,
  },
  reticleHint: {
    position: 'absolute',
    bottom: -38,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#fff',
    fontSize: 13,
    opacity: 0.85,
    fontFamily: fonts.sans,
  },
  permWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    gap: 10,
  },
  permTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    color: '#fff',
  },
  permSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 20,
  },
  permBtn: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 99,
  },
  permBtnText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink,
  },
  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  analyzingScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  analyzingInner: {
    alignItems: 'center',
  },
  analyzingOrb: {
    width: 90,
    height: 90,
    borderRadius: 99,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: colors.lilac,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 30,
    elevation: 20,
  },
  analyzingTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 26,
    color: '#fff',
  },
  analyzingSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: '#fff',
    opacity: 0.7,
    marginTop: 6,
  },
  captureRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 30,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 99,
    backgroundColor: '#fff',
    padding: 4,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  shutterInner: {
    flex: 1,
    borderRadius: 99,
    overflow: 'hidden',
  },
  parsedSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
    maxHeight: '78%',
    zIndex: 6,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  parsedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  shotThumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#222',
  },
  parsedTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    color: colors.ink,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  parsedSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  parsedSub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.ink3,
  },
  parsedRow: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  parsedRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  parsedName: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.ink,
    flex: 1,
  },
  parsedCal: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.ink2,
  },
  parsedCalUnit: {
    fontSize: 11,
    color: colors.ink3,
  },
  parsedRowBottom: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  parsedMacro: {
    fontFamily: fonts.mono,
    fontSize: 11.5,
    color: colors.ink3,
  },
  parsedConf: {
    fontFamily: fonts.mono,
    fontSize: 11.5,
    marginLeft: 'auto',
  },
  parsedActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  actionGhost: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
  },
  actionGhostText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.ink2,
  },
  actionPrimary: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 99,
    backgroundColor: colors.ink,
    alignItems: 'center',
  },
  actionPrimaryText: {
    fontFamily: fonts.sansMed,
    fontSize: 14,
    color: colors.bg,
  },
});
