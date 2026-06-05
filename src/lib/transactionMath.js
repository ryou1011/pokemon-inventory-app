// Pure transaction math — intentionally free of React Native / Supabase imports so it
// can be unit-tested under plain Node. Screens pass the in-progress transaction flow
// params; this turns them into DB rows and display totals.
//
// Card leg shape (from CardEntryScreen / InventoryPickerScreen):
//   { cardName, cardType, condition, grade, price, costBasis? }
// Cash: cashReceived (trade-in) and cashPaid (trade-out) are optional strings/numbers.

const num = (v) => Number(v) || 0;

const sumPrices = (cards = []) => cards.reduce((acc, c) => acc + num(c.price), 0);

// Build the transaction_items rows for insertTransaction.
// Cash is recorded as cash_amount on the FIRST item of each leg: positive on the first
// 'in' item (cash received), negative on the first 'out' item (cash paid). Every other
// item gets cash_amount 0 — matching the schema's convention.
export function buildTransactionItems({ inCards = [], outCards = [], cashReceived, cashPaid } = {}) {
  const items = [];

  inCards.forEach((c, i) => {
    items.push({
      direction: 'in',
      card_name: c.cardName,
      card_type: c.cardType,
      condition: c.condition || null,
      grade: c.grade || null,
      price: num(c.price),
      cash_amount: i === 0 ? num(cashReceived) : 0,
    });
  });

  outCards.forEach((c, i) => {
    items.push({
      direction: 'out',
      card_name: c.cardName,
      card_type: c.cardType,
      condition: c.condition || null,
      grade: c.grade || null,
      price: num(c.price),
      cash_amount: i === 0 ? -num(cashPaid) : 0,
    });
  });

  return items;
}

// Display totals for the Review screen.
//   Buy  -> totalCost
//   Sell -> saleTotal (+ realizedPnl when cost basis is known)
//   Trade-> totalReceived / totalGiven / net
// lossWarnings: out-cards sold below their cost basis (shape consumed by LossWarningBanner).
export function computeTotals({ inCards = [], outCards = [], cashReceived, cashPaid } = {}) {
  const inTotal = sumPrices(inCards);
  const outTotal = sumPrices(outCards);
  const cashIn = num(cashReceived);
  const cashOut = num(cashPaid);

  const totalReceived = inTotal + cashIn;
  const totalGiven = outTotal + cashOut;

  // Realized P&L vs cost basis for the out-cards that carry a known cost basis.
  const withBasis = outCards.filter((c) => c.costBasis != null);
  const realizedPnl = withBasis.reduce((acc, c) => acc + (num(c.price) - num(c.costBasis)), 0);

  const lossWarnings = withBasis
    .filter((c) => num(c.price) < num(c.costBasis))
    .map((c) => ({
      cardName: c.cardName,
      costBasis: num(c.costBasis),
      salePrice: num(c.price),
    }));

  return {
    totalCost: inTotal,
    saleTotal: outTotal,
    realizedPnl,
    totalReceived,
    totalGiven,
    net: totalReceived - totalGiven,
    lossWarnings,
  };
}
