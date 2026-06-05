import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Must be the bare project URL — supabase-js appends /rest/v1, /auth/v1,
// /storage/v1 itself. Do NOT include a path suffix here.
const SUPABASE_URL = 'https://ofzqhbpgihztnfhnklbp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9menFoYnBnaWh6dG5maG5rbGJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2Mjk5NjYsImV4cCI6MjA5NjIwNTk2Nn0.XOEPXWIQLkkFU6TANAXVAuamBSo2lxJRFwZ4tO7u3JI';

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
