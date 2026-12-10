import React from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";
import { theme } from "@/constants/theme";

export function Heading({ eyebrow, title, subtitle }: {
  eyebrow?: string; title: string; subtitle?: string;
}) {
  return <View style={{ gap: 5 }}>
    {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>}
    <Text style={styles.heading}>{title}</Text>
    {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
  </View>;
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
export function Button({ title, onPress, secondary = false }: {
  title: string; onPress: () => void; secondary?: boolean;
}) {
  return <Pressable onPress={onPress} style={({ pressed }) => [
    styles.button, secondary && styles.buttonSecondary, pressed && { opacity: 0.78 },
  ]}>
    <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{title}</Text>
  </Pressable>;
}
export function Field(props: TextInputProps & { label: string }) {
  const { label, ...inputProps } = props;
  return <View style={{ gap: 7 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholderTextColor={theme.colors.muted}
      style={[styles.input, inputProps.multiline && { minHeight: 110, textAlignVertical: "top" }]}
      {...inputProps}
    />
  </View>;
}
export function Pill({ label, selected, onPress }: {
  label: string; selected: boolean; onPress: () => void;
}) {
  return <Pressable onPress={onPress} style={[styles.pill, selected && styles.pillSelected]}>
    <Text style={[styles.pillText, selected && { color: theme.colors.white }]}>{label}</Text>
  </Pressable>;
}
export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}
const styles = StyleSheet.create({
  eyebrow: { color: theme.colors.gold, fontSize: 10, fontWeight: "800", letterSpacing: 2 },
  heading: { color: theme.colors.wine, fontSize: 28, fontWeight: "700", letterSpacing: -0.8 },
  subtitle: { color: theme.colors.muted, fontSize: 14, lineHeight: 21 },
  card: { backgroundColor: theme.colors.paper, borderRadius: 22, padding: 18, gap: 12, borderWidth: 1, borderColor: theme.colors.line },
  button: { backgroundColor: theme.colors.wine, paddingVertical: 15, paddingHorizontal: 18, borderRadius: 15, alignItems: "center" },
  buttonSecondary: { backgroundColor: theme.colors.roseLight, borderWidth: 1, borderColor: theme.colors.rose },
  buttonText: { color: theme.colors.white, fontSize: 14, fontWeight: "700" },
  buttonTextSecondary: { color: theme.colors.wine },
  label: { color: theme.colors.wine, fontSize: 13, fontWeight: "700" },
  input: { backgroundColor: theme.colors.paper, borderColor: theme.colors.line, borderWidth: 1, borderRadius: 13, padding: 13, color: theme.colors.ink, fontSize: 15 },
  pill: { borderRadius: 30, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: theme.colors.roseLight, borderWidth: 1, borderColor: theme.colors.rose },
  pillSelected: { backgroundColor: theme.colors.wine, borderColor: theme.colors.wine },
  pillText: { color: theme.colors.wine, fontSize: 12, fontWeight: "600" },
});
