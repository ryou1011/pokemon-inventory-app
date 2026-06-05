import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, typography } from '../theme';
import { signOut } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function SettingsScreen() {
  const { profile, workspace } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>Settings</Text>
      <Text style={typography.caption}>{profile?.display_name ?? profile?.email}</Text>
      <Text style={typography.caption}>{workspace?.name}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Settings — TODO</Text>
      <PrimaryButton title="Sign Out" onPress={signOut} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm, marginBottom: spacing.xl },
});
