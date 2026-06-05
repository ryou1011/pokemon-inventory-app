import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

export default function OnboardingScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={[typography.h1, styles.title]}>Welcome</Text>
      <Text style={[typography.caption, styles.sub]}>Set up your shared workspace</Text>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CreateWorkspace')}>
        <Ionicons name="add-circle-outline" size={32} color={colors.textPrimary} />
        <Text style={[typography.h3, styles.cardTitle]}>Create a workspace</Text>
        <Text style={typography.caption}>Start a new shared inventory</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('JoinWorkspace')}>
        <Ionicons name="people-outline" size={32} color={colors.textPrimary} />
        <Text style={[typography.h3, styles.cardTitle]}>Join a workspace</Text>
        <Text style={typography.caption}>Enter an invite code from your partner</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, backgroundColor: colors.background, justifyContent: 'center' },
  title: { marginBottom: spacing.xs },
  sub: { marginBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cardTitle: { marginTop: spacing.sm, marginBottom: spacing.xs },
});
