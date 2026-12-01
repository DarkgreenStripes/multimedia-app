import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import { Colors, Radius, Spacing } from '../constants/theme';

export function usePalette() {
  const scheme = useColorScheme();
  return { colors: Colors[scheme === 'dark' ? 'dark' : 'light'], dark: scheme === 'dark' };
}

export function Screen({ title, subtitle, children }) {
  const { colors } = usePalette();
  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
      {children}
    </ScrollView>
  );
}

export function Section({ title, caption, children }) {
  const { colors } = usePalette();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {title ? <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text> : null}
      {caption ? (
        <Text style={[styles.caption, { color: colors.textMuted }]}>{caption}</Text>
      ) : null}
      {children}
    </View>
  );
}

export function Button({ label, onPress, disabled, loading, tone = 'primary' }) {
  const { colors } = usePalette();
  const background =
    tone === 'secondary'
      ? colors.surfaceAlt
      : tone === 'danger'
        ? colors.dangerBg
        : colors.primary;
  const foreground =
    tone === 'secondary'
      ? colors.text
      : tone === 'danger'
        ? colors.danger
        : colors.primaryText;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}>
      {loading ? (
        <ActivityIndicator color={foreground} size="small" />
      ) : (
        <Text style={[styles.buttonLabel, { color: foreground }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function ButtonRow({ children }) {
  return <View style={styles.buttonRow}>{children}</View>;
}

export function StatusMessage({ tone = 'info', children }) {
  const { colors } = usePalette();
  const palette = {
    info: [colors.infoBg, colors.primary],
    success: [colors.successBg, colors.success],
    warning: [colors.warningBg, colors.warning],
    error: [colors.dangerBg, colors.danger],
  }[tone];

  return (
    <View style={[styles.status, { backgroundColor: palette[0] }]}>
      <Text style={[styles.statusText, { color: palette[1] }]}>{children}</Text>
    </View>
  );
}

export function InfoRow({ label, value, mono }) {
  const { colors } = usePalette();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text
        numberOfLines={2}
        style={[
          styles.infoValue,
          { color: colors.text },
          mono && styles.mono,
        ]}>
        {value ?? '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.lg },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, marginTop: -Spacing.sm },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  caption: { fontSize: 13, lineHeight: 18, marginTop: -Spacing.sm },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  button: {
    minHeight: 44,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: { fontSize: 14, fontWeight: '700' },
  status: { borderRadius: Radius.sm, padding: Spacing.md },
  statusText: { fontSize: 13, lineHeight: 19 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  infoLabel: { fontSize: 13, minWidth: 88 },
  infoValue: { fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
  mono: { fontFamily: 'monospace', fontSize: 11 },
});
