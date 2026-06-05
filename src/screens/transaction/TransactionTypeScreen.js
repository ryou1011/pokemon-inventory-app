import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

const TYPES = [
  { key: 'buy', icon: 'cart-outline', label: 'Buy', description: 'Log cards you purchased' },
  { key: 'sell', icon: 'cash-outline', label: 'Sell', description: 'Log cards you sold' },
  { key: 'trade', icon: 'swap-horizontal-outline', label: 'Trade', description: 'Log a card trade' },
];

export default function TransactionTypeScreen({ navigation }) {
  function handleSelect(type) {
    navigation.navigate('Photo', { type });
  }
  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Log a Transaction</Text>
      {TYPES.map((t) => (
        <TouchableOpacity key={t.key} style={styles.card} onPress={() => handleSelect(t.key)}>
          <Ionicons name={t.icon} size={28} color={colors.textPrimary} style={styles.icon} />
          <View style={styles.cardText}>
            <Text style={typography.h3}>{t.label}</Text>
            <Text style={typography.caption}>{t.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  title: { marginBottom: spacing.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  icon: { marginRight: spacing.md },
  cardText: { flex: 1 },
});
