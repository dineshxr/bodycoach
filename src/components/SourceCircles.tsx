// Tiny stacked source circles — used in the "N sources" chip on the log.

import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  count?: number;
  ringColors?: string[];
};

export function SourceCircles({
  count = 3,
  ringColors = [colors.rose, colors.peach, colors.sky],
}: Props) {
  return (
    <View style={{ flexDirection: 'row', marginRight: 6 }}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 14,
            height: 14,
            borderRadius: 99,
            backgroundColor: ringColors[i % ringColors.length],
            borderWidth: 1.5,
            borderColor: colors.bg,
            marginLeft: i === 0 ? 0 : -6,
          }}
        />
      ))}
    </View>
  );
}
