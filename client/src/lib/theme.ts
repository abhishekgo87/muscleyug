export const color = {
  background: '#050B18',
  surface: '#0F1A2E',
  raised: '#1C2A45',
  line: '#263756',
  text: '#FFFFFF',
  muted: '#A0AEC6',
  /** Behind white text. */
  accent: '#2563EB',
  /** Blue that stays readable as text on the dark background. */
  accentText: '#7FB0FF',
  onAccent: '#FFFFFF',
  done: '#3CCB7F',
  warning: '#FFB74A',
  /** The big card on the home screen, from its bright corner to its dark one. */
  hero: ['#123E9C', '#0C2350', '#0F1A2E'] as const,
  heroLabel: '#C4DAFF',
  heroText: '#CBD7EA',
  /** The bright edge of the cards that matter most. */
  edge: '#2F62C4'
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
export const glow = '0px 0px 22px rgba(47, 123, 255, 0.38)';
