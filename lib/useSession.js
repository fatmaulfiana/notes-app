import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

/**
 * useSession
 * Hook kecil untuk melacak status login pengguna secara reaktif.
 * Supabase menyimpan session di localStorage dan otomatis refresh token,
 * hook ini hanya "mendengarkan" perubahan status tersebut.
 */
export function useSession() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  return { session, loading };
}
