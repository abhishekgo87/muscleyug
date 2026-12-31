import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconName } from '@/data/icons';
import { color, font, radius, space } from '@/lib/theme';
import { IconCircle } from './Icon';

type Kind = 'title' | 'heading' | 'body' | 'muted';

export const Txt = ({ kind = 'body', style, ...props }: TextProps & { kind?: Kind }) => (
  <Text {...props} style={[styles.body, styles[kind], style]} />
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

export const Choice = ({ label, hint, icon, selected, onPress }: {
  label: string;
  icon?: IconName;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="radio"
    aria-checked={selected}
    onPress={onPress}
    style={[styles.choice, hint === undefined && styles.chip, selected && (hint === undefined ? styles.chipOn : styles.choiceOn)]}
  >
    {icon && <IconCircle name={icon} size={56} />}
    <View style={hint !== undefined && styles.choiceText}>
      <Txt style={styles.choiceLabel}>{label}</Txt>
      {hint !== undefined && <Txt kind="muted">{hint}</Txt>}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  content: { flexGrow: 1, paddingHorizontal: space.m, gap: space.m, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { backgroundColor: color.surface, borderRadius: radius, padding: space.m, gap: space.s },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s },
  // Devanagari needs taller lines than Latin or its upper marks are cut off.
  body: { color: color.text, fontFamily: font.regular, fontSize: 15, lineHeight: 25 },
  title: { fontFamily: font.bold, fontSize: 26, lineHeight: 40 },
  heading: { fontFamily: font.semibold, fontSize: 18, lineHeight: 29 },
  muted: { fontSize: 14, lineHeight: 23, color: color.muted },
  button: { minHeight: 54, borderRadius: radius, paddingHorizontal: space.m, alignItems: 'center', justifyContent: 'center' },
  buttonMain: { backgroundColor: color.accent },
  buttonSoft: { backgroundColor: color.raised },
  buttonText: { fontFamily: font.semibold, fontSize: 16, textAlign: 'center' },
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
  chip: { minHeight: 48, borderRadius: 24, paddingVertical: 9, backgroundColor: color.raised, borderColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: color.accent, borderColor: color.accent },
  choiceOn: { borderColor: color.accentText },
  choiceText: { flex: 1 },
  choiceLabel: { fontFamily: font.semibold, fontSize: 16 }
});
