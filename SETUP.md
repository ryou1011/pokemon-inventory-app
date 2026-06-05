# Card Tracker — Setup Guide

Everything you need to go from zero to a running app.

---

## 1. Node.js (WSL2 — install natively, not from Windows)

Your Windows Node.js install is visible in WSL2 but won't work reliably for Expo. Install a native WSL2 version using `nvm`:

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Reload shell (or open a new terminal)
source ~/.bashrc

# Install Node 20 LTS
nvm install 20
nvm use 20
nvm alias default 20

# Verify
node --version   # should print v20.x.x
npm --version    # should print 10.x.x
```

---

## 2. Expo CLI

```bash
npm install -g expo-cli
```

---

## 3. Supabase — Create Project

1. Go to [https://supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project**.
3. Fill in:
   - **Name:** `card-tracker` (or whatever you like)
   - **Database password:** save this somewhere safe
   - **Region:** pick the closest one to you
4. Click **Create new project** and wait ~2 minutes for it to provision.

---

## 4. Supabase — Apply the Database Schema

1. In your Supabase project, click **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open `supabase/schema.sql` from this repo and paste the entire contents into the editor.
4. Click **Run** (or press `Cmd/Ctrl + Enter`).
5. You should see "Success. No rows returned."
6. Verify in **Table Editor** — you should see: `profiles`, `workspaces`, `workspace_members`, `transactions`, `transaction_items`.

---

## 5. Supabase — Create the Storage Bucket

1. In your Supabase project, click **Storage** in the left sidebar.
2. Click **New bucket**.
3. Set:
   - **Name:** `card-photos`
   - Toggle **Public bucket** to ON
4. Click **Save**.

---

## 6. Supabase — Get Your API Credentials

1. In your Supabase project, click **Settings** (gear icon) → **API**.
2. Copy:
   - **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public** key (long JWT string under "Project API keys")

---

## 7. Add Credentials to the App

Open `src/lib/supabase.js` and replace the placeholder values:

```js
// Before:
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// After (use your actual values):
const SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

> **Note:** The anon key is safe to include in mobile app code — it's public by design. Your database is protected by Row Level Security policies, not by keeping this key secret.

---

## 8. Install Dependencies

```bash
cd /home/youry/pokemon-inventory-app

# Install all packages (resolves exact versions for Expo SDK 52)
npx expo install

# If that fails, fall back to:
npm install
```

---

## 9. Install Expo Go on Your Phone

The easiest way to run the app during development:

- **iOS:** Search "Expo Go" in the App Store
- **Android:** Search "Expo Go" in the Google Play Store

Make sure your phone and your computer are on the **same Wi-Fi network**.

---

## 10. Run the App

```bash
npx expo start
```

A QR code will appear in your terminal. Scan it:
- **Android:** open the Expo Go app → "Scan QR code"
- **iPhone:** open the default Camera app and point it at the QR code

The app will bundle and load on your device. First load takes ~30 seconds; subsequent reloads are fast.

### Troubleshooting: WSL2 networking

WSL2 sometimes has trouble exposing the Metro bundler to your phone. If the QR code scan hangs, try:

```bash
# Use tunnel mode (routes through Expo's servers — slower but reliable)
npx expo start --tunnel
```

You'll need to install `@expo/ngrok` if prompted:
```bash
npm install -g @expo/ngrok
```

---

## 11. Push to GitHub

GitHub no longer supports username + password over HTTPS. Use **SSH** instead.

### Step 1 — Generate an SSH key (if you don't have one)

```bash
# Check if you already have one
ls ~/.ssh/id_ed25519.pub 2>/dev/null && echo "key exists" || echo "no key found"

# If no key, generate one:
ssh-keygen -t ed25519 -C "youryan62@gmail.com"
# Press Enter to accept the default path (~/.ssh/id_ed25519)
# Set a passphrase or press Enter for none
```

### Step 2 — Add the key to GitHub

```bash
# Print your public key
cat ~/.ssh/id_ed25519.pub
```

1. Copy the entire output (starts with `ssh-ed25519 ...`)
2. Go to **GitHub → Settings → SSH and GPG keys → New SSH key**
3. Paste it in, give it a name like "WSL2 laptop", click **Add SSH key**

### Step 3 — Test the connection

```bash
ssh -T git@github.com
# Expected: "Hi YOUR_USERNAME! You've successfully authenticated..."
```

### Step 4 — Create a GitHub repo

Go to [https://github.com/new](https://github.com/new):
- **Repository name:** `pokemon-inventory-app` (or your choice)
- **Visibility:** Private (recommended for now)
- **Do NOT** initialize with README, .gitignore, or license (the repo already has commits)

Click **Create repository**.

### Step 5 — Add the remote and push

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin git@github.com:YOUR_USERNAME/pokemon-inventory-app.git
git push -u origin master
```

---

## 12. (Optional) Android Emulator via WSL2

Running an emulator directly in WSL2 is not supported (no GPU passthrough). Options:

- **Recommended:** Use Expo Go on a physical phone (Step 9)
- **Alternative:** Install Android Studio on Windows, run the emulator there, then use `npx expo start` from WSL2 with `--tunnel` or configure the Android emulator to talk to the WSL2 IP

---

## Quick Reference

| Task | Command |
|---|---|
| Start dev server | `npx expo start` |
| Start with tunnel | `npx expo start --tunnel` |
| Start on Android | `npx expo start --android` |
| Start on iOS | `npx expo start --ios` |

## What's a TODO stub?

Most screens show "— TODO" placeholder text. That's intentional — the scaffold is wired up and navigable, but the real data-fetching logic hasn't been implemented yet. The navigation flow, auth gate, and Supabase helpers are all functional.
