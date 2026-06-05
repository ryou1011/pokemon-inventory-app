import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CardInput from './CardInput';
import { colors, spacing, typography } from '../theme';

export default function CardEntryBlock({ card, onChange, onRemove, showRemove }) {
  const isSlab = card.cardType === 'slab';

  return (
    <View style={styles.container}>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typePill, !isSlab && styles.typePillActive]}
          onPress={() => onChange({ ...card, cardType: 'single' })}
        >
          <Text style={!isSlab ? styles.typePillTextActive : styles.typePillText}>Single</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typePill, isSlab && styles.typePillActive]}
          onPress={() => onChange({ ...card, cardType: 'slab' })}
        >
          <Text style={isSlab ? styles.typePillTextActive : styles.typePillText}>Slab</Text>
        </TouchableOpacity>
        {showRemove && (
          <TouchableOpacity onPress={onRemove} style={styles.trash}>
            <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <CardInput
        label="Card Name + Number"
        value={card.cardName}
        onChangeText={(v) => onChange({ ...card, cardName: v })}
        placeholder="e.g. Charizard 91"
      />
      {!isSlab && (
        <CardInput
          label="Condition"
          value={card.condition}
          onChangeText={(v) => onChange({ ...card, condition: v })}
          placeholder="e.g. Near Mint"
        />
      )}
      {isSlab && (
        <CardInput
          label="Grade"
          value={card.grade}
          onChangeText={(v) => onChange({ ...card, grade: v })}
          placeholder="e.g. PSA 10"
        />
      )}
      <CardInput
        label="Price"
        value={card.price}
        onChangeText={(v) => onChange({ ...card, price: v })}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeRow: { flexDirection: 'row', marginBottom: spacing.sm, alignItems: 'center' },
  typePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  typePillActive: { backgroundColor: colors.primaryButton, borderColor: colors.primaryButton },
  typePillText: { ...typography.caption, color: colors.textSecondary },
  typePillTextActive: { ...typography.caption, color: colors.primaryButtonText, fontWeight: '600' },
  trash: { marginLeft: 'auto', padding: spacing.xs },
});
