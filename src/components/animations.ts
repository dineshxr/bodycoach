// Reusable animation hooks for Body Factor — fade, shimmer, pulse, breath, wave bars.
// Pure RN Animated (no reanimated dep) so the app runs in Expo Go without prebuild.

import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

export function useFadeIn(delay = 0, distance = 6) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, delay]);
  return { opacity, transform: [{ translateY }] };
}

export function usePulse(period = 1400) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, { toValue: 1.4, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.5, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale, opacity, period]);
  return { transform: [{ scale }], opacity };
}

export function useBreath(period = 3200) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: period / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale, period]);
  return { transform: [{ scale }] };
}

export function useShimmerOpacity() {
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return opacity;
}

// Self-driven wave bars for fallback states (e.g. coach is "speaking" — we don't
// have an output meter so synthesize one).
export function useWaveBars(count: number, active: boolean) {
  const heights = useRef(Array.from({ length: count }).map(() => new Animated.Value(8))).current;
  useEffect(() => {
    if (!active) return;
    const loops = heights.map((h, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 80),
          Animated.timing(h, { toValue: 38, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
          Animated.timing(h, { toValue: 8, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [heights, active]);
  return heights;
}

// Maps a polled mic dB level to a synced array of bar heights with per-bar phase
// offsets so the bars look like a real waveform, not a single column.
//
// `metering` is dBFS (negative; 0 = peak, ~-50 = silence). Pass -160 (or
// undefined) when not metering and the bars settle to 8px.
export function useMeteringBars(
  metering: number | null | undefined,
  count: number,
  active: boolean
) {
  const [heights, setHeights] = useState<number[]>(() => Array.from({ length: count }, () => 8));
  const phaseRef = useRef(0);

  useEffect(() => {
    if (!active) {
      setHeights(Array.from({ length: count }, () => 8));
      return;
    }
    const interval = setInterval(() => {
      phaseRef.current += 1;
      const db = typeof metering === 'number' && isFinite(metering) ? metering : -50;
      // Normalize -50 dBFS .. 0 dBFS → 0..1
      const norm = Math.max(0, Math.min(1, (db + 50) / 50));
      const next = Array.from({ length: count }, (_, i) => {
        const wave = 0.45 + 0.55 * Math.abs(Math.sin(phaseRef.current * 0.55 + i * 0.85));
        return Math.max(8, 8 + 30 * norm * wave);
      });
      setHeights(next);
    }, 80);
    return () => clearInterval(interval);
  }, [metering, count, active]);

  return heights;
}
