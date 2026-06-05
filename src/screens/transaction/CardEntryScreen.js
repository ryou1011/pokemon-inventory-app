import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import CardEntryBlock from '../../components/CardEntryBlock';
import PrimaryButton from '../../components/PrimaryButton';
import CardInput from '../../components/CardInput';
import { colors, spacing, typography } from '../../theme';

let cardIdCounter = 0;
const EMPTY_CARD = () => ({ id: ++cardIdCounter, cardType: 'single', cardName: '', condition: '', grade: '', price: '' });

export default function CardEntryScreen({ navigation, route }) {
  const { type, photoUri } = route.params;
  const isTrade = type === 'trade';
  const [cards, setCards] = useState([EMPTY_CARD()]);
  const [cashReceived, setCashReceived] = useState('');

  function updateCard(index, updated) {
    setCards((prev) => prev.map((c, i) => (i === index ? updated : c)));
  }
  function removeCard(index) {
    setCards((prev) => prev.filter((_, i) => i !== index));
  }
  function addCard() {
    setCards((prev) => [...prev, EMPTY_CARD()]);
  }
  function handleNext() {
    const nextScreen = isTrade ? 'InventoryPicker' : 'Review';
    navigation.navigate(nextScreen, { type, photoUri, inCards: cards, cashReceived });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[typography.caption, styles.step]}>Step 2 of 3 — Cards</Text>
      <Text style={typography.h3}>
        {isTrade ? 'Cards You Received' : 'Cards Purchased'}
      </Text>
      {isTrade && (
        <View style={styles.directionPill}>
          <Text style={styles.directionText}>Received (in)</Text>
        </View>
      )}
      {cards.map((card, i) => (
        <CardEntryBlock
          key={card.id}
          card={card}
          onChange={(updated) => updateCard(i, updated)}
          onRemove={() => removeCard(i)}
          showRemove={cards.length > 1}
        />
      ))}
      <TouchableOpacity onPress={addCard} style={styles.addLink}>
        <Text style={styles.addLinkText}>+ Add another card</Text>
      </TouchableOpacity>
      {isTrade && (
        <CardInput
          label="Cash Received (optional)"
          value={cashReceived}
          onChangeText={setCashReceived}
          placeholder="0.00"
          keyboardType="decimal-pad"
        />
      )}
      <PrimaryButton
        title={isTrade ? 'Cards You Gave →' : 'Review →'}
        onPress={handleNext}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  step: { marginBottom: spacing.sm },
  directionPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sellBadge,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginVertical: spacing.sm,
  },
  directionText: { color: colors.primaryButtonText, ...typography.caption, fontWeight: '600' },
  addLink: { marginBottom: spacing.md },
  addLinkText: { ...typography.body, color: colors.primaryButton, fontWeight: '600' },
});
