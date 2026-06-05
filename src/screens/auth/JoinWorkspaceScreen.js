import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import ScreenHeader from '../../components/ScreenHeader';
import { colors, spacing, typography } from '../../theme';
import { joinWorkspace } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function JoinWorkspaceScreen({ route }) {
  const { session, loadUserData } = useAuth();
  const [code, setCode] = useState(route?.params?.inviteCode ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleJoin() {
    if (code.trim().length !== 6) return setError('Invite code must be 6 characters.');
    if (!session?.user) return setError('Please sign in before joining a workspace.');
    setLoading(true);
    setError('');
    try {
      const { error: e } = await joinWorkspace(code.trim(), session.user.id);
      if (e) { setError(e.message); setLoading(false); return; }
      await loadUserData(session.user.id);
    } catch (err) {
      setError(err?.message ?? 'Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Join Workspace" />
      <View style={styles.body}>
        <CardInput
          label="Invite Code"
          value={code}
          onChangeText={(v) => setCode(v.toUpperCase())}
          placeholder="RX7K2P"
          autoCapitalize="characters"
          maxLength={6}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="Join" onPress={handleJoin} loading={loading} />
        <Text style={[typography.caption, styles.hint]}>
          Or ask your partner to share an invite link from their workspace settings.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.md },
  error: { ...typography.caption, color: colors.pnlNegative, marginBottom: spacing.sm },
  hint: { marginTop: spacing.md, textAlign: 'center' },
});
