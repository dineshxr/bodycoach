// Thin progress bar used at the top of onboarding question screens.
// Animates from a previous fraction to the current one when `value` changes.

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, ViewStyle, StyleProp } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  value: number; // 0..1
  style?: StyleProp<ViewStyle>;
  trackColor?: string;
  fillColor?: string;
};

export function ProgressBar({
  value,
  style,
  trackColor = colors.bgDeep,
  fillColor = colors.mint,
}: Props) {
  const w = useRef(new Animated.Value(value)).current;
  useEffect(() => {
    Animated.timing(w, {
      toValue: Math.max(0, Math.min(1, value)),
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, w]);

  const widthInterpolated = w.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.track, { backgroundColor: trackColor }, style]}>
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: fillColor, width: widthInterpolated },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
