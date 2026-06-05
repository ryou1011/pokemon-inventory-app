import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function CardDetailScreen({ route }) {
  const card = route?.params?.card;
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>{card?.card_name ?? 'Card Detail'}</Text>
      <Text style={typography.caption}>{card?.card_type} · {card?.condition ?? card?.grade}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Card detail — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
