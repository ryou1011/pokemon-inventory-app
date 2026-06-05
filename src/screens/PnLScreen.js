import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function PnLScreen() {
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>P&L</Text>
      <Text style={[typography.caption, styles.placeholder]}>P&L summary — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
