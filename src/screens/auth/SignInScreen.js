import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';
import { signIn, signUp } from '../../lib/supabase';

export default function SignInScreen() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    setLoading(true);
    try {
      const fn = mode === 'signin' ? signIn : signUp;
      const { error: e } = await fn(email, password);
      if (e) setError(e.message);
    } catch (err) {
      setError(err?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={typography.h1}>Card Tracker</Text>
        <Text style={[typography.caption, styles.tagline]}>Shared Pokémon card inventory</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <CardInput label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
        <CardInput label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
        <PrimaryButton title={mode === 'signin' ? 'Sign In' : 'Create Account'} onPress={handleSubmit} loading={loading} />
        <PrimaryButton
          title={mode === 'signin' ? 'Create account' : 'Back to Sign In'}
          onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          variant="secondary"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: spacing.xl, justifyContent: 'center' },
  tagline: { marginBottom: spacing.xl, marginTop: spacing.xs },
  error: { ...typography.caption, color: colors.pnlNegative, marginBottom: spacing.md },
});
