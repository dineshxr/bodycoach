// Primary Continue-style button used across onboarding.
// Two visual styles match the Brilliant-inspired references:
//   "filled"   — solid mint, used on the welcome screen
//   "dark"     — solid ink, used on path-intro / question screens
// Disabled state dims to a soft hairline.

import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

type Variant = 'filled' | 'dark';

type Props = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: Variant;
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  variant = 'filled',
  trailing,
  style,
}: Props) {
  const isDark = variant === 'dark';
  const bg = disabled
    ? colors.bgDeep
    : isDark
    ? colors.ink
    : colors.mint;
  const ink = disabled
    ? colors.ink3
    : isDark
    ? colors.bg
    : colors.ink;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: pressed && !disabled ? 0.92 : 1, transform: [{ scale: pressed && !disabled ? 0.985 : 1 }] },
        style,
      ]}>
      <View style={styles.inner}>
        <Text style={[styles.label, { color: ink }]}>{label}</Text>
        {trailing && <View style={styles.trailing}>{trailing}</View>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontFamily: fonts.sansSemi,
    fontSize: 16,
    letterSpacing: 0.1,
  },
  trailing: {
    marginLeft: 4,
  },
});
