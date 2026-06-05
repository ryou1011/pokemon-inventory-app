import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import LossWarningBanner from '../../components/LossWarningBanner';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function ReviewScreen({ navigation, route }) {
  const { type, photoUri, inCards = [], outCards = [], cashReceived, cashPaid } = route.params ?? {};

  function handleSave() {
    navigation.popToTop();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[typography.caption, styles.step]}>Step 3 of 3 — Review</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{type?.toUpperCase()}</Text>
      </View>
      <LossWarningBanner warnings={[]} />
      <Text style={[typography.caption, styles.placeholder]}>Review details — TODO</Text>
      <PrimaryButton title="Save Transaction" onPress={handleSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  step: { marginBottom: spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.tradeBadge,
    borderRadius: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.md,
  },
  badgeText: { color: colors.primaryButtonText, ...typography.caption, fontWeight: '700' },
  placeholder: { marginTop: spacing.md, marginBottom: spacing.lg },
});
