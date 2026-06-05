# Pokémon Card Tracker — Project Scaffold Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the complete Expo + Supabase project — all config files, SQL schema, and every screen/component stub — so the repo compiles and navigation shell runs before any business logic is written.

**Architecture:** App.js is the auth gate + navigator root; AuthContext holds user/workspace state; supabase.js is the single DB/auth/storage helper; screens are minimal stubs returning placeholder UI connected to the correct navigator routes.

**Tech Stack:** Expo SDK 52, React Native 0.76, React Navigation v6 (bottom-tabs + native-stack), Supabase JS v2, AsyncStorage v2, expo-image-picker.

---

## File Map

| File | Responsibility |
|---|---|
| `package.json` | All deps at correct Expo SDK 52 versions |
| `app.json` | Expo config, deep link scheme `cardtracker://` |
| `babel.config.js` | `babel-preset-expo` |
| `supabase/schema.sql` | All tables, views, RLS policies |
| `src/theme.js` | Color + spacing + typography tokens |
| `src/lib/supabase.js` | Supabase client + all DB/auth/storage helpers |
| `src/context/AuthContext.js` | Auth state + workspace context provider |
| `src/components/ScreenHeader.js` | Shared header component stub |
| `src/components/PrimaryButton.js` | Reusable primary button stub |
| `src/components/CardInput.js` | Reusable text input stub |
| `src/components/CardEntryBlock.js` | Per-card form block stub |
| `src/components/LossWarningBanner.js` | Loss warning banner stub |
| `src/screens/auth/SignInScreen.js` | Sign in / sign up stub |
| `src/screens/auth/OnboardingScreen.js` | Create vs join choice stub |
| `src/screens/auth/CreateWorkspaceScreen.js` | Workspace creation stub |
| `src/screens/auth/JoinWorkspaceScreen.js` | Invite code entry stub |
| `src/screens/HomeScreen.js` | Home tab stub |
| `src/screens/InventoryScreen.js` | Inventory tab stub |
| `src/screens/PnLScreen.js` | P&L tab stub |
| `src/screens/CardDetailScreen.js` | Card detail stub |
| `src/screens/TransactionDetailScreen.js` | Transaction detail stub |
| `src/screens/SettingsScreen.js` | Settings stub |
| `src/screens/transaction/TransactionTypeScreen.js` | Type picker stub |
| `src/screens/transaction/PhotoScreen.js` | Photo step stub |
| `src/screens/transaction/CardEntryScreen.js` | Card entry (buy/trade-in) stub |
| `src/screens/transaction/InventoryPickerScreen.js` | Inventory picker (sell/trade-out) stub |
| `src/screens/transaction/ReviewScreen.js` | Review + save stub |
| `App.js` | Root: auth gate + tab navigator + stack navigators |

---

### Task 1: Config Files

**Files:**
- Create: `package.json`
- Create: `app.json`
- Create: `babel.config.js`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "pokemon-inventory-tracker",
  "version": "1.0.0",
  "main": "expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "@react-native-async-storage/async-storage": "2.1.2",
    "@react-navigation/bottom-tabs": "^6.6.1",
    "@react-navigation/native": "^6.1.18",
    "@react-navigation/native-stack": "^6.11.0",
    "@supabase/supabase-js": "^2.47.2",
    "expo": "~52.0.0",
    "expo-image-picker": "~16.0.6",
    "expo-linking": "~7.0.5",
    "expo-status-bar": "~2.0.1",
    "react": "18.3.2",
    "react-native": "0.76.9",
    "react-native-gesture-handler": "~2.20.2",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.4.0",
    "react-native-url-polyfill": "^2.0.0"
  },
  "devDependencies": {
    "@babel/core": "^7.25.2"
  },
  "private": true
}
```

- [ ] **Step 2: Create `app.json`**

```json
{
  "expo": {
    "name": "Card Tracker",
    "slug": "pokemon-inventory-tracker",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFFFFF"
    },
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.yourname.cardtracker",
      "infoPlist": {
        "NSCameraUsageDescription": "Used to photograph cards for transactions.",
        "NSPhotoLibraryUsageDescription": "Used to attach card photos from your library."
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FFFFFF"
      },
      "package": "com.yourname.cardtracker",
      "permissions": ["CAMERA", "READ_MEDIA_IMAGES"]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "scheme": "cardtracker",
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "Used to attach card photos from your library.",
          "cameraPermission": "Used to photograph cards for transactions."
        }
      ]
    ]
  }
}
```

- [ ] **Step 3: Create `babel.config.js`**

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
```

- [ ] **Step 4: Create assets placeholder directory**

```bash
mkdir -p assets
```

Note: Expo requires `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png`, `assets/favicon.png` to exist. You can create 1×1 pixel PNGs as placeholders or copy from another Expo project. The app will run without them in Expo Go.

- [ ] **Step 5: Commit**

```bash
git add package.json app.json babel.config.js
git commit -m "chore: add Expo project config files"
```

---

### Task 2: Supabase Schema

**Files:**
- Create: `supabase/schema.sql`

- [ ] **Step 1: Create `supabase/schema.sql`**

```sql
-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- Mirrors auth.users; created via trigger on signup
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email       text not null default '',
  created_at  timestamptz not null default now()
);

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- WORKSPACES
-- ============================================================
create table public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  invite_code text unique not null default upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  created_by  uuid not null references public.profiles(id) on delete restrict,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- WORKSPACE MEMBERS
-- ============================================================
create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  joined_at    timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ============================================================
-- TRANSACTIONS
-- ============================================================
create table public.transactions (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  logged_by    uuid not null references public.profiles(id) on delete restrict,
  type         text not null check (type in ('buy', 'sell', 'trade')),
  occurred_at  timestamptz not null default now(),
  photo_url    text,
  notes        text,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- TRANSACTION ITEMS
-- ============================================================
create table public.transaction_items (
  id             uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  direction      text not null check (direction in ('in', 'out')),
  card_name      text not null,
  card_type      text not null check (card_type in ('single', 'slab')),
  condition      text,
  grade          text,
  price          numeric(10,2) not null default 0,
  cash_amount    numeric(10,2) not null default 0,
  created_at     timestamptz not null default now()
);

-- ============================================================
-- VIEWS
-- ============================================================

-- inventory: qty held per card identity per workspace
create or replace view public.inventory as
select
  t.workspace_id,
  ti.card_name,
  ti.card_type,
  ti.condition,
  ti.grade,
  sum(case when ti.direction = 'in'  then 1 else 0 end) -
  sum(case when ti.direction = 'out' then 1 else 0 end) as qty_held,
  avg(case when ti.direction = 'in' then ti.price end)  as avg_cost_basis
from public.transaction_items ti
join public.transactions t on t.id = ti.transaction_id
group by
  t.workspace_id,
  ti.card_name,
  ti.card_type,
  ti.condition,
  ti.grade;

-- pnl_summary: realized P&L per card identity per workspace
create or replace view public.pnl_summary as
select
  t.workspace_id,
  ti_out.card_name,
  ti_out.card_type,
  ti_out.condition,
  ti_out.grade,
  avg(ti_in.price)                          as avg_cost_basis,
  avg(ti_out.price)                         as avg_sale_price,
  sum(ti_out.price - ti_in.price)           as realized_pnl,
  count(*)                                  as units_sold
from public.transaction_items ti_out
join public.transactions t          on t.id = ti_out.transaction_id
-- match cost basis from most-recent acquisition by card identity
join public.transaction_items ti_in on
  ti_in.card_name  = ti_out.card_name  and
  ti_in.card_type  = ti_out.card_type  and
  coalesce(ti_in.condition, '') = coalesce(ti_out.condition, '') and
  coalesce(ti_in.grade, '')     = coalesce(ti_out.grade, '')     and
  ti_in.direction  = 'in'
join public.transactions t_in on
  t_in.id = ti_in.transaction_id and
  t_in.workspace_id = t.workspace_id
where ti_out.direction = 'out'
group by
  t.workspace_id,
  ti_out.card_name,
  ti_out.card_type,
  ti_out.condition,
  ti_out.grade;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles          enable row level security;
alter table public.workspaces        enable row level security;
alter table public.workspace_members enable row level security;
alter table public.transactions      enable row level security;
alter table public.transaction_items enable row level security;

-- Helper: is the calling user a member of a workspace?
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = auth.uid()
  );
$$;

-- profiles: users can read/update their own row
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());
-- allow members to read each other's display names
create policy "profiles_select_members" on public.profiles
  for select using (
    exists (
      select 1 from public.workspace_members wm1
      join public.workspace_members wm2 on wm1.workspace_id = wm2.workspace_id
      where wm1.user_id = auth.uid() and wm2.user_id = profiles.id
    )
  );

-- workspaces: readable/writable by members
create policy "workspaces_select" on public.workspaces
  for select using (public.is_workspace_member(id));
create policy "workspaces_insert" on public.workspaces
  for insert with check (created_by = auth.uid());
create policy "workspaces_update" on public.workspaces
  for update using (public.is_workspace_member(id));

-- workspace_members: members can see their workspace's roster; anyone can insert (join)
create policy "wm_select" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));
create policy "wm_insert" on public.workspace_members
  for insert with check (user_id = auth.uid());

-- transactions: workspace members only
create policy "transactions_select" on public.transactions
  for select using (public.is_workspace_member(workspace_id));
create policy "transactions_insert" on public.transactions
  for insert with check (
    public.is_workspace_member(workspace_id) and logged_by = auth.uid()
  );
create policy "transactions_update" on public.transactions
  for update using (public.is_workspace_member(workspace_id));
create policy "transactions_delete" on public.transactions
  for delete using (public.is_workspace_member(workspace_id));

-- transaction_items: workspace members only (via parent transaction)
create policy "items_select" on public.transaction_items
  for select using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_insert" on public.transaction_items
  for insert with check (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_update" on public.transaction_items
  for update using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_delete" on public.transaction_items
  for delete using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );

-- ============================================================
-- STORAGE
-- ============================================================
-- Run this in the Supabase dashboard Storage section, or via the Management API:
-- 1. Create bucket "card-photos" with public = true
-- 2. Add storage policy: members can upload to their workspace folder
--    Path convention: {workspace_id}/{transaction_id}/{filename}
--
-- SQL (run in Supabase SQL editor under storage schema):
-- insert into storage.buckets (id, name, public) values ('card-photos', 'card-photos', true);
```

- [ ] **Step 2: Apply schema in Supabase dashboard**

1. Open your Supabase project → SQL Editor
2. Paste the entire `supabase/schema.sql` content
3. Click **Run**
4. Verify tables appear in Table Editor: `profiles`, `workspaces`, `workspace_members`, `transactions`, `transaction_items`
5. Verify views: `inventory`, `pnl_summary`
6. Create the `card-photos` storage bucket: Storage → New bucket → name `card-photos`, toggle Public

- [ ] **Step 3: Commit**

```bash
git add supabase/schema.sql
git commit -m "chore: add Supabase schema, views, and RLS policies"
```

---

### Task 3: Theme + Supabase Client

**Files:**
- Create: `src/theme.js`
- Create: `src/lib/supabase.js`

- [ ] **Step 1: Create `src/theme.js`**

```bash
mkdir -p src/lib src/context src/components src/screens/auth src/screens/transaction
```

```js
// src/theme.js
export const colors = {
  background: '#FFFFFF',
  surface: '#F7F7F7',
  border: '#E8E8E8',
  textPrimary: '#111111',
  textSecondary: '#888888',
  muted: '#CCCCCC',
  buyBadge: '#C0392B',
  sellBadge: '#1A7A3A',
  tradeBadge: '#555555',
  pnlPositive: '#1A7A3A',
  pnlNegative: '#C0392B',
  lossWarningBg: '#FFF8E1',
  lossWarningBorder: '#F0AD00',
  primaryButton: '#111111',
  primaryButtonText: '#FFFFFF',
  secondaryButtonBorder: '#DDDDDD',
  activeTab: '#111111',
  inactiveTab: '#CCCCCC',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
  h2: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
  h3: { fontSize: 18, fontWeight: '600', color: colors.textPrimary },
  body: { fontSize: 15, color: colors.textPrimary },
  caption: { fontSize: 13, color: colors.textSecondary },
  label: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
};
```

- [ ] **Step 2: Create `src/lib/supabase.js`**

Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with values from your Supabase project Settings → API.

```js
// src/lib/supabase.js
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ── Auth ─────────────────────────────────────────────────────
export const signIn = (email, password) =>
  supabase.auth.signInWithPassword({ email, password });

export const signUp = (email, password) =>
  supabase.auth.signUp({ email, password });

export const signOut = () => supabase.auth.signOut();

export const resetPassword = (email) =>
  supabase.auth.resetPasswordForEmail(email);

// ── Profiles ─────────────────────────────────────────────────
export const getProfile = (userId) =>
  supabase.from('profiles').select('*').eq('id', userId).single();

export const updateProfile = (userId, updates) =>
  supabase.from('profiles').update(updates).eq('id', userId);

// ── Workspaces ───────────────────────────────────────────────
export const createWorkspace = async (name, userId) => {
  const { data: ws, error: wsErr } = await supabase
    .from('workspaces')
    .insert({ name, created_by: userId })
    .select()
    .single();
  if (wsErr) return { error: wsErr };
  const { error: memErr } = await supabase
    .from('workspace_members')
    .insert({ workspace_id: ws.id, user_id: userId });
  return memErr ? { error: memErr } : { data: ws };
};

export const joinWorkspace = async (inviteCode, userId) => {
  const { data: ws, error: wsErr } = await supabase
    .from('workspaces')
    .select('id')
    .eq('invite_code', inviteCode.toUpperCase())
    .single();
  if (wsErr) return { error: wsErr };
  const { error: memErr } = await supabase
    .from('workspace_members')
    .insert({ workspace_id: ws.id, user_id: userId });
  return memErr ? { error: memErr } : { data: ws };
};

export const getWorkspaceForUser = (userId) =>
  supabase
    .from('workspace_members')
    .select('workspace_id, workspaces(*)')
    .eq('user_id', userId)
    .limit(1)
    .single();

export const getWorkspaceMembers = (workspaceId) =>
  supabase
    .from('workspace_members')
    .select('user_id, joined_at, profiles(display_name, email)')
    .eq('workspace_id', workspaceId);

export const updateWorkspaceName = (workspaceId, name) =>
  supabase.from('workspaces').update({ name }).eq('id', workspaceId);

// ── Transactions ─────────────────────────────────────────────
export const getRecentTransactions = (workspaceId, limit = 10) =>
  supabase
    .from('transactions')
    .select('*, transaction_items(*), profiles(display_name)')
    .eq('workspace_id', workspaceId)
    .order('occurred_at', { ascending: false })
    .limit(limit);

export const getTransaction = (transactionId) =>
  supabase
    .from('transactions')
    .select('*, transaction_items(*), profiles(display_name)')
    .eq('id', transactionId)
    .single();

export const insertTransaction = async (transaction, items) => {
  const { data: tx, error: txErr } = await supabase
    .from('transactions')
    .insert(transaction)
    .select()
    .single();
  if (txErr) return { error: txErr };
  const { error: itemsErr } = await supabase
    .from('transaction_items')
    .insert(items.map((item) => ({ ...item, transaction_id: tx.id })));
  return itemsErr ? { error: itemsErr } : { data: tx };
};

export const deleteTransaction = (transactionId) =>
  supabase.from('transactions').delete().eq('id', transactionId);

export const upsertTransaction = async (transactionId, transaction, items) => {
  const { error: delErr } = await deleteTransaction(transactionId);
  if (delErr) return { error: delErr };
  return insertTransaction(transaction, items);
};

// ── Inventory ────────────────────────────────────────────────
export const getInventory = (workspaceId) =>
  supabase
    .from('inventory')
    .select('*')
    .eq('workspace_id', workspaceId)
    .gt('qty_held', 0);

export const getInventoryHistory = (workspaceId) =>
  supabase
    .from('inventory')
    .select('*')
    .eq('workspace_id', workspaceId)
    .lte('qty_held', 0);

// ── P&L ──────────────────────────────────────────────────────
export const getPnlSummary = (workspaceId) =>
  supabase
    .from('pnl_summary')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('realized_pnl', { ascending: false });

// ── Storage ──────────────────────────────────────────────────
export const uploadCardPhoto = async (workspaceId, transactionId, uri) => {
  const filename = `${workspaceId}/${transactionId}/${Date.now()}.jpg`;
  const response = await fetch(uri);
  const blob = await response.blob();
  const { error } = await supabase.storage
    .from('card-photos')
    .upload(filename, blob, { contentType: 'image/jpeg', upsert: true });
  if (error) return { error };
  const { data } = supabase.storage.from('card-photos').getPublicUrl(filename);
  return { data: data.publicUrl };
};
```

- [ ] **Step 3: Commit**

```bash
git add src/theme.js src/lib/supabase.js
git commit -m "chore: add theme tokens and Supabase client helpers"
```

---

### Task 4: AuthContext

**Files:**
- Create: `src/context/AuthContext.js`

- [ ] **Step 1: Create `src/context/AuthContext.js`**

```js
// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, getWorkspaceForUser, getProfile } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadUserData(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (session) loadUserData(session.user.id);
        else {
          setProfile(null);
          setWorkspace(null);
          setLoading(false);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  async function loadUserData(userId) {
    setLoading(true);
    const [profileRes, wsRes] = await Promise.all([
      getProfile(userId),
      getWorkspaceForUser(userId),
    ]);
    setProfile(profileRes.data ?? null);
    setWorkspace(wsRes.data?.workspaces ?? null);
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{ session, profile, workspace, loading, loadUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

- [ ] **Step 2: Commit**

```bash
git add src/context/AuthContext.js
git commit -m "chore: add AuthContext with session + workspace state"
```

---

### Task 5: Shared Components (Stubs)

**Files:**
- Create: `src/components/ScreenHeader.js`
- Create: `src/components/PrimaryButton.js`
- Create: `src/components/CardInput.js`
- Create: `src/components/CardEntryBlock.js`
- Create: `src/components/LossWarningBanner.js`

- [ ] **Step 1: Create `src/components/ScreenHeader.js`**

```js
// src/components/ScreenHeader.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography, spacing } from '../theme';

export default function ScreenHeader({ title, subtitle, rightAction }) {
  return (
    <View style={styles.container}>
      <View style={styles.text}>
        <Text style={typography.h2}>{title}</Text>
        {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
      </View>
      {rightAction ?? null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: { flex: 1 },
});
```

- [ ] **Step 2: Create `src/components/PrimaryButton.js`**

```js
// src/components/PrimaryButton.js
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function PrimaryButton({ title, onPress, loading = false, variant = 'primary' }) {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[styles.base, isPrimary ? styles.primary : styles.secondary]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color={isPrimary ? colors.primaryButtonText : colors.textPrimary} />
        : <Text style={[styles.text, !isPrimary && styles.secondaryText]}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.primaryButton },
  secondary: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.secondaryButtonBorder,
  },
  text: { ...typography.body, color: colors.primaryButtonText, fontWeight: '600' },
  secondaryText: { color: colors.textPrimary },
});
```

- [ ] **Step 3: Create `src/components/CardInput.js`**

```js
// src/components/CardInput.js
import React from 'react';
import { TextInput, StyleSheet, View, Text } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function CardInput({ label, value, onChangeText, placeholder, keyboardType = 'default', ...props }) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.sm },
  label: { ...typography.label, marginBottom: 4 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    ...typography.body,
  },
});
```

- [ ] **Step 4: Create `src/components/CardEntryBlock.js`**

```js
// src/components/CardEntryBlock.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CardInput from './CardInput';
import { colors, spacing, typography } from '../theme';

export default function CardEntryBlock({ card, onChange, onRemove, showRemove }) {
  // card: { cardType, cardName, condition, grade, price }
  const isSlab = card.cardType === 'slab';

  return (
    <View style={styles.container}>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typePill, !isSlab && styles.typePillActive]}
          onPress={() => onChange({ ...card, cardType: 'single' })}
        >
          <Text style={!isSlab ? styles.typePillTextActive : styles.typePillText}>Single</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typePill, isSlab && styles.typePillActive]}
          onPress={() => onChange({ ...card, cardType: 'slab' })}
        >
          <Text style={isSlab ? styles.typePillTextActive : styles.typePillText}>Slab</Text>
        </TouchableOpacity>
        {showRemove && (
          <TouchableOpacity onPress={onRemove} style={styles.trash}>
            <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <CardInput
        label="Card Name + Number"
        value={card.cardName}
        onChangeText={(v) => onChange({ ...card, cardName: v })}
        placeholder="e.g. Charizard 91"
      />
      {!isSlab && (
        <CardInput
          label="Condition"
          value={card.condition}
          onChangeText={(v) => onChange({ ...card, condition: v })}
          placeholder="e.g. Near Mint"
        />
      )}
      {isSlab && (
        <CardInput
          label="Grade"
          value={card.grade}
          onChangeText={(v) => onChange({ ...card, grade: v })}
          placeholder="e.g. PSA 10"
        />
      )}
      <CardInput
        label="Price"
        value={card.price}
        onChangeText={(v) => onChange({ ...card, price: v })}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeRow: { flexDirection: 'row', marginBottom: spacing.sm, alignItems: 'center' },
  typePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  typePillActive: { backgroundColor: colors.primaryButton, borderColor: colors.primaryButton },
  typePillText: { ...typography.caption, color: colors.textSecondary },
  typePillTextActive: { ...typography.caption, color: colors.primaryButtonText, fontWeight: '600' },
  trash: { marginLeft: 'auto', padding: spacing.xs },
});
```

- [ ] **Step 5: Create `src/components/LossWarningBanner.js`**

```js
// src/components/LossWarningBanner.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';

export default function LossWarningBanner({ warnings }) {
  // warnings: [{ cardName, costBasis, salePrice }]
  if (!warnings || warnings.length === 0) return null;
  return (
    <View style={styles.container}>
      <Ionicons name="warning-outline" size={18} color={colors.lossWarningBorder} style={styles.icon} />
      <View style={styles.content}>
        {warnings.map((w, i) => (
          <Text key={i} style={styles.text}>
            {`Selling at a loss — ${w.cardName} cost $${w.costBasis}, selling for $${w.salePrice} (−$${(w.costBasis - w.salePrice).toFixed(2)})`}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.lossWarningBg,
    borderWidth: 1,
    borderColor: colors.lossWarningBorder,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  icon: { marginRight: spacing.sm, marginTop: 2 },
  content: { flex: 1 },
  text: { ...typography.caption, color: colors.textPrimary, marginBottom: 2 },
});
```

- [ ] **Step 6: Commit**

```bash
git add src/components/
git commit -m "chore: add shared component stubs"
```

---

### Task 6: Auth Screens (Stubs)

**Files:**
- Create: `src/screens/auth/SignInScreen.js`
- Create: `src/screens/auth/OnboardingScreen.js`
- Create: `src/screens/auth/CreateWorkspaceScreen.js`
- Create: `src/screens/auth/JoinWorkspaceScreen.js`

- [ ] **Step 1: Create `src/screens/auth/SignInScreen.js`**

```js
// src/screens/auth/SignInScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';
import { signIn, signUp } from '../../lib/supabase';

export default function SignInScreen() {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    setLoading(true);
    const fn = mode === 'signin' ? signIn : signUp;
    const { error: e } = await fn(email, password);
    if (e) setError(e.message);
    setLoading(false);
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
```

- [ ] **Step 2: Create `src/screens/auth/OnboardingScreen.js`**

```js
// src/screens/auth/OnboardingScreen.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

export default function OnboardingScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={[typography.h1, styles.title]}>Welcome</Text>
      <Text style={[typography.caption, styles.sub]}>Set up your shared workspace</Text>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CreateWorkspace')}>
        <Ionicons name="add-circle-outline" size={32} color={colors.textPrimary} />
        <Text style={[typography.h3, styles.cardTitle]}>Create a workspace</Text>
        <Text style={typography.caption}>Start a new shared inventory</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('JoinWorkspace')}>
        <Ionicons name="people-outline" size={32} color={colors.textPrimary} />
        <Text style={[typography.h3, styles.cardTitle]}>Join a workspace</Text>
        <Text style={typography.caption}>Enter an invite code from your partner</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.xl, backgroundColor: colors.background, justifyContent: 'center' },
  title: { marginBottom: spacing.xs },
  sub: { marginBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cardTitle: { marginTop: spacing.sm, marginBottom: spacing.xs },
});
```

- [ ] **Step 3: Create `src/screens/auth/CreateWorkspaceScreen.js`**

```js
// src/screens/auth/CreateWorkspaceScreen.js
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import CardInput from '../../components/CardInput';
import PrimaryButton from '../../components/PrimaryButton';
import ScreenHeader from '../../components/ScreenHeader';
import { colors, spacing } from '../../theme';
import { createWorkspace } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function CreateWorkspaceScreen() {
  const { session, loadUserData } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!name.trim()) return setError('Please enter a workspace name.');
    setLoading(true);
    setError('');
    const { error: e } = await createWorkspace(name.trim(), session.user.id);
    if (e) { setError(e.message); setLoading(false); return; }
    await loadUserData(session.user.id);
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Create Workspace" />
      <View style={styles.body}>
        <CardInput label="Workspace Name" value={name} onChangeText={setName} placeholder="e.g. Ryan's Shop" />
        {error ? null : null}
        <PrimaryButton title="Create" onPress={handleCreate} loading={loading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.md },
});
```

- [ ] **Step 4: Create `src/screens/auth/JoinWorkspaceScreen.js`**

```js
// src/screens/auth/JoinWorkspaceScreen.js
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
    setLoading(true);
    setError('');
    const { error: e } = await joinWorkspace(code.trim(), session.user.id);
    if (e) { setError(e.message); setLoading(false); return; }
    await loadUserData(session.user.id);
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
```

- [ ] **Step 5: Commit**

```bash
git add src/screens/auth/
git commit -m "chore: add auth screen stubs"
```

---

### Task 7: Main Tab Screens (Stubs)

**Files:**
- Create: `src/screens/HomeScreen.js`
- Create: `src/screens/InventoryScreen.js`
- Create: `src/screens/PnLScreen.js`
- Create: `src/screens/CardDetailScreen.js`
- Create: `src/screens/TransactionDetailScreen.js`
- Create: `src/screens/SettingsScreen.js`

- [ ] **Step 1: Create `src/screens/HomeScreen.js`**

```js
// src/screens/HomeScreen.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../theme';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { workspace } = useAuth();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={typography.h2}>Card Tracker</Text>
          <Text style={typography.caption}>{workspace?.name ?? ''}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('TransactionType')} style={styles.addBtn}>
          <Ionicons name="add" size={24} color={colors.primaryButtonText} />
        </TouchableOpacity>
      </View>
      <Text style={[typography.caption, styles.placeholder]}>Home — TODO: recent transactions</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  addBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.primaryButton,
    alignItems: 'center', justifyContent: 'center',
  },
  placeholder: { padding: spacing.md },
});
```

- [ ] **Step 2: Create `src/screens/InventoryScreen.js`**

```js
// src/screens/InventoryScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function InventoryScreen({ navigation }) {
  const [tab, setTab] = useState('held'); // 'held' | 'history'
  return (
    <View style={styles.container}>
      <View style={styles.segmented}>
        {['held', 'history'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.seg, tab === t && styles.segActive]}
            onPress={() => setTab(t)}
          >
            <Text style={tab === t ? styles.segTextActive : styles.segText}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[typography.caption, styles.placeholder]}>
        Inventory — {tab} — TODO
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  segmented: {
    flexDirection: 'row',
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seg: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 7 },
  segActive: { backgroundColor: colors.primaryButton },
  segText: { ...typography.body, color: colors.textSecondary },
  segTextActive: { ...typography.body, color: colors.primaryButtonText, fontWeight: '600' },
  placeholder: { padding: spacing.md },
});
```

- [ ] **Step 3: Create `src/screens/PnLScreen.js`**

```js
// src/screens/PnLScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function PnLScreen() {
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>P&amp;L</Text>
      <Text style={[typography.caption, styles.placeholder]}>P&L summary — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
```

- [ ] **Step 4: Create `src/screens/CardDetailScreen.js`**

```js
// src/screens/CardDetailScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function CardDetailScreen({ route }) {
  const card = route?.params?.card;
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>{card?.card_name ?? 'Card Detail'}</Text>
      <Text style={typography.caption}>{card?.card_type} · {card?.condition ?? card?.grade}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Card detail — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
```

- [ ] **Step 5: Create `src/screens/TransactionDetailScreen.js`**

```js
// src/screens/TransactionDetailScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function TransactionDetailScreen({ route }) {
  const transactionId = route?.params?.transactionId;
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>Transaction Detail</Text>
      <Text style={typography.caption}>{transactionId}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Transaction detail — TODO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm },
});
```

- [ ] **Step 6: Create `src/screens/SettingsScreen.js`**

```js
// src/screens/SettingsScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, typography } from '../theme';
import { signOut } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function SettingsScreen() {
  const { profile, workspace } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={typography.h2}>Settings</Text>
      <Text style={typography.caption}>{profile?.display_name ?? profile?.email}</Text>
      <Text style={typography.caption}>{workspace?.name}</Text>
      <Text style={[typography.caption, styles.placeholder]}>Settings — TODO</Text>
      <PrimaryButton title="Sign Out" onPress={signOut} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  placeholder: { marginTop: spacing.sm, marginBottom: spacing.xl },
});
```

- [ ] **Step 7: Commit**

```bash
git add src/screens/HomeScreen.js src/screens/InventoryScreen.js src/screens/PnLScreen.js src/screens/CardDetailScreen.js src/screens/TransactionDetailScreen.js src/screens/SettingsScreen.js
git commit -m "chore: add main tab screen stubs"
```

---

### Task 8: Transaction Flow Screens (Stubs)

**Files:**
- Create: `src/screens/transaction/TransactionTypeScreen.js`
- Create: `src/screens/transaction/PhotoScreen.js`
- Create: `src/screens/transaction/CardEntryScreen.js`
- Create: `src/screens/transaction/InventoryPickerScreen.js`
- Create: `src/screens/transaction/ReviewScreen.js`

- [ ] **Step 1: Create `src/screens/transaction/TransactionTypeScreen.js`**

```js
// src/screens/transaction/TransactionTypeScreen.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

const TYPES = [
  { key: 'buy', icon: 'cart-outline', label: 'Buy', description: 'Log cards you purchased' },
  { key: 'sell', icon: 'cash-outline', label: 'Sell', description: 'Log cards you sold' },
  { key: 'trade', icon: 'swap-horizontal-outline', label: 'Trade', description: 'Log a card trade' },
];

export default function TransactionTypeScreen({ navigation }) {
  function handleSelect(type) {
    navigation.navigate('Photo', { type });
  }
  return (
    <View style={styles.container}>
      <Text style={[typography.h2, styles.title]}>Log a Transaction</Text>
      {TYPES.map((t) => (
        <TouchableOpacity key={t.key} style={styles.card} onPress={() => handleSelect(t.key)}>
          <Ionicons name={t.icon} size={28} color={colors.textPrimary} style={styles.icon} />
          <View style={styles.cardText}>
            <Text style={typography.h3}>{t.label}</Text>
            <Text style={typography.caption}>{t.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  title: { marginBottom: spacing.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  icon: { marginRight: spacing.md },
  cardText: { flex: 1 },
});
```

- [ ] **Step 2: Create `src/screens/transaction/PhotoScreen.js`**

```js
// src/screens/transaction/PhotoScreen.js
import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function PhotoScreen({ navigation, route }) {
  const { type } = route.params;
  const [photoUri, setPhotoUri] = useState(null);

  async function pickFromCamera() {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }
  async function pickFromLibrary() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  function handleNext() {
    const nextScreen = type === 'sell' ? 'InventoryPicker' : 'CardEntry';
    navigation.navigate(nextScreen, { type, photoUri });
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.step]}>Step 1 of 3 — Photo</Text>
      <View style={styles.photoArea}>
        {photoUri
          ? <Image source={{ uri: photoUri }} style={styles.preview} />
          : <Ionicons name="camera-outline" size={48} color={colors.muted} />
        }
      </View>
      <View style={styles.row}>
        <TouchableOpacity style={styles.iconBtn} onPress={pickFromCamera}>
          <Ionicons name="camera-outline" size={24} color={colors.textPrimary} />
          <Text style={typography.caption}>Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={pickFromLibrary}>
          <Ionicons name="images-outline" size={24} color={colors.textPrimary} />
          <Text style={typography.caption}>Library</Text>
        </TouchableOpacity>
      </View>
      <PrimaryButton title="Next →" onPress={handleNext} />
      <PrimaryButton title="Skip Photo →" onPress={() => handleNext()} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  step: { marginBottom: spacing.md },
  photoArea: {
    height: 220,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  preview: { width: '100%', height: '100%', resizeMode: 'cover' },
  row: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.md },
  iconBtn: { alignItems: 'center', marginHorizontal: spacing.lg },
});
```

- [ ] **Step 3: Create `src/screens/transaction/CardEntryScreen.js`**

```js
// src/screens/transaction/CardEntryScreen.js
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import CardEntryBlock from '../../components/CardEntryBlock';
import PrimaryButton from '../../components/PrimaryButton';
import CardInput from '../../components/CardInput';
import { colors, spacing, typography } from '../../theme';

const EMPTY_CARD = () => ({ cardType: 'single', cardName: '', condition: '', grade: '', price: '' });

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
          key={i}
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
  directionText: { color: '#fff', ...typography.caption, fontWeight: '600' },
  addLink: { marginBottom: spacing.md },
  addLinkText: { ...typography.body, color: colors.primaryButton, fontWeight: '600' },
});
```

- [ ] **Step 4: Create `src/screens/transaction/InventoryPickerScreen.js`**

```js
// src/screens/transaction/InventoryPickerScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function InventoryPickerScreen({ navigation, route }) {
  const { type, photoUri, inCards, cashReceived } = route.params ?? {};
  const isTrade = type === 'trade';

  function handleNext(outCards = []) {
    navigation.navigate('Review', { type, photoUri, inCards, outCards, cashReceived });
  }

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.step]}>Step 2 of 3 — Cards</Text>
      <Text style={typography.h3}>
        {isTrade ? 'Cards You Gave' : 'Cards Being Sold'}
      </Text>
      {isTrade && (
        <View style={styles.directionPill}>
          <Text style={styles.directionText}>Given away (out)</Text>
        </View>
      )}
      <Text style={[typography.caption, styles.placeholder]}>Inventory picker — TODO</Text>
      <PrimaryButton title="Review →" onPress={() => handleNext()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  step: { marginBottom: spacing.sm },
  directionPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.buyBadge,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginVertical: spacing.sm,
  },
  directionText: { color: '#fff', ...typography.caption, fontWeight: '600' },
  placeholder: { marginTop: spacing.md, flex: 1 },
});
```

- [ ] **Step 5: Create `src/screens/transaction/ReviewScreen.js`**

```js
// src/screens/transaction/ReviewScreen.js
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import LossWarningBanner from '../../components/LossWarningBanner';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../theme';

export default function ReviewScreen({ navigation, route }) {
  const { type, photoUri, inCards = [], outCards = [], cashReceived, cashPaid } = route.params ?? {};

  function handleSave() {
    // TODO: implement save logic
    navigation.popToTop();
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[typography.caption, styles.step]}>Step 3 of 3 — Review</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{type?.toUpperCase()}</Text>
      </View>
      <LossWarningBanner warnings={[]} />
      <Text style={[typography.caption, styles.placeholder]}>Review details — TODO</Text>
      <PrimaryButton title="Save Transaction" onPress={handleSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md },
  step: { marginBottom: spacing.sm },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.tradeBadge,
    borderRadius: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.md,
  },
  badgeText: { color: '#fff', ...typography.caption, fontWeight: '700' },
  placeholder: { marginTop: spacing.md, marginBottom: spacing.lg },
});
```

- [ ] **Step 6: Commit**

```bash
git add src/screens/transaction/
git commit -m "chore: add transaction flow screen stubs"
```

---

### Task 9: App.js Root Navigator

**Files:**
- Create: `App.js`

- [ ] **Step 1: Create `App.js`**

```js
// App.js
import 'react-native-gesture-handler';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors } from './src/theme';

// Auth screens
import SignInScreen from './src/screens/auth/SignInScreen';
import OnboardingScreen from './src/screens/auth/OnboardingScreen';
import CreateWorkspaceScreen from './src/screens/auth/CreateWorkspaceScreen';
import JoinWorkspaceScreen from './src/screens/auth/JoinWorkspaceScreen';

// Tab screens
import HomeScreen from './src/screens/HomeScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import PnLScreen from './src/screens/PnLScreen';

// Stack screens
import CardDetailScreen from './src/screens/CardDetailScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Transaction flow
import TransactionTypeScreen from './src/screens/transaction/TransactionTypeScreen';
import PhotoScreen from './src/screens/transaction/PhotoScreen';
import CardEntryScreen from './src/screens/transaction/CardEntryScreen';
import InventoryPickerScreen from './src/screens/transaction/InventoryPickerScreen';
import ReviewScreen from './src/screens/transaction/ReviewScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const linking = {
  prefixes: [Linking.createURL('/'), 'cardtracker://'],
  config: {
    screens: {
      JoinWorkspace: 'join/:inviteCode',
    },
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons = { Home: 'home-outline', Inventory: 'albums-outline', PnL: 'bar-chart-outline' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.activeTab,
        tabBarInactiveTintColor: colors.inactiveTab,
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Inventory" component={InventoryScreen} />
      <Tab.Screen name="PnL" component={PnLScreen} options={{ tabBarLabel: 'P&L' }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { session, workspace, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primaryButton} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        // Auth flow
        <>
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="CreateWorkspace" component={CreateWorkspaceScreen} />
          <Stack.Screen name="JoinWorkspace" component={JoinWorkspaceScreen} />
        </>
      ) : !workspace ? (
        // Workspace setup
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="CreateWorkspace" component={CreateWorkspaceScreen} />
          <Stack.Screen name="JoinWorkspace" component={JoinWorkspaceScreen} />
        </>
      ) : (
        // Main app
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ presentation: 'modal', headerShown: true, title: 'Settings' }} />
          <Stack.Screen name="CardDetail" component={CardDetailScreen} options={{ headerShown: true, title: 'Card Detail' }} />
          <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} options={{ headerShown: true, title: 'Transaction' }} />
          <Stack.Screen name="TransactionType" component={TransactionTypeScreen} options={{ headerShown: true, title: 'Log Transaction' }} />
          <Stack.Screen name="Photo" component={PhotoScreen} options={{ headerShown: true, title: 'Add Photo' }} />
          <Stack.Screen name="CardEntry" component={CardEntryScreen} options={{ headerShown: true, title: 'Cards' }} />
          <Stack.Screen name="InventoryPicker" component={InventoryPickerScreen} options={{ headerShown: true, title: 'Select Cards' }} />
          <Stack.Screen name="Review" component={ReviewScreen} options={{ headerShown: true, title: 'Review' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer linking={linking}>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
```

- [ ] **Step 2: Install dependencies**

```bash
npx expo install
```

This resolves all deps in `package.json` to versions compatible with your Expo SDK.

- [ ] **Step 3: Verify the app starts**

```bash
npx expo start
```

Expected: Metro bundler starts, QR code shown. Scan with Expo Go or open in a simulator. You should see the Sign In screen (since no session exists yet).

- [ ] **Step 4: Commit**

```bash
git add App.js
git commit -m "chore: add root App.js with auth gate + navigation shell"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task |
|---|---|
| Auth: Sign In / Sign Up | Task 6 — SignInScreen |
| Auth: Forgot password | SignInScreen (resetPassword imported, UI TODO) |
| Onboarding: create or join | Task 6 — OnboardingScreen |
| Create workspace + invite code | Task 6 — CreateWorkspaceScreen + supabase.js |
| Join workspace via invite code | Task 6 — JoinWorkspaceScreen + supabase.js |
| Deep link `cardtracker://join/{code}` | Task 9 — App.js linking config |
| Home tab: recent transactions | Task 7 — HomeScreen (stub, TODO) |
| Inventory tab: Held / History | Task 7 — InventoryScreen (stub, TODO) |
| P&L tab | Task 7 — PnLScreen (stub, TODO) |
| Transaction type selector | Task 8 — TransactionTypeScreen |
| Photo step | Task 8 — PhotoScreen |
| Card entry (Buy / Trade-In) | Task 8 — CardEntryScreen |
| Inventory picker (Sell / Trade-Out) | Task 8 — InventoryPickerScreen (stub, TODO) |
| Review + save | Task 8 — ReviewScreen (stub, TODO) |
| Loss warning banner | Task 5 — LossWarningBanner |
| Card detail | Task 7 — CardDetailScreen (stub) |
| Transaction detail | Task 7 — TransactionDetailScreen (stub) |
| Settings | Task 7 — SettingsScreen (stub) |
| Supabase schema: all tables | Task 2 |
| RLS policies | Task 2 |
| `inventory` view | Task 2 |
| `pnl_summary` view | Task 2 |
| Theme tokens | Task 3 |
| All file-structure paths from spec | All tasks |

**Gaps (left as TODO stubs — implementation is next phase):**
- HomeScreen: real transaction list with P&L deltas
- InventoryScreen: real inventory data with search + sections
- PnLScreen: real P&L grid + per-card list
- InventoryPickerScreen: real inventory list with checkboxes + price inline input
- ReviewScreen: real totals block, P&L calculation, photo upload, Supabase save
- TransactionDetailScreen: real detail view + edit + delete
- CardDetailScreen: real card history
- SettingsScreen: display name edit, workspace name edit, invite code display, members list, email invite
- SignInScreen: forgot password flow
- Placeholder PNG assets in `assets/`

All gaps are intentional — this scaffold gives a running navigation shell. Business logic is the next phase.
