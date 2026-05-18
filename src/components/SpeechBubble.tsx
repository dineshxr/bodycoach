// Soft speech bubble used by the coach mascot during onboarding.
// Tail can point at the avatar (down-left or up-left).

import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

type Props = {
  children: React.ReactNode;
  tail?: 'down-left' | 'up-left' | 'down' | 'none';
  bg?: string;
  ink?: string;
  style?: StyleProp<ViewStyle>;
  paddingV?: number;
  paddingH?: number;
};

const PASTEL_YELLOW = '#F6F1B8';
const PASTEL_YELLOW_BORDER = '#E6DD8C';

export function SpeechBubble({
  children,
  tail = 'down-left',
  bg = PASTEL_YELLOW,
  ink = colors.ink,
  style,
  paddingV = 12,
  paddingH = 16,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: bg,
            borderColor: PASTEL_YELLOW_BORDER,
            paddingVertical: paddingV,
            paddingHorizontal: paddingH,
          },
        ]}>
        {typeof children === 'string' ? (
          <Text style={[styles.text, { color: ink }]}>{children}</Text>
        ) : (
          children
        )}
      </View>
      {tail !== 'none' && (
        <View
          style={[
            styles.tailWrap,
            tail === 'down-left' && styles.tailDownLeft,
            tail === 'up-left' && styles.tailUpLeft,
            tail === 'down' && styles.tailDown,
          ]}>
          <View
            style={[
              styles.tail,
              { backgroundColor: bg, borderColor: PASTEL_YELLOW_BORDER },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 18,
    borderWidth: 1,
  },
  text: {
    fontFamily: fonts.sansMed,
    fontSize: 15,
    lineHeight: 20,
  },
  tailWrap: {
    position: 'absolute',
  },
  tail: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  tailDownLeft: {
    bottom: -7,
    left: 22,
  },
  tailUpLeft: {
    top: -7,
    left: 22,
  },
  tailDown: {
    bottom: -7,
    alignSelf: 'center',
  },
});
