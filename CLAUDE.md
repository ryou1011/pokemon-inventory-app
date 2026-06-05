# CLAUDE.md

Guidance for Claude Code when working in this repository.

> _Ryan: add your project-specific instructions below this block — this top section is the auto-generated codebase orientation._

## Project

**Card Tracker** — a React Native (Expo) mobile app for two partners to share a Pokémon
card inventory and log Buy / Sell / Trade transactions, backed by Supabase (Postgres +
Auth + Storage). See `pokemon-tracker-mvp-spec.md` for the full product spec and
`SETUP.md` for environment setup.

Status: scaffold complete. Most screens under `src/screens/` are intentional `TODO`
stubs awaiting real data-fetching/UI; the auth flow and transaction-entry navigation are
wired up. Do not re-scaffold existing files.

### Scope decisions (Ryan, 2026-06-05)
- **Photos are deferred** — not needed yet. `PhotoScreen` already has a "Skip Photo"
  button so it's non-blocking; don't build photo upload (`uploadCardPhoto`) until asked.
- **Trades** only need to report two totals: the **value of cards taken in** (received)
  and the **value of cards given away**. Per-card `price` on each side is the source of
  those totals; cash legs (`cashReceived`/`cashPaid`) are optional/secondary. **Built
  (2026-06-05):** `InventoryPickerScreen` (reads held inventory, per-card price, Cash
  Paid) and `ReviewScreen` (totals + cash lines + loss warning, saves via
  `insertTransaction`). Totals/cash logic lives in the pure, unit-tested
  `src/lib/transactionMath.js` (`node src/lib/transactionMath.test.js`). Cash is persisted
  on `transaction_items.cash_amount` (first `in` = +received, first `out` = −paid).

## Stack (Expo SDK 54)

- Expo SDK `54`, React Native `0.81.5`, React `19.1.0`
- React Navigation **v6** (native-stack + bottom-tabs) — still supported on SDK 54.
  v7 is current but migration is a separate, deliberate effort; don't bundle it into
  unrelated changes.
- `@supabase/supabase-js` v2, `@react-native-async-storage/async-storage` for session
  persistence
- `expo-image-picker` for camera/library, `expo-linking` for deep links

Keep dependency versions aligned with the SDK: use `npx expo install <pkg>` (never bare
`npm install`) and run `npx expo install --check` after changing deps.

## Commands

```bash
npm start          # expo start (Metro)
npm run ios        # expo start --ios
npm run android    # expo start --android
npm run web        # expo start --web
npx expo install --check   # verify deps match SDK 54
```

There is no test suite yet. To sanity-check syntax without a full bundle, parse with
`@babel/parser` (jsx plugin) or run `npx expo export`.

## Architecture & conventions

- **`src/lib/supabase.js`** is the single source for ALL DB/auth/storage access. Add new
  queries here as exported helpers; do not scatter `supabase.from(...)` calls into
  screens. `SUPABASE_URL` must be the **bare** project URL (no `/rest/v1` suffix) —
  supabase-js appends its own paths.
- **`src/context/AuthContext.js`** exposes `{ session, profile, workspace, loading,
  loadUserData }`. Auth state is driven solely by `onAuthStateChange` (its
  `INITIAL_SESSION` event delivers the persisted session). Call `loadUserData(userId)`
  after workspace create/join to refresh nav. Never `await` Supabase calls directly
  inside the `onAuthStateChange` callback — defer them (`setTimeout(..., 0)`) to avoid
  deadlocking token refresh.
- **`src/theme.js`** holds all design tokens (`colors`, `spacing`, `typography`). Never
  hardcode hex colors or raw spacing in components.
- **Navigation** (`App.js`): three stack groups gated on `session` / `workspace`.
  Transaction flow: TransactionType → Photo → (Sell: InventoryPicker | else CardEntry) →
  (Trade: InventoryPicker) → Review.
- **Deep link** scheme: `cardtracker://join/:inviteCode` → JoinWorkspace.
- **Data model** lives in `supabase/schema.sql`. `inventory` and `pnl_summary` are
  Postgres **views** created with `security_invoker = on` so RLS on the underlying tables
  is enforced — keep that flag on any new view over tenant data. After editing
  `schema.sql`, re-run it in the Supabase SQL editor for changes to take effect.

## Gotchas specific to SDK 54

- `expo-file-system` changed APIs in SDK 54: the old `readAsStringAsync` now lives at
  `expo-file-system/legacy`. The new API is `new File(uri).base64()`. Prefer the new API
  in new code.
- React Native `fetch(localUri).blob()` does **not** reliably read local files — uploads
  end up 0 bytes. To upload an image to Supabase Storage, read it to base64
  (`new File(uri).base64()` or `expo-image-picker`'s `base64: true`) and `decode()` it
  to an ArrayBuffer (`base64-arraybuffer`) before `storage.upload(...)`.
- `expo-image-picker`: use the `mediaTypes` array option, not the deprecated
  `MediaTypeOptions` enum. Read results via `result.canceled` / `result.assets[0].uri`.

## Working style

- When fixing bugs, reproduce first and prefer surgical, low-blast-radius changes over
  broad refactors. Flag risky/behavior-changing fixes rather than applying them silently.
- Secrets: Supabase URL/anon key are currently inline in `src/lib/supabase.js`. The anon
  key is public-by-design, but prefer `EXPO_PUBLIC_*` env vars going forward.
