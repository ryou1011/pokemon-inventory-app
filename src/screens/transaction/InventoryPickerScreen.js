import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function InventoryPickerScreen({ navigation, route }) {
  const { type, photoUri, inCards, cashReceived } = route.params ?? {};
  const isTrade = type === 'trade';

  function handleNext(outCards = []) {
    navigation.navigate('Review', { type, photoUri, inCards, outCards, cashReceived });
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.step]}>Step 2 of 3 — Cards</Text>
      <Text style={typography.h3}>
        {isTrade ? 'Cards You Gave' : 'Cards Being Sold'}
      </Text>
      {isTrade && (
        <View style={styles.directionPill}>
          <Text style={styles.directionText}>Given away (out)</Text>
        </View>
      )}
      <Text style={[typography.caption, styles.placeholder]}>Inventory picker — TODO</Text>
      <PrimaryButton title="Review →" onPress={() => handleNext()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  step: { marginBottom: spacing.sm },
  directionPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.buyBadge,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginVertical: spacing.sm,
  },
  directionText: { color: colors.primaryButtonText, ...typography.caption, fontWeight: '600' },
  placeholder: { marginTop: spacing.md, flex: 1 },
});
