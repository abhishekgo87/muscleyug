import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, space } from '@/lib/theme';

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
        kind === 'link' && { color: color.accent },
        kind === 'danger' && { color: color.danger }
      ]}
    >
      {label}
    </Txt>
  </Pressable>
);

export const Choice = ({ label, hint, selected, onPress }: {
  label: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="radio"
    aria-checked={selected}
    onPress={onPress}
    style={[styles.choice, hint === undefined && styles.chip, selected && styles.choiceOn]}
  >
    <Txt style={[styles.buttonText, selected && { color: color.accent }]}>{label}</Txt>
    {hint !== undefined && <Txt kind="muted">{hint}</Txt>}
  </Pressable>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  content: { flexGrow: 1, paddingHorizontal: space.m, gap: space.m, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { backgroundColor: color.surface, borderRadius: radius, padding: space.m, gap: space.s },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s },
  // Devanagari needs taller lines than Latin or its upper marks are cut off.
  body: { color: color.text, fontSize: 16, lineHeight: 25 },
  title: { fontSize: 27, lineHeight: 40, fontWeight: '700' },
  heading: { fontSize: 19, lineHeight: 29, fontWeight: '700' },
  muted: { fontSize: 15, lineHeight: 23, color: color.muted },
  button: { minHeight: 52, borderRadius: radius, paddingHorizontal: space.m, alignItems: 'center', justifyContent: 'center' },
  buttonMain: { backgroundColor: color.accent },
  buttonSoft: { backgroundColor: color.raised },
  buttonText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  dim: { opacity: 0.6 },
  choice: {
    backgroundColor: color.surface,
    borderRadius: radius,
    borderWidth: 2,
    borderColor: color.surface,
    padding: space.m,
    alignItems: 'flex-start'
  },
  chip: { minHeight: 48, paddingVertical: 9, backgroundColor: color.raised, borderColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  choiceOn: { borderColor: color.accent }
});
