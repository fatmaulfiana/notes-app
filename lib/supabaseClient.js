/**
 * lib/supabaseClient.js
 *
 * Inisialisasi Supabase client di sisi browser.
 * NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY diambil dari
 * project Supabase kamu (Project Settings -> API).
 *
 * PENTING: anon key ini AMAN untuk diekspos ke publik/frontend, karena
 * akses data sebenarnya dibatasi oleh Row Level Security (RLS) yang
 * didefinisikan di supabase/schema.sql — bukan oleh kerahasiaan key ini.
 * Jangan pernah menaruh "service_role" key di frontend.
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diatur. " +
    "Salin .env.local.example menjadi .env.local dan isi dengan kredensial project Supabase kamu."
  );
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");
