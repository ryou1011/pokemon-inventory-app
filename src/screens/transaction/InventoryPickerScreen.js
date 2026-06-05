import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import { getInventory } from '../../lib/supabase';
import { colors, spacing, typography } from '../../theme';

// Stable identity for a held-card row (the inventory view has no id of its own).
const rowKey = (c) => `${c.card_type}|${c.card_name}|${c.condition ?? ''}|${c.grade ?? ''}`;

export default function InventoryPickerScreen({ navigation, route }) {
  const { type, photoUri, inCards, cashReceived } = route.params ?? {};
  const isTrade = type === 'trade';
  const { workspace } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inventory, setInventory] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState({}); // rowKey -> { card, price }
  const [cashPaid, setCashPaid] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      if (!workspace?.id) {
        setError('No workspace found.');
        setLoading(false);
        return;
      }
      const { data, error: e } = await getInventory(workspace.id);
      if (!active) return;
      if (e) setError(e.message);
      else setInventory(data ?? []);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [workspace?.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inventory;
    return inventory.filter((c) => (c.card_name ?? '').toLowerCase().includes(q));
  }, [inventory, query]);

  const singles = filtered.filter((c) => c.card_type === 'single');
  const slabs = filtered.filter((c) => c.card_type === 'slab');

  function toggle(card) {
    const key = rowKey(card);
    setSelected((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = { card, price: '' };
      return next;
    });
  }
  function setPrice(key, price) {
    setSelected((prev) => ({ ...prev, [key]: { ...prev[key], price } }));
  }

  const selectedList = Object.values(selected);
  const canReview = selectedList.length > 0 && selectedList.every((s) => Number(s.price) > 0);

  function handleReview() {
    if (!canReview) return;
    const outCards = selectedList.map(({ card, price }) => ({
      cardName: card.card_name,
      cardType: card.card_type,
      condition: card.condition,
      grade: card.grade,
      price,
      costBasis: card.avg_cost_basis,
    }));
    navigation.navigate('Review', { type, photoUri, inCards, outCards, cashReceived, cashPaid });
  }

  function renderRow(card) {
    const key = rowKey(card);
    const sel = selected[key];
    return (
      <View key={key} style={styles.row}>
        <TouchableOpacity style={styles.rowHead} onPress={() => toggle(card)} activeOpacity={0.7}>
          <Ionicons
            name={sel ? 'checkbox' : 'square-outline'}
            size={22}
            color={sel ? colors.primaryButton : colors.muted}
            style={styles.check}
          />
          <View style={styles.rowText}>
            <Text style={typography.body}>{card.card_name}</Text>
            <Text style={typography.caption}>
              {(card.condition || card.grade || '—')} · qty {card.qty_held} · cost ${Number(card.avg_cost_basis || 0).toFixed(2)}
            </Text>
          </View>
        </TouchableOpacity>
        {sel && (
          <CardInput
            label={isTrade ? 'Trade value' : 'Sale price'}
            value={sel.price}
            onChangeText={(v) => setPrice(key, v)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        )}
      </View>
    );
  }

  function renderSection(title, cards) {
    if (cards.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {cards.map(renderRow)}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[typography.caption, styles.step]}>Step 2 of 3 — Cards</Text>
        <Text style={typography.h3}>{isTrade ? 'Cards You Gave' : 'Cards Being Sold'}</Text>
        {isTrade && (
          <View style={styles.directionPill}>
            <Text style={styles.directionText}>Given away (out)</Text>
          </View>
        )}

        {loading ? (
          <ActivityIndicator style={styles.spinner} color={colors.primaryButton} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : inventory.length === 0 ? (
          <Text style={[typography.caption, styles.placeholder]}>
            No cards in inventory yet. Log a Buy first.
          </Text>
        ) : (
          <>
            <TextInput
              style={styles.search}
              value={query}
              onChangeText={setQuery}
              placeholder="Search cards…"
              placeholderTextColor={colors.muted}
              autoCorrect={false}
            />
            {filtered.length === 0 ? (
              <Text style={[typography.caption, styles.placeholder]}>No cards match “{query}”.</Text>
            ) : (
              <>
                {renderSection('Singles', singles)}
                {renderSection('Slabs', slabs)}
              </>
            )}
          </>
        )}

        {isTrade && !loading && !error && (
          <CardInput
            label="Cash Paid (optional)"
            value={cashPaid}
            onChangeText={setCashPaid}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!canReview && inventory.length > 0 && (
          <Text style={[typography.caption, styles.hint]}>
            {selectedList.length === 0
              ? 'Select at least one card to continue.'
              : 'Enter a price for each selected card.'}
          </Text>
        )}
        <PrimaryButton title="Review →" onPress={handleReview} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.lg },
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
  spinner: { marginTop: spacing.xl },
  error: { ...typography.caption, color: colors.pnlNegative, marginTop: spacing.md },
  placeholder: { marginTop: spacing.md },
  search: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    ...typography.body,
  },
  section: { marginTop: spacing.sm },
  sectionTitle: { ...typography.label, marginTop: spacing.sm, marginBottom: spacing.xs },
  row: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  rowHead: { flexDirection: 'row', alignItems: 'center' },
  check: { marginRight: spacing.sm },
  rowText: { flex: 1 },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  hint: { marginBottom: spacing.sm, color: colors.pnlNegative },
});
