import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

export default function LossWarningBanner({ warnings }) {
  if (!warnings || warnings.length === 0) return null;
  return (
    <View style={styles.container}>
      <Ionicons name="warning-outline" size={18} color={colors.lossWarningBorder} style={styles.icon} />
      <View style={styles.content}>
        {warnings.map((w, i) => (
          <Text key={i} style={styles.text}>
            {`Selling at a loss — ${w.cardName} cost $${Number(w.costBasis).toFixed(2)}, selling for $${Number(w.salePrice).toFixed(2)} (−$${(w.costBasis - w.salePrice).toFixed(2)})`}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.lossWarningBg,
    borderWidth: 1,
    borderColor: colors.lossWarningBorder,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  icon: { marginRight: spacing.sm, marginTop: 2 },
  content: { flex: 1 },
  text: { ...typography.caption, color: colors.textPrimary, marginBottom: 2 },
});
