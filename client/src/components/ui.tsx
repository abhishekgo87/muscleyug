import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconName } from '@/data/icons';
import { color, font, glow, radius, space } from '@/lib/theme';
import { IconCircle } from './Icon';

type Kind = 'title' | 'heading' | 'body' | 'muted';

/** Very large phone text settings are followed only as far as the layout can bear. */
const MAX_TEXT_SCALE = 1.3;

export const Txt = ({ kind = 'body', style, ...props }: TextProps & { kind?: Kind }) => (
  <Text maxFontSizeMultiplier={MAX_TEXT_SCALE} {...props} style={[styles.body, styles[kind], style]} />
);

export const Screen = ({ children, top = true }: { children: ReactNode; top?: boolean }) => {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.content,
        { paddingTop: (top ? insets.top : 0) + space.m, paddingBottom: insets.bottom + space.l }
      ]}
    >
      {children}
    </ScrollView>
  );
};

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[styles.card, style]}>{children}</View>
);

/** The one glowing card at the top of a screen. */
export const HeroCard = ({ children }: { children: ReactNode }) => (
  <LinearGradient colors={color.hero} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.hero}>
    {children}
  </LinearGradient>
);

/** The top line of a card: what it is about, with its icon. */
export const CardTitle = ({ icon, title, hint, warn = false }: { icon: IconName; title: string; hint?: string; warn?: boolean }) => (
  <View style={styles.cardTitle}>
    <IconCircle name={icon} size={44} />
    <View style={styles.choiceText}>
      <Txt kind="heading" style={warn && { color: color.warning }}>{title}</Txt>
      {hint !== undefined && <Txt kind="muted">{hint}</Txt>}
    </View>
  </View>
);

export const Row = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[styles.row, style]}>{children}</View>
);

interface ButtonProps {
  label: string;
  onPress: () => void;
  kind?: 'main' | 'soft' | 'link' | 'danger';
  disabled?: boolean;
}

export const Button = ({ label, onPress, kind = 'main', disabled = false }: ButtonProps) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      kind === 'main' && styles.buttonMain,
      kind === 'soft' && styles.buttonSoft,
      (pressed || disabled) && styles.dim
    ]}
  >
    <Txt
      style={[
        styles.buttonText,
        kind === 'main' && { color: color.onAccent },
        kind === 'link' && { color: color.accentText },
        kind === 'danger' && { color: color.accentText }
      ]}
    >
      {label}
    </Txt>
  </Pressable>
);

export const Choice = ({ label, hint, icon, selected, onPress, style }: {
  label: string;
  icon?: IconName;
  hint?: string;
  selected: boolean;
  onPress: () => void;
  style?: ViewStyle;
}) => (
  <Pressable
    accessibilityRole="radio"
    aria-checked={selected}
    onPress={onPress}
    style={[styles.choice, hint === undefined && styles.chip, selected && (hint === undefined ? styles.chipOn : styles.choiceOn), style]}
  >
    {icon && <IconCircle name={icon} size={48} />}
    <View style={hint !== undefined && styles.choiceText}>
      <Txt style={styles.choiceLabel}>{label}</Txt>
      {hint !== undefined && <Txt kind="muted">{hint}</Txt>}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  content: { flexGrow: 1, paddingHorizontal: space.m, gap: space.m, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { backgroundColor: color.surface, borderRadius: radius, padding: space.m, gap: space.s, borderWidth: 1, borderColor: color.line },
  hero: { borderRadius: radius + 6, padding: space.l - 4, gap: space.m, borderWidth: 1, borderColor: color.edge, boxShadow: glow },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: space.m - 4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s },
  // Devanagari needs taller lines than Latin or its upper marks are cut off.
  body: { color: color.text, fontFamily: font.regular, fontSize: 14, lineHeight: 22 },
  title: { fontFamily: font.bold, fontSize: 22, lineHeight: 34 },
  heading: { fontFamily: font.semibold, fontSize: 16, lineHeight: 25 },
  muted: { fontSize: 13, lineHeight: 20, color: color.muted },
  button: { minHeight: 48, borderRadius: radius, paddingHorizontal: space.m, alignItems: 'center', justifyContent: 'center' },
  buttonMain: { backgroundColor: color.accent },
  buttonSoft: { backgroundColor: color.raised },
  buttonText: { fontFamily: font.semibold, fontSize: 15, textAlign: 'center' },
  dim: { opacity: 0.6 },
  choice: {
    backgroundColor: color.surface,
    borderRadius: radius,
    borderWidth: 2,
    borderColor: color.surface,
    padding: space.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  chip: { minHeight: 44, borderRadius: 24, paddingVertical: 9, backgroundColor: color.raised, borderColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: color.accent, borderColor: color.accentText, boxShadow: glow },
  choiceOn: { borderColor: color.accentText },
  choiceText: { flex: 1 },
  choiceLabel: { fontFamily: font.semibold, fontSize: 15 }
});
