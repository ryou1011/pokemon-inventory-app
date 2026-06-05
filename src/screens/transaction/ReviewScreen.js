import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import LossWarningBanner from '../../components/LossWarningBanner';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import { insertTransaction } from '../../lib/supabase';
import { buildTransactionItems, computeTotals } from '../../lib/transactionMath';
import { colors, spacing, typography } from '../../theme';

const money = (n) => `$${(Number(n) || 0).toFixed(2)}`;

export default function ReviewScreen({ navigation, route }) {
  const params = route.params ?? {};
  const { type, inCards = [], outCards = [], cashReceived, cashPaid } = params;
  const { session, workspace } = useAuth();
  const [saving, setSaving] = useState(false);

  const totals = computeTotals(params);
  const badgeColor =
    type === 'buy' ? colors.buyBadge : type === 'sell' ? colors.sellBadge : colors.tradeBadge;
  const cashIn = Number(cashReceived) || 0;
  const cashOut = Number(cashPaid) || 0;
  const hasLoss = totals.lossWarnings.length > 0;

  const legs = [
    ...inCards.map((c) => ({ ...c, direction: 'in' })),
    ...outCards.map((c) => ({ ...c, direction: 'out' })),
  ];

  async function handleSave() {
    if (!workspace?.id || !session?.user) {
      Alert.alert('Not signed in', 'Please sign in again before saving.');
      return;
    }
    if (legs.length === 0) {
      Alert.alert('Nothing to save', 'Add at least one card first.');
      return;
    }
    setSaving(true);
    try {
      const transaction = {
        workspace_id: workspace.id,
        logged_by: session.user.id,
        type,
        photo_url: null, // photos deferred
      };
      const items = buildTransactionItems(params);
      const { error } = await insertTransaction(transaction, items);
      if (error) {
        Alert.alert('Could not save', error.message);
        setSaving(false);
        return;
      }
      Alert.alert('Saved', 'Transaction logged.', [
        { text: 'OK', onPress: () => navigation.popToTop() },
      ]);
    } catch (e) {
      Alert.alert('Could not save', e?.message ?? 'Something went wrong.');
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[typography.caption, styles.step]}>Step 3 of 3 — Review</Text>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>{type?.toUpperCase()}</Text>
        </View>

        <LossWarningBanner warnings={totals.lossWarnings} />

        {legs.map((c, i) => (
          <View key={`${c.direction}-${i}`} style={styles.legRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: c.direction === 'in' ? colors.pnlPositive : colors.pnlNegative },
              ]}
            />
            <View style={styles.legText}>
              <Text style={typography.body}>{c.cardName || 'Unnamed card'}</Text>
              <Text style={typography.caption}>
                {c.cardType === 'slab' ? (c.grade || 'Slab') : (c.condition || 'Single')}
              </Text>
            </View>
            <Text style={typography.body}>{money(c.price)}</Text>
          </View>
        ))}

        {cashIn > 0 && (
          <View style={styles.cashRow}>
            <Text style={typography.caption}>Cash received</Text>
            <Text style={[typography.body, { color: colors.pnlPositive }]}>+{money(cashIn)}</Text>
          </View>
        )}
        {cashOut > 0 && (
          <View style={styles.cashRow}>
            <Text style={typography.caption}>Cash paid</Text>
            <Text style={[typography.body, { color: colors.pnlNegative }]}>−{money(cashOut)}</Text>
          </View>
        )}

        <View style={styles.totals}>
          {type === 'buy' && <TotalLine label="Total Cost" value={money(totals.totalCost)} />}
          {type === 'sell' && (
            <>
              <TotalLine label="Sale Total" value={money(totals.saleTotal)} />
              <TotalLine
                label="Realized P&L"
                value={`${totals.realizedPnl >= 0 ? '+' : '−'}${money(Math.abs(totals.realizedPnl))}`}
                color={totals.realizedPnl >= 0 ? colors.pnlPositive : colors.pnlNegative}
              />
            </>
          )}
          {type === 'trade' && (
            <>
              <TotalLine label="Total Received" value={money(totals.totalReceived)} />
              <TotalLine label="Total Given" value={money(totals.totalGiven)} />
              <TotalLine
                label="Net"
                value={`${totals.net >= 0 ? '+' : '−'}${money(Math.abs(totals.net))}`}
                color={totals.net >= 0 ? colors.pnlPositive : colors.pnlNegative}
                emphasis
              />
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {hasLoss ? (
          <>
            <PrimaryButton title="Save Anyway" onPress={handleSave} loading={saving} />
            <PrimaryButton
              title="Go back and edit"
              onPress={() => navigation.goBack()}
              variant="secondary"
            />
          </>
        ) : (
          <PrimaryButton title="Save Transaction" onPress={handleSave} loading={saving} />
        )}
      </View>
    </View>
  );
}

function TotalLine({ label, value, color, emphasis }) {
  return (
    <View style={styles.totalLine}>
      <Text style={[emphasis ? typography.h3 : typography.body]}>{label}</Text>
      <Text style={[emphasis ? typography.h3 : typography.body, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.lg },
  step: { marginBottom: spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.md,
  },
  badgeText: { color: colors.primaryButtonText, ...typography.caption, fontWeight: '700' },
  legRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: spacing.sm },
  legText: { flex: 1 },
  cashRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    marginTop: spacing.xs,
  },
  totals: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
