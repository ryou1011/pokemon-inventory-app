import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import ScreenHeader from '../../components/ScreenHeader';
import { colors, spacing, typography } from '../../theme';
import { createWorkspace } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function CreateWorkspaceScreen() {
  const { session, loadUserData } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!name.trim()) return setError('Please enter a workspace name.');
    if (!session?.user) return setError('Please sign in before creating a workspace.');
    setLoading(true);
    setError('');
    try {
      const { error: e } = await createWorkspace(name.trim(), session.user.id);
      if (e) { setError(e.message); setLoading(false); return; }
      await loadUserData(session.user.id);
    } catch (err) {
      setError(err?.message ?? 'Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Create Workspace" />
      <View style={styles.body}>
        <CardInput label="Workspace Name" value={name} onChangeText={setName} placeholder="e.g. Ryan's Shop" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Create" onPress={handleCreate} loading={loading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.md },
  error: { ...typography.caption, color: colors.pnlNegative, marginBottom: spacing.sm },
});
