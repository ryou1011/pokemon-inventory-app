import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function InventoryScreen({ navigation }) {
  const [tab, setTab] = useState('held');
  return (
    <View style={styles.container}>
      <View style={styles.segmented}>
        {['held', 'history'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.seg, tab === t && styles.segActive]}
            onPress={() => setTab(t)}
          >
            <Text style={tab === t ? styles.segTextActive : styles.segText}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[typography.caption, styles.placeholder]}>
        Inventory — {tab} — TODO
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  segmented: {
    flexDirection: 'row',
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seg: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 7 },
  segActive: { backgroundColor: colors.primaryButton },
  segText: { ...typography.body, color: colors.textSecondary },
  segTextActive: { ...typography.body, color: colors.primaryButtonText, fontWeight: '600' },
  placeholder: { padding: spacing.md },
});
