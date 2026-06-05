import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function TransactionDetailScreen({ route }) {
  const transactionId = route?.params?.transactionId;
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>Transaction Detail</Text>
      <Text style={typography.caption}>{transactionId}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Transaction detail — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
