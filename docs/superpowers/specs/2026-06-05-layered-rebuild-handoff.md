# Card Tracker — Layered Rebuild Handoff

**Created:** 2026-06-05
**Goal:** Build the Card Tracker app end-to-end **from zero**, one verifiable layer at a
time. Every layer ends in something you can physically tap in Expo Go (or a SQL check you
can run) before moving on.

**Source of truth for product behavior:** `pokemon-tracker-mvp-spec.md`. This handoff does
not restate every screen detail — it defines the *build order, the gotchas, and the
verification gates*. When a layer says "build screen X per spec," open the spec.

---

## How to use this document

- Build layers **in order**. Do not start layer N+1 until layer N's **✋ Verification
  gate** passes.
- Each layer has five parts: **Goal · Files · Implementation notes · Manual test script ·
  ✋ Verification gate.**
- "Core loop" = **L0 through L7**. After L7 you have a usable app (auth → workspace → log
  buy/sell/trade → see inventory). **L8–L9 are optional extras**, build them when you want.
- When you (the human) finish a layer's test script, tell Claude "L_N verified" and it
  proceeds. If something fails, that's a debugging task — stop and fix before advancing.

## Scope decisions baked into this plan (2026-06-05)

- **From zero:** re-init the Expo app and re-apply the schema. The existing scaffold is a
  reference, not a starting point.
- **Core loop first:** L0–L7. P&L screen, edit/delete, card/transaction detail, settings,
  and invites are **L8–L9, optional**.
- **Photos deferred:** `PhotoScreen` is always a skippable stub. No upload code is built in
  this plan. (When you do build it, read the SDK-54 base64-upload gotcha below.)
- **Verification is manual** per layer, with **one** exception: the buy/sell/trade money
  math lives in a pure, `node`-runnable unit test (`src/lib/transactionMath.test.js`)
  because tapping through totals by hand is slow and error-prone. Everything else is manual.

---

## Known gotchas — read once, they recur across layers

These already bit us in the previous build. Bake them in from the start.

1. **RLS + `INSERT ... RETURNING` (the workspace-creation bug).** Postgres applies the
   **`SELECT` policy** to rows returned by `INSERT ... RETURNING`. supabase-js `.insert(...)
   .select()` triggers `RETURNING`. So an insert can pass its own `WITH CHECK` and *still*
   fail with `42501 "new row violates row-level security policy"` if the new row isn't
   readable under the `SELECT` policy yet. **Fix that's in the schema below:**
   `workspaces_select` allows `is_workspace_member(id) OR created_by = auth.uid()`, so a
   creator can read the row back during creation (before the membership row exists). Keep
   this in mind any time an insert returns data under RLS.

2. **Bare Supabase URL.** `SUPABASE_URL` must be the bare project URL
   (`https://xxxx.supabase.co`) — **no** `/rest/v1` suffix. supabase-js appends its own
   paths.

3. **Never `await` Supabase calls inside `onAuthStateChange`.** The auth client holds an
   internal lock during the callback; awaiting other Supabase calls there can deadlock
   token refresh. Defer with `setTimeout(() => loadUserData(uid), 0)`.

4. **Auth state is driven solely by `onAuthStateChange`.** Its `INITIAL_SESSION` event
   delivers the persisted session — don't also call `getSession()` on mount (causes a
   racing double-load).

5. **`npx expo install`, never bare `npm install`** for any Expo/RN package, so versions
   stay aligned to SDK 54. Run `npx expo install --check` after changing deps.

6. **`expo-image-picker`:** use the `mediaTypes` array option (not the deprecated
   `MediaTypeOptions` enum); read results via `result.canceled` / `result.assets[0].uri`.
   (Only relevant if/when you build photos later.)

7. **SDK-54 file reads (photos, later):** old `readAsStringAsync` moved to
   `expo-file-system/legacy`; prefer `new File(uri).base64()`. RN `fetch(localUri).blob()`
   does **not** reliably read local files — uploads end up 0 bytes. Read to base64 and
   `decode()` to an ArrayBuffer before `storage.upload(...)`.

8. **Views use `security_invoker = on`.** `inventory` and `pnl_summary` are views over
   tenant tables; the flag makes them run with the querying user's privileges so RLS is
   enforced. Keep it on any new tenant view.

9. **One source for DB access:** all `supabase.from(...)` / auth / storage calls live in
   `src/lib/supabase.js` as exported helpers. Screens never call `supabase.from` directly.

10. **Theme tokens only:** never hardcode hex colors or raw spacing in components — use
    `src/theme.js` (`colors`, `spacing`, `typography`).

---

# FOUNDATION

## L0 — Project bootstrap

**Goal:** A blank Expo SDK 54 app boots in Expo Go and renders a placeholder screen.

**Files created/changed**
- `package.json`, `app.json`, `babel.config.js` (Expo defaults)
- `App.js` — temporary single `<View><Text>Card Tracker</Text></View>`
- `src/theme.js` — `colors`, `spacing`, `typography` from the spec's Theme table

**Implementation notes**
- Initialize with the SDK-54 template (e.g. `npx create-expo-app` then align to SDK 54, or
  reuse the existing `package.json` deps as the reference list). Confirm: Expo `54`,
  React Native `0.81.5`, React `19.1.0`.
- Install nav deps now so later layers don't churn: `npx expo install
  @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
  react-native-screens react-native-safe-area-context`.
- Install Supabase deps now: `npx expo install @supabase/supabase-js
  @react-native-async-storage/async-storage react-native-url-polyfill`.
- `src/theme.js`: encode the full Theme table from the spec. Background `#FFFFFF`, surface
  `#F7F7F7`, border `#E8E8E8`, primary text `#111111`, etc. Define `spacing` (e.g.
  `xs/sm/md/lg`) and `typography` (title/body/caption) so components never hardcode.

**Manual test script**
1. `npm start`, scan QR in Expo Go.
2. App loads to the "Card Tracker" placeholder with no red error screen.
3. Press `r` in Metro → app reloads cleanly.

**✋ Verification gate:** Blank app renders in Expo Go, no errors, theme file exists.

---

## L1 — Backend (Supabase schema + RLS)

**Goal:** A Supabase project with all tables, views, RLS policies, and the workspace
trigger — verified via SQL, including the RLS-`RETURNING` fix from day one.

**Files created/changed**
- `supabase/schema.sql` — full schema (tables, `handle_new_user` trigger,
  `generate_invite_code`, `is_workspace_member`, `inventory` + `pnl_summary` views, all RLS
  policies). Use the existing `supabase/schema.sql` as the authoritative content — it is
  correct and already includes the `workspaces_select` fix:
  ```sql
  create policy "workspaces_select" on public.workspaces
    for select using (public.is_workspace_member(id) or created_by = auth.uid());
  ```

**Implementation notes**
- Create the Supabase project (or reuse the existing one). Note the **bare** project URL
  and the anon key.
- Apply `schema.sql` in the Supabase SQL editor in full. Re-running is safe (uses
  `create or replace` / `if not exists` where it matters, but a clean project is simplest).
- Storage bucket (`card-photos`) is **not needed** for the core loop (photos deferred) —
  skip it.

**Manual test script** (run in Supabase SQL editor)
1. Tables exist:
   ```sql
   select table_name from information_schema.tables
   where table_schema = 'public' order by table_name;
   -- expect: profiles, transactions, transaction_items, workspace_members, workspaces
   --         (inventory + pnl_summary appear as views)
   ```
2. RLS is on for all five tables:
   ```sql
   select relname, relrowsecurity from pg_class
   where relname in ('profiles','workspaces','workspace_members',
                     'transactions','transaction_items');
   -- expect relrowsecurity = true for all
   ```
3. **The fix is present** — `workspaces_select` includes the creator clause:
   ```sql
   select policyname, cmd, qual from pg_policies
   where tablename = 'workspaces' and policyname = 'workspaces_select';
   -- qual must contain: created_by = auth.uid()
   ```
4. Views enforce RLS (security_invoker):
   ```sql
   select c.relname, (select option_value from pg_options_to_table(c.reloptions)
     where option_name = 'security_invoker') as security_invoker
   from pg_class c where c.relname in ('inventory','pnl_summary');
   -- expect security_invoker = on (true)
   ```

**✋ Verification gate:** All four SQL checks pass, especially #3 (the RLS fix).

---

## L2 — Auth

**Goal:** A user can sign up, sign in, the session persists across reload, and sign out
works. App gates on `session`.

**Files created/changed**
- `src/lib/supabase.js` — client (bare URL, AsyncStorage, `autoRefreshToken`,
  `persistSession`, `detectSessionInUrl:false`) + `signIn` / `signUp` / `signOut` /
  `resetPassword` / `getProfile`.
- `src/context/AuthContext.js` — `{ session, profile, workspace, loading, loadUserData }`,
  driven solely by `onAuthStateChange`; defers `loadUserData` with `setTimeout(...,0)`.
- `src/screens/auth/SignInScreen.js` — email/password, sign-in + create-account toggle,
  forgot-password link (per spec screen 1).
- `src/components/` — `PrimaryButton`, `CardInput`, `ScreenHeader` (shared, used
  throughout).
- `App.js` — wrap in `AuthProvider`; show `SignInScreen` when `!session`, else a temporary
  "Logged in" placeholder.

**Implementation notes**
- Gotchas **2, 3, 4, 9** all apply here. Get the `onAuthStateChange`-only pattern right now
  — it's the foundation everything else sits on.
- `loadUserData(userId)` runs `getProfile` + `getWorkspaceForUser` in parallel and sets
  state; on no workspace, `workspace` stays null (drives L3 gating).
- Email confirmation: if your Supabase project has "Confirm email" **on**, sign-up returns
  no session until confirmed — for fast dev testing, turn it **off** in Supabase Auth
  settings, or confirm via the emailed link. Decide and note which.

**Manual test script**
1. Launch app → Sign In screen shows.
2. Create account with a new email/password → app advances to the "Logged in" placeholder.
3. Check `select * from auth.users;` and `select * from public.profiles;` in SQL editor →
   your user + an auto-created profile row exist (trigger works).
4. Kill the app fully and reopen → still logged in (session persisted, no flash of Sign In).
5. Sign out → returns to Sign In screen.

**✋ Verification gate:** Sign up, sign in, persistence across reload, and sign out all work;
profile row auto-created.

---

## L3 — Workspace setup

**Goal:** A logged-in user with no workspace can **create** one (this is where the old bug
was) or **join** one by invite code, then lands in the app.

**Files created/changed**
- `src/lib/supabase.js` — add `createWorkspace`, `joinWorkspace`, `getWorkspaceForUser`,
  `updateWorkspaceName`, `getWorkspaceMembers`.
- `src/screens/auth/OnboardingScreen.js` — Create vs Join cards (spec screen 2).
- `src/screens/auth/CreateWorkspaceScreen.js` — name field → `createWorkspace` →
  `loadUserData` (spec screen 3).
- `src/screens/auth/JoinWorkspaceScreen.js` — invite-code input → `joinWorkspace` (spec
  screen 4). Deep link `cardtracker://join/:inviteCode` can be wired here or deferred to L9
  — **basic code-entry join is in scope for L3; the deep link is optional/L9.**
- `App.js` — add the second gate: `session && !workspace` → workspace stack
  (Onboarding/Create/Join); `session && workspace` → app shell placeholder.

**Implementation notes**
- `createWorkspace` inserts the workspace with `.select().single()` then inserts the
  membership row. **This is the exact path that hit the RLS-`RETURNING` bug** — it works
  now *because* L1's `workspaces_select` policy includes `created_by = auth.uid()`. If
  create ever fails with `42501` again, re-check that policy in the live DB first
  (gotcha 1).
- After create/join, call `loadUserData(session.user.id)` so `workspace` populates and the
  nav switches.
- Note the non-atomic two-insert in `createWorkspace` (workspace then membership). Accept
  for MVP; if you want it bulletproof later, move both into a `security definer` RPC. Not
  required for this plan.

**Manual test script**
1. Fresh account (or sign out/in a user with no workspace) → Onboarding shows.
2. **Create workspace** with a name → **succeeds, no RLS error**, lands in the app shell.
   - Confirm in SQL: a `workspaces` row with your name + a 6-char `invite_code`, and a
     `workspace_members` row linking you.
3. Sign out. Create a *second* account on a second device/simulator (or delete membership
   to re-test). Use **Join workspace** with the invite code from step 2 → both users now
   share the workspace (`select * from workspace_members;` shows two rows, same
   `workspace_id`).

**✋ Verification gate:** Create succeeds without the RLS error; join-by-code adds a second
member to the same workspace.

---

## L4 — App shell / navigation

**Goal:** The real navigation skeleton: bottom tabs + the transaction stack above them.
Screens are placeholders; only navigation is tested.

**Files created/changed**
- `App.js` — three gated stack groups: auth (no session) / workspace (no workspace) / main
  app. Main app = a native-stack containing the bottom-tab navigator + the transaction
  flow + settings.
- Tab placeholders: `src/screens/HomeScreen.js`, `InventoryScreen.js`, `PnLScreen.js` (each
  a titled empty screen for now).
- Transaction stack placeholders: `src/screens/transaction/TransactionTypeScreen.js`,
  `PhotoScreen.js` (with a working **Skip Photo** button), `CardEntryScreen.js`,
  `InventoryPickerScreen.js`, `ReviewScreen.js` — all empty-but-navigable.
- Header `+` on Home → TransactionType.

**Implementation notes**
- React Navigation **v6** (not v7) per stack decision. Bottom-tabs + native-stack.
- Wire the transaction flow routing now so later layers just fill screens:
  TransactionType → Photo → (Buy/Trade-In: CardEntry) | (Sell/Trade-Out: InventoryPicker) →
  Review. The branch is chosen from the `type` passed into the flow.
- Active tab `#111111`, inactive `#CCCCCC` (theme).

**Manual test script**
1. Home/Inventory/P&L tabs all render and switch.
2. Home `+` → TransactionType → tap Buy → Photo → Skip Photo → CardEntry → Review (can walk
   the whole placeholder flow and back out).
3. Tab bar styling matches theme (active black, inactive gray).

**✋ Verification gate:** All tabs and the full transaction-flow navigation work with
placeholders.

---

# CORE LOOP (vertical slices)

## L5 — Log a Buy

**Goal:** End-to-end: log a Buy transaction and see it persisted and listed on Home.

**Files created/changed**
- `src/lib/supabase.js` — `insertTransaction(workspaceId, payload)` (inserts the
  `transactions` row + its `transaction_items` rows), `getRecentTransactions(workspaceId,
  limit)`.
- `src/components/CardEntryBlock.js` — per-card form: Single/Slab toggle, name, condition
  (single) / grade (slab), price; trash to remove (hidden if only one).
- `src/screens/transaction/CardEntryScreen.js` — Buy + Trade-In entry (spec 8a); for L5
  only the Buy path matters. "Add another card", then "Review →".
- `src/screens/transaction/ReviewScreen.js` — Buy totals + "Save Transaction" (spec 9, Buy
  parts only for now).
- `src/screens/HomeScreen.js` — Recent list (last 10), each row showing card names, date,
  who logged it, type badge; pull-to-refresh (spec 5).

**Implementation notes**
- All `direction = 'in'`, `type = 'buy'`. `logged_by = auth.uid()`. Items carry
  `card_name`, `card_type`, `condition`/`grade`, `price`.
- `transactions_insert` RLS requires `is_workspace_member(workspace_id) AND logged_by =
  auth.uid()` — make sure both are set.
- `insertTransaction` inserts the transaction (use `.select().single()` to get its id —
  safe here: `transactions_select` is membership-based and you're a member), then inserts
  items referencing that id.
- Photo is skipped (deferred) — `photo_url` stays null.

**Manual test script**
1. Home `+` → Buy → Skip Photo → add two cards (one Single w/ condition, one Slab w/ grade),
   set prices → Review shows correct Total Cost → Save.
2. Lands back on Home; the new transaction appears in Recent with both card names, today's
   date, your display name, and a Buy badge.
3. SQL: `select * from transactions order by created_at desc limit 1;` and its
   `transaction_items` → one `buy` txn + two `in` items with your prices.
4. Pull-to-refresh on Home re-fetches without error.

**✋ Verification gate:** A Buy persists correctly (txn + items in DB) and shows on Home.

---

## L6 — Inventory (Held)

**Goal:** Cards you bought show up as held inventory with quantity and cost basis.

**Files created/changed**
- `src/lib/supabase.js` — `getInventory(workspaceId)` (reads the `inventory` view).
- `src/screens/InventoryScreen.js` — **Held** view: search bar, Singles + Slabs sections,
  rows with card name, condition/grade, qty held, avg cost basis; footer totals (spec 10).
  Build the **Held** half now; the History toggle is L8.

**Implementation notes**
- `inventory` view = sum(`in`) − sum(`out`) per `(workspace_id, card_name, card_type,
  condition, grade)`, with `avg_cost_basis` = avg of `in` prices. Already defined in schema.
- Group results into Singles vs Slabs by `card_type`. Search filters by `card_name`
  client-side.
- Only show rows with `qty_held > 0` in Held.

**Manual test script**
1. After L5's Buy, open Inventory → both cards appear under the right section (Single vs
   Slab) with qty 1 and their cost basis.
2. Log another Buy of the **same** Single card identity (same name/type/condition) → its qty
   becomes 2 and cost basis is the average.
3. Search for part of a card name → list filters in real time.
4. Footer shows correct total card count + total cost basis.

**✋ Verification gate:** Held inventory reflects buys, qty aggregates same-identity cards,
search + totals work.

---

## L7 — Sell & Trade (core-loop milestone)

**Goal:** Sell a held card (qty decrements, P&L computed) and log a Trade with correct
value-in / value-out totals and a loss warning. **This completes the core loop.**

**Files created/changed**
- `src/lib/transactionMath.js` — **pure** helpers: buy total, sell total + realized P&L,
  trade totals (value received incl. cash, cost of given, net), loss detection. No React, no
  Supabase.
- `src/lib/transactionMath.test.js` — `node`-runnable assertions for each (the one
  automated test in this plan).
- `src/components/LossWarningBanner.js` — amber banner (spec 9 loss warning).
- `src/screens/transaction/InventoryPickerScreen.js` — Sell + Trade-Out picker (spec 8b):
  search held inventory, select cards, inline sale/trade price, Cash Paid (Trade-Out only).
- `src/screens/transaction/CardEntryScreen.js` — extend with the Trade-In path + Cash
  Received (spec 8a Trade parts).
- `src/screens/transaction/ReviewScreen.js` — extend with Sell (Sale Total + Realized P&L)
  and Trade (Total Received / Total Given / Net) totals, cash lines, loss warning (spec 9).
- `src/lib/supabase.js` — extend `insertTransaction` to handle `out` items and cash
  amounts. Cash persists on `transaction_items.cash_amount` (first `in` = +received, first
  `out` = −paid).

**Implementation notes**
- Cost basis of an `out` card is looked up from inventory's `avg_cost_basis` for that
  identity (spec Business Logic). Realized P&L (Sell) = sale price − cost basis. Trade net =
  (Σ in prices + cash received) − (Σ out cost basis) − cash paid.
- Loss warning fires when any `out` card's sale/trade price < its cost basis. It does **not**
  block saving ("Save Anyway").
- Keep **all** money math in `transactionMath.js` so the test covers it; screens only format
  and display.
- Sell/Trade `out` items reduce the `inventory` view automatically (it's derived) — no
  manual inventory mutation.

**Manual test script**
1. `node src/lib/transactionMath.test.js` → all assertions pass (buy/sell/trade/loss cases).
2. **Sell:** Home `+` → Sell → Skip Photo → pick a held card, set a sale price **above**
   cost → Review shows Sale Total + green Realized P&L → Save. Inventory qty for that card
   drops by 1.
3. **Sell at a loss:** repeat with a sale price **below** cost → amber loss-warning banner
   appears with the right numbers; "Save Anyway" still saves.
4. **Trade:** Home `+` → Trade → Skip Photo → Trade-In: add a received card + optional Cash
   Received → Trade-Out: pick a held card to give + optional Cash Paid → Review shows Total
   Received / Total Given / Net correctly → Save. Inventory reflects the received card added
   and the given card removed.
5. SQL spot-check: the trade's `transaction_items` have correct `direction` and a
   `cash_amount` on the first in/out leg as expected.

**✋ Verification gate:** Math test passes; Sell decrements inventory with correct P&L; loss
warning works; Trade totals and inventory effects are correct. **← Core loop done.**

---

# EXTRAS (optional — build when you want)

## L8 — Read screens (History, P&L, details)

**Goal:** Round out the read-only views.

**Files created/changed**
- `src/lib/supabase.js` — `getInventoryHistory`, `getPnlSummary`, plus
  `getTransaction(id)` for detail.
- `InventoryScreen.js` — add the **History** toggle (spec 11): exited cards with date, cost,
  realized P&L.
- `src/screens/PnLScreen.js` — summary grid (Total Spent / Earned / Net) + per-card list
  (spec 13), reading `pnl_summary`.
- `src/screens/CardDetailScreen.js` (spec 12) and `src/screens/TransactionDetailScreen.js`
  (spec 14, view-only parts; Edit/Delete come in L9).

**Manual test script**
1. After some sells/trades, Inventory → History shows exited cards with realized P&L
   colored correctly.
2. P&L tab: Total Spent (red), Total Earned (green), Net (green/positive or red/negative)
   match your transactions; per-card list sorted by P&L desc.
3. Tap a Home row → Transaction Detail shows all legs, cash, P&L, logged-by.
4. Tap an inventory row → Card Detail shows acquisition info.

**✋ Verification gate:** History, P&L, and both detail screens show correct derived numbers.

---

## L9 — Manage (settings, invites, edit/delete)

**Goal:** Workspace management and transaction editing.

**Files created/changed**
- `src/screens/SettingsScreen.js` (spec 15): editable display name + workspace name, invite
  code box (tap to copy), send-email-invite (`cardtracker://join/{code}` via mail compose),
  members list, sign out.
- Deep link handling: `cardtracker://join/:inviteCode` → JoinWorkspace with code prefilled
  (`expo-linking`).
- `src/lib/supabase.js` — `updateProfile`, `updateWorkspaceName`, `deleteTransaction`, and
  edit support (delete old items + insert new, ideally one RPC for atomicity).
- `TransactionDetailScreen.js` — wire **Edit** (re-open the flow prefilled) and **Delete**
  (confirm → delete → cascades to items → inventory self-corrects), per spec 14.

**Implementation notes**
- Edit = load existing into the same flow, on save delete old rows + insert new. Prefer a
  single `security definer` RPC so edit/delete are atomic; otherwise accept the small
  non-atomic window for MVP.
- Delete relies on `on delete cascade` from `transactions` → `transaction_items`; the
  `inventory`/`pnl_summary` views recompute automatically.

**Manual test script**
1. Settings: edit display name + workspace name → persist across reload; invite code copies;
   members list shows everyone.
2. Email invite opens a composer with the deep link; opening that link on a device with the
   app routes to Join with the code prefilled.
3. Edit a transaction → change a price → save → Home/Inventory/P&L all reflect the change.
4. Delete a transaction → confirm alert → it's gone and inventory/P&L self-correct.

**✋ Verification gate:** Settings edits persist; invite/deep-link works; edit and delete
correctly update all derived views.

---

## Definition of done

- **Core loop (L0–L7):** a second partner can join your workspace, and both of you can log
  buys/sells/trades and see a correct shared inventory with P&L on sells/trades.
- **Full MVP (through L9):** everything in `pokemon-tracker-mvp-spec.md` except the
  explicitly out-of-scope items and deferred photos.
