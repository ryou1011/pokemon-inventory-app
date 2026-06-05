import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, getWorkspaceForUser, getProfile } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChange fires an immediate INITIAL_SESSION event with the
    // persisted session, so a separate getSession() call here would only
    // trigger a redundant, racing loadUserData. Rely on the listener alone.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (session) {
          // Defer Supabase queries out of the auth callback: the auth client
          // holds an internal lock during the callback, and awaiting other
          // Supabase calls inside it can deadlock token refresh.
          setTimeout(() => loadUserData(session.user.id), 0);
        } else {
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
