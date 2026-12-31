export const color = {
  background: '#0A0B0F',
  surface: '#14161B',
  raised: '#22252D',
  line: '#2B2F38',
  text: '#FFFFFF',
  muted: '#A5ABB8',
  /** Behind white text. */
  accent: '#2563EB',
  /** Blue that stays readable as text on the dark background. */
  accentText: '#7FB0FF',
  onAccent: '#FFFFFF',
  done: '#3CCB7F',
  warning: '#FFB74A',
  /** The big card on the home screen, from its bright corner to its dark one. */
  hero: ['#1F3E80', '#181C27', '#14161B'] as const,
  heroLabel: '#B9C6DC',
  heroText: '#CDD2DC',
  /** The bright edge of the cards that matter most. */
  edge: '#3A4150',
  /** The round plate behind an icon. */
  badge: ['#333842', '#15171C'] as const,
  /** Behind an exercise picture, from top to floor. */
  picture: ['#303848', '#171A21'] as const
};

/** One file per weight: Android ignores fontWeight on custom fonts. */
export const font = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold'
};

export const space = { s: 8, m: 16, l: 24 };
export const radius = 18;
/** Blue light around the cards and buttons that matter most. */
export const glow = '0px 0px 16px rgba(47, 123, 255, 0.28)';
