# Inventory Picker + Review Screen — Design

Date: 2026-06-05
Status: implemented 2026-06-05

## Goal

Build the two remaining transaction-flow screens so the Buy / Sell / Trade loop works
end-to-end and persists to Supabase:

1. **InventoryPickerScreen** (Sell & Trade-out) — pick cards from real held inventory and
   assign each a sale/trade price.
2. **ReviewScreen** — show the legs, totals, and cash; save the transaction (and its items)
   to Supabase.

Primary user requirement: report the **value of cards taken in** vs the **value of cards
given away** for a trade, and **log cash** in trade deals (it must be persisted, not
dropped). Photos remain deferred.

## Scope

In scope: InventoryPickerScreen, ReviewScreen, a pure `transactionMath` helper, real
persistence via the existing `insertTransaction`, reading held inventory via the existing
`getInventory`, and a Node unit test for the pure helper.

Out of scope: Home/Inventory/PnL screen bodies, photo upload (`uploadCardPhoto`),
edit/delete of existing transactions, multi-quantity per card identity.

## Decisions (confirmed with user)

- **Data scope:** Full end-to-end — Review saves to Supabase; picker reads real inventory.
- **Trade "Total Given":** the sale/trade **price the user assigns** to each out-card (plus
  cash paid), not original cost basis. Cost basis is still carried for the loss warning.
- **Quantity:** one unit per selected row (one `out` item). Multi-qty deferred.
- **Photos:** not uploaded on save; `photo_url` is null even if a photo was picked.

## Components

### 1. `src/lib/transactionMath.js` (pure, no RN/Supabase imports)

`buildTransactionItems({ type, inCards, outCards, cashReceived, cashPaid })` → array of
`transaction_items` rows:
- For each in-card: `{ direction: 'in', card_name, card_type, condition, grade, price }`.
- For each out-card: `{ direction: 'out', card_name, card_type, condition, grade, price }`
  (price = assigned sale/trade price).
- Cash is attached as `cash_amount` on the **first item of each leg**: `+Number(cashReceived)`
  on the first `in` item, `−Number(cashPaid)` on the first `out` item. All other items get
  `cash_amount: 0`. (Matches schema comment: "positive = received, negative = paid, only set
  on first card of a leg".)
- Prices coerced with `Number(...) || 0`.

`computeTotals({ type, inCards, outCards, cashReceived, cashPaid })` →
`{ totalCost, saleTotal, totalReceived, totalGiven, net, lossWarnings }`:
- `totalCost` = Σ in prices (Buy).
- `saleTotal` = Σ out prices (Sell).
- `totalReceived` = Σ in prices + cashReceived.
- `totalGiven` = Σ out prices + cashPaid.
- `net` = totalReceived − totalGiven.
- `lossWarnings` = for each out-card with a known `costBasis` where `price < costBasis`:
  `{ cardName, costBasis, salePrice }` (shape consumed by existing `LossWarningBanner`).

### 2. `InventoryPickerScreen` (Sell + Trade-out)

- On mount: `getInventory(workspace.id)`; states: loading (spinner), error (message),
  empty ("No cards in inventory yet.").
- Search bar filters the held list by `card_name` (case-insensitive), real time.
- List split into **Singles** (`card_type === 'single'`) and **Slabs** (`'slab'`) sections.
  Each row: card name, condition or grade, qty held, cost basis (`avg_cost_basis`), checkbox.
- Selecting a row expands an inline **price** input (sale price for Sell, trade value for
  Trade). Selection state keyed by a stable row id; stores `{ price }` and carries the row's
  `avg_cost_basis` as `costBasis`.
- **Cash Paid** field at the bottom — Trade only, optional.
- "Review →": builds `outCards = [{ card_name, card_type, condition, grade, price, costBasis }]`
  (one per selected row) and navigates to Review with
  `{ type, photoUri, inCards, outCards, cashReceived, cashPaid }`. Disabled until ≥1 row is
  selected with a non-empty price.

### 3. `ReviewScreen`

- `useAuth()` for `workspace` and `session`; guard if either is missing.
- `computeTotals(params)` for the totals block:
  - Buy: Total Cost. Sell: Sale Total. Trade: Total Received / Total Given / Net.
- Card legs list: colored dot (green = in, red = out), card name + condition/grade, price.
- Cash lines shown only when non-zero: "Cash received +$X", "Cash paid −$X".
- `LossWarningBanner` with `computeTotals(...).lossWarnings`. When non-empty, footer shows
  "Save Anyway" (primary) + "Go back and edit" (secondary → `navigation.goBack()`); else a
  single "Save Transaction".
- `handleSave` (loading state):
  1. Build `transaction = { workspace_id: workspace.id, logged_by: session.user.id, type,
     photo_url: null }`.
  2. `items = buildTransactionItems(params)`.
  3. `const { error } = await insertTransaction(transaction, items)`; on error → Alert, stay.
  4. On success → `Alert` "Saved" then `navigation.popToTop()`.

## Data flow

```
TransactionType → Photo
  Buy:   → CardEntry → Review
  Sell:  → InventoryPicker → Review
  Trade: → CardEntry(in) → InventoryPicker(out) → Review
Review.handleSave → insertTransaction → transactions + transaction_items (incl. cash_amount)
```

## Error handling

- Picker: inventory fetch failure shows an inline error; empty inventory shows guidance.
- Review: missing workspace/session guarded; `insertTransaction` failure surfaces via Alert
  and leaves the screen intact so the user can retry.
- All money inputs coerced via `Number(x) || 0` to avoid NaN totals.

## Testing

`transactionMath` is pure and imports nothing from RN/Supabase, so it runs under plain Node.
Add `src/lib/transactionMath.test.js` (or a `node -e` script) asserting:
- Buy total, Sell total, Trade received/given/net.
- Cash sign + placement (first in = +received, first out = −paid, others 0).
- Loss warning fires when out price < cost basis and not otherwise.

## Open risks / notes

- The inventory picker uses `avg_cost_basis` from the `inventory` view as each card's cost
  basis; per-acquisition exact cost basis is a P&L-screen concern, out of scope here.
- One-unit-per-row means trading away multiples of an identical card requires repeated rows;
  deferred by decision.
