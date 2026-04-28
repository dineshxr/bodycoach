// Soft pill — used for chips, badges, glass buttons.

import React from 'react';
import { Pressable, View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  children: React.ReactNode;
  bg?: string;
  paddingV?: number;
  paddingH?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function Pill({
  children,
  bg = colors.cardSubtle,
  paddingV = 8,
  paddingH = 14,
  onPress,
  style,
}: Props) {
  const inner = (
    <View
      style={[
        styles.pill,
        { backgroundColor: bg, paddingVertical: paddingV, paddingHorizontal: paddingH },
        style,
      ]}>
      {children}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    shadowColor: '#28200A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
});
