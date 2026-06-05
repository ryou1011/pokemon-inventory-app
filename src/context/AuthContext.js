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
