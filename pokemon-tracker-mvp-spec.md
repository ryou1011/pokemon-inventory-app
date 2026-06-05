# Pokémon Card Tracker — MVP Spec

## Overview

A mobile-first inventory management app for tracking Pokémon card transactions (buy, sell, trade). Primary purpose is shared inventory management for business partners; P&L is a side benefit derived from the transaction log. Multiple users share one workspace and have equal access to log, edit, and delete transactions.

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Expo (React Native) | Cross-platform iOS + Android, Windows-friendly dev |
| Navigation | React Navigation v6 | Bottom tabs + native stack |
| Auth | Supabase Auth | Email + password, session persisted via AsyncStorage |
| Backend / DB | Supabase (PostgreSQL) | Free tier, real-time, row-level security |
| Storage (photos) | Supabase Storage | `card-photos` public bucket |
| Camera / photos | expo-image-picker | Camera + library access |
| Local persistence | @react-native-async-storage | Supabase session caching |
| Icons | @expo/vector-icons (Ionicons) | Built into Expo |

---

## Data Model

### `users` (managed by Supabase Auth)
Supabase Auth handles this automatically. We store a `display_name` in a `profiles` table.

### `profiles`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Matches `auth.users.id` |
| `display_name` | text | e.g. "Ryan" |
| `email` | text | Mirrored from auth |
| `created_at` | timestamptz | Auto |

### `workspaces`
One workspace = one shared inventory for a group of partners.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto |
| `name` | text | e.g. "Ryan's Shop" |
| `invite_code` | text UNIQUE | 6-character alphanumeric, auto-generated on create |
| `created_by` | uuid FK | → `profiles.id` |
| `created_at` | timestamptz | Auto |

### `workspace_members`
| Column | Type | Notes |
|---|---|---|
| `workspace_id` | uuid FK | → `workspaces.id` (cascade delete) |
| `user_id` | uuid FK | → `profiles.id` |
| `joined_at` | timestamptz | Auto |
| PK | | `(workspace_id, user_id)` |

### `transactions`
One row per Buy, Sell, or Trade event.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto |
| `workspace_id` | uuid FK | → `workspaces.id` (cascade delete) |
| `logged_by` | uuid FK | → `profiles.id` — who logged it |
| `type` | text | `'buy'` \| `'sell'` \| `'trade'` |
| `occurred_at` | timestamptz | Defaults to now() |
| `photo_url` | text \| null | Supabase Storage public URL |
| `notes` | text \| null | Optional free text |
| `created_at` | timestamptz | Auto |

### `transaction_items`
One row per card leg within a transaction.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto |
| `transaction_id` | uuid FK | → `transactions.id` (cascade delete) |
| `direction` | text | `'in'` (received) \| `'out'` (given) |
| `card_name` | text | Free text, name + number e.g. `"Charizard 91"` |
| `card_type` | text | `'single'` \| `'slab'` |
| `condition` | text \| null | Free text, singles only e.g. `"Near Mint"` |
| `grade` | text \| null | Free text, slabs only e.g. `"PSA 10"` |
| `price` | numeric(10,2) | Value of this card leg at time of transaction |
| `cash_amount` | numeric(10,2) | Extra cash on this leg; positive = received, negative = paid. Only set on first card of a leg |
| `created_at` | timestamptz | Auto |

### Derived views (Supabase SQL views)

**`inventory`** — cards currently held per workspace (direction `'in'` minus direction `'out'`), filtered by `workspace_id`

**`pnl_summary`** — per-card realized P&L per workspace

### Row Level Security (RLS)
All tables are protected. A user can only read/write rows where they are a member of the relevant `workspace_id`. Enforced via Supabase RLS policies on every table.

---

## Card Identity

Cards are identified by `(workspace_id, card_name, card_type, condition/grade)`. For example:
- `"Charizard 91"` + `single` + `Near Mint` is distinct from `"Charizard 91"` + `slab` + `PSA 10`
- No set name field — the collector number is part of the card name (e.g. `"Charizard 91"`, `"Umbreon 215"`)
- All fields are free text — no dropdowns enforced in the UI

---

## Screens & Navigation

### Auth Flow (shown before tabs when not logged in)
- Sign In → (if no workspace) → Onboarding → Create or Join Workspace

### Tab Navigator (shown after auth + workspace)
- **Home** — recent transactions + log CTA
- **Inventory** — held cards + history toggle
- **P&L** — realized profit/loss

### Stack Navigator (sits above tabs)
Transaction flow: TransactionType → Photo → CardEntry or InventoryPicker → Review

Settings flow: Settings → WorkspaceSettings

---

## Screen-by-Screen Spec

### 1. Sign In / Sign Up Screen
- App name and tagline
- Email + password fields
- "Sign In" primary button
- "Create account" secondary button (same screen, toggles to sign-up fields)
- "Forgot password?" link (triggers Supabase password reset email)
- No social login in MVP

### 2. Onboarding Screen (first login only, or if no workspace)
- Two large option cards:
  - **Create a workspace** — start a new shared inventory
  - **Join a workspace** — enter an invite code or use an email link

### 3. Create Workspace Screen
- Single field: Workspace Name (e.g. "Ryan's Shop")
- "Create" button — generates workspace + random 6-char invite code, then enters the app

### 4. Join Workspace Screen
- Invite code input (large, centered, letter-spaced)
- "Join" button
- Divider + note: "Or ask your partner to share an invite link from their workspace settings"
- Invite link: deep link format `cardtracker://join/{invite_code}` — opens app directly to this screen with code pre-filled

### 5. Home Screen
- Header: app name + workspace name below, `+` button (→ TransactionType)
- Large CTA card: "Log a Transaction"
- Section: Recent (last 10 transactions)
  - Each row: photo thumbnail or type icon, card names (first 2 + `+N` if more), date, **who logged it** (display name), type badge
  - P&L delta shown on Sell/Trade rows (green `+$X` or red `−$X`)
  - Tapping a row → Transaction Detail
- Pull-to-refresh

### 6. Transaction Type Screen
- Back → Home
- Three tappable options: **Buy**, **Sell**, **Trade**
- Icon, title, one-line description each

### 7. Photo Screen
- Progress dots (step 1 of 3)
- Dashed placeholder or photo preview
- Camera | Library buttons
- "Next →" or "Skip Photo →"

### 8a. Card Entry Screen — Buy & Trade-In
- Progress dots (step 2 of 3)
- Title: "Cards Purchased" (Buy) or "Cards You Received" (Trade)
- Direction pill for Trade: "Received (in)" — green
- Per-card entry block (repeatable):
  - Single / Slab segmented toggle (per card)
  - Card Name + Number (free text)
  - Condition (free text, shown when Single)
  - Grade (free text, shown when Slab)
  - Price Paid / Card Value (numeric)
  - Trash icon to remove (hidden if only one card)
- "Add another card" link
- Cash Received field at bottom (Trade-In only, optional)
- "Review →" (Buy) or "Cards You Gave →" (Trade)

### 8b. Inventory Picker Screen — Sell & Trade-Out
- Progress dots (step 2 of 3)
- Title: "Cards Being Sold" or "Cards You Gave" (Trade)
- Direction pill for Trade: "Given away (out)" — red
- Search bar — filters inventory list in real time
- Scrollable list split into **Singles** and **Slabs** sections
  - Each row: card name, condition or grade, qty held, cost basis, checkbox
  - Multiple cards can be selected
  - Selected card expands to show a sale/trade price input inline
- Cash Paid field at bottom (Trade-Out only, optional)
- "Review →"

### 9. Review Screen
- Progress dots (step 3 of 3)
- Transaction type badge
- Full-width photo thumbnail if present
- Cards list: colored dot (green = in, red = out), card name + condition/grade, price
- Cash lines if non-zero
- Totals block:
  - Buy: Total Cost
  - Sell: Sale Total + Realized P&L line
  - Trade: Total Received, Total Given, Net
- **Loss warning banner** (amber) — shown when any `direction = 'out'` card's sale price < its cost basis:
  - `"Selling at a loss — {card} cost ${X}, selling for ${Y} (−${Z})"`
  - Footer shows "Save Anyway" + "Go back and edit"
- Normal footer: "Save Transaction"
- On save: upload photo → insert transaction → insert items → pop to Home

### 10. Inventory Screen — Held
- Segmented control: **Held** | **History**
- Search bar
- Cards grouped: **Singles** section, **Slabs** section
- Each row: card name, condition/grade, qty held, avg cost basis
- Footer: total card count + total cost basis
- Tapping a row → Card Detail

### 11. Inventory Screen — History
- Same layout, shows sold/traded cards
- Each row: card name, condition/grade, date exited, cost, realized P&L (green/red)

### 12. Card Detail Screen
- Title: card name, subtitle: type + condition/grade
- Date acquired, purchase price, transaction type (Buy or Trade)
- Transaction photo (tap to fullscreen, or placeholder)

### 13. P&L Screen
- Summary grid (2-up):
  - Total Spent (red)
  - Total Earned (green)
  - Net Realized P&L — full width, green if positive, red if negative
- Per-card list sorted by P&L descending
  - Row: card name, `cost $X · sold $Y`, P&L value

### 14. Transaction Detail Screen
- Date, type badge, logged-by name
- All card legs with direction, price, condition/grade
- Cash amounts if non-zero
- Realized P&L for Sell/Trade
- Photo thumbnail
- **Edit** button → re-opens transaction flow pre-filled
- **Delete** button → confirmation alert ("Delete this transaction? This cannot be undone.") → deletes row + cascades to items → inventory adjusts automatically

### 15. Settings Screen (tab or header icon)
- Display name (editable)
- Workspace name (editable)
- **Invite code** — displayed in large letter-spaced box, tap to copy
- **Send email invite** — opens email compose with invite link
- Members list — shows all workspace members by display name + email
- Sign out button

---

## Business Logic

### Inventory
- Card enters inventory on `direction = 'in'` transaction item saved
- Card leaves inventory on `direction = 'out'` item saved, matched by `(workspace_id, card_name, card_type, condition/grade)`
- Qty held = count(`in`) − count(`out`) per card identity
- Qty = 0 → card moves from Held to History view

### P&L Calculation

**Sell:**
```
realized_pnl = sale_price − original_cost_basis
```

**Trade:**
```
value_received = sum(price of all 'in' items) + cash_received
cost_of_given  = sum(original cost_basis of all 'out' items)
cash_paid      = cash paid out (if any)
realized_pnl   = value_received − cost_of_given − cash_paid
```
Cost basis of `'out'` items is looked up from the original `transaction_item.price` at acquisition.

### Loss Warning
Shown on Review when any `'out'` item has `sale_price < original cost_basis`. Does not block saving.

### Edit Transaction
Load existing data into the same flow pre-filled. On save: delete old rows, insert new ones (single Supabase transaction). Inventory adjusts automatically since it is derived from items.

### Delete Transaction
Deletes `transactions` row → cascades to all `transaction_items` → inventory view self-corrects.

### Workspace Invite
- **Code**: 6-character alphanumeric (e.g. `RX7K2P`), stored on the workspace, regeneratable
- **Email invite**: constructs deep link `cardtracker://join/{invite_code}`, opens native email compose pre-filled with the link
- Joining: look up workspace by invite code, insert into `workspace_members`
- A user can only belong to one workspace in MVP (can be expanded later)

---

## Theme

| Element | Value |
|---|---|
| Background | `#FFFFFF` white |
| Surface / cards | `#F7F7F7` off-white |
| Border | `#E8E8E8` light gray |
| Primary text | `#111111` near-black |
| Secondary text | `#888888` gray |
| Muted / placeholder | `#CCCCCC` |
| Buy badge / cost indicator | `#C0392B` red |
| Sell badge / profit indicator | `#1A7A3A` green |
| Trade badge | `#555555` dark gray |
| P&L positive | `#1A7A3A` green |
| P&L negative | `#C0392B` red |
| Loss warning background | `#FFF8E1` amber tint |
| Loss warning border | `#F0AD00` amber |
| Primary button | `#111111` black, white text |
| Secondary button | White, `#DDDDDD` border, black text |
| Active tab | `#111111` black |
| Inactive tab | `#CCCCCC` gray |

---

## Out of Scope for MVP

- Multi-workspace support per user
- Role-based permissions (owner vs member)
- Price lookup via TCGPlayer or external APIs
- Push notifications
- CSV / spreadsheet export
- Portfolio value over time (charts)
- Card scanning / image lookup
- Bulk import

---

## File Structure

```
pokemon-inventory-tracker/
├── App.js                              # Root navigation + auth gate
├── app.json                            # Expo config
├── babel.config.js
├── package.json
├── supabase/
│   └── schema.sql                      # Tables, views, RLS policies
├── src/
│   ├── theme.js                        # Color, spacing, typography tokens
│   ├── lib/
│   │   └── supabase.js                 # Client + all DB/storage/auth helpers
│   ├── context/
│   │   └── AuthContext.js              # Auth state + workspace context
│   ├── components/
│   │   ├── ScreenHeader.js
│   │   ├── PrimaryButton.js
│   │   ├── CardInput.js
│   │   ├── CardEntryBlock.js           # Per-card form (type toggle + fields)
│   │   └── LossWarningBanner.js
│   └── screens/
│       ├── auth/
│       │   ├── SignInScreen.js
│       │   ├── OnboardingScreen.js
│       │   ├── CreateWorkspaceScreen.js
│       │   └── JoinWorkspaceScreen.js
│       ├── HomeScreen.js
│       ├── InventoryScreen.js          # Held + History toggle
│       ├── PnLScreen.js
│       ├── CardDetailScreen.js
│       ├── TransactionDetailScreen.js
│       ├── SettingsScreen.js
│       └── transaction/
│           ├── TransactionTypeScreen.js
│           ├── PhotoScreen.js
│           ├── CardEntryScreen.js      # Buy + Trade-In
│           ├── InventoryPickerScreen.js # Sell + Trade-Out
│           └── ReviewScreen.js
```
