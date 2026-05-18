// Body Factor palette — warm pastels, mapped from the prototype's oklch tokens to
// hex/rgba so React Native StyleSheet accepts them.

export const colors = {
  // Surfaces
  bg: '#FAF5EB',
  bgElev: '#FCF9F2',
  bgDeep: '#F0E7D8',

  // Ink
  ink: '#2A2620',
  ink2: '#6F6A60',
  ink3: '#A39E92',
  ink4: '#CEC8BD',

  // Pastel accents
  lilac: '#B49ADB',
  lilacSoft: '#EBE1F4',
  mint: '#88CCB7',
  mintSoft: '#D9EEE7',
  peach: '#EEAF88',
  peachSoft: '#F6DCCC',
  sky: '#91C5DC',
  skySoft: '#D4E5ED',
  rose: '#EFA8A8',
  roseSoft: '#F3DBDA',

  // Translucent surfaces (glass)
  cardSolid: 'rgba(255,255,255,0.92)',
  cardSubtle: 'rgba(255,255,255,0.85)',
  cardStrong: 'rgba(255,255,255,0.96)',

  // Hairlines / dividers
  hairline: 'rgba(0,0,0,0.05)',
  hairlineStrong: 'rgba(0,0,0,0.08)',

  // Pure
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const macroColors = {
  cal: colors.peach,
  protein: colors.mint,
  carbs: colors.sky,
  fat: colors.rose,
} as const;
