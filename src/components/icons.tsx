// Hand-rolled minimal stroke icons (react-native-svg).
// Each accepts { size, color, strokeWidth, filled? }.

import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
};

const baseProps = (size = 22, color = '#000', strokeWidth = 1.6) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  stroke: color,
  strokeWidth,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const FlameIcon = ({ size, color = '#000', strokeWidth, filled }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path
      d="M12 2.5c.8 2.5 3.5 4 3.5 7a3.5 3.5 0 0 1-7 0c0-1 .3-1.7.8-2.4-1.6 1.5-2.8 3.6-2.8 6 0 3.6 2.9 6.4 6.5 6.4s6.5-2.8 6.5-6.4c0-5.2-4.5-7.6-7.5-10.6Z"
      fill={filled ? color : 'none'}
    />
  </Svg>
);

export const SettingsIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
  </Svg>
);

export const PlusIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);

export const CameraIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
    <Circle cx="12" cy="13" r="3.5" />
  </Svg>
);

export const SearchIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Circle cx="11" cy="11" r="7" />
    <Path d="m20 20-3.5-3.5" />
  </Svg>
);

export const BarcodeIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M4 6v12M7 6v12M10 6v12M13 6v12M16 6v12M19 6v12" />
  </Svg>
);

export const MicIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Rect x="9" y="3" width="6" height="11" rx="3" />
    <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Svg>
);

export const SparkleIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.5 5.5l2.5 2.5M16 16l2.5 2.5M5.5 18.5 8 16M16 8l2.5-2.5" />
  </Svg>
);

export const SparkleFilledIcon = ({ size = 22, color = '#000' }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2 13.6 8.4 20 10 13.6 11.6 12 18 10.4 11.6 4 10 10.4 8.4 12 2Z" />
    <Path d="M19 14 19.7 16.3 22 17 19.7 17.7 19 20 18.3 17.7 16 17 18.3 16.3 19 14Z" opacity={0.7} />
  </Svg>
);

export const ChatIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M21 12a8 8 0 0 1-12 7l-5 1 1-4.5A8 8 0 1 1 21 12Z" />
  </Svg>
);

export const ChevronLeftIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="m15 6-6 6 6 6" />
  </Svg>
);

export const ChevronRightIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="m9 6 6 6-6 6" />
  </Svg>
);

export const XIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const CheckIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="m4 12 5 5L20 6" />
  </Svg>
);

export const SendIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="m4 12 16-8-7 16-2-7-7-1Z" />
  </Svg>
);

export const WaveformIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 11v2" />
  </Svg>
);

export const ImageIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Rect x="3" y="3" width="18" height="18" rx="2" />
    <Circle cx="8.5" cy="8.5" r="1.5" />
    <Path d="m21 15-5-5L5 21" />
  </Svg>
);

export const FlashIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
  </Svg>
);

export const StopIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Rect x="6" y="6" width="12" height="12" rx="2" fill={color} />
  </Svg>
);

export const TrashIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </Svg>
);

export const MinusIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M5 12h14" />
  </Svg>
);

export const RefreshIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
  </Svg>
);

export const ChartIcon = ({ size, color = '#000', strokeWidth }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M4 19V10" />
    <Path d="M10 19V5" />
    <Path d="M16 19v-7" />
    <Path d="M22 19H2" />
  </Svg>
);

export const DumbbellIcon = ({ size, color = '#000', strokeWidth = 1.6 }: IconProps) => (
  <Svg {...baseProps(size, color, strokeWidth)}>
    <Path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" />
  </Svg>
);
