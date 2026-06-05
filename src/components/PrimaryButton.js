import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function PrimaryButton({ title, onPress, loading = false, variant = 'primary' }) {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[styles.base, isPrimary ? styles.primary : styles.secondary]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color={isPrimary ? colors.primaryButtonText : colors.textPrimary} />
        : <Text style={[styles.text, !isPrimary && styles.secondaryText]}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.primaryButton },
  secondary: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.secondaryButtonBorder,
  },
  text: { ...typography.body, color: colors.primaryButtonText, fontWeight: '600' },
  secondaryText: { color: colors.textPrimary },
});
