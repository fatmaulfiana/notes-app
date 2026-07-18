import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export default function AuthForm() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        setMessage("Akun dibuat! Cek email kamu untuk konfirmasi (jika diaktifkan), lalu masuk.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-illustration">
        <div>
          <div className="deco-title">
            Setiap ide<br />layak<span> dicatat.</span>
          </div>
          <p className="deco-caption" style={{ marginTop: 14 }}>
            Catatan pribadimu tersimpan aman di cloud — hanya kamu yang bisa membacanya.
          </p>
        </div>

        {/* dekorasi sticky-note kecil */}
        <div className="deco-note" style={{
          width: 78, height: 78, background: "#FBE79A", top: 40, right: -18,
          transform: "rotate(14deg)",
        }} />
        <div className="deco-note" style={{
          width: 64, height: 64, background: "#F4C6CE", bottom: 90, right: 30,
          transform: "rotate(-10deg)",
        }} />
        <div className="deco-note" style={{
          width: 56, height: 56, background: "#BFE0EE", bottom: 30, left: -14,
          transform: "rotate(8deg)",
        }} />

        <p className="deco-caption">🔒 Diamankan dengan Supabase Auth &amp; Row Level Security</p>
      </div>

      <div className="auth-card">
        <h1 className="brand-title">Catatan<span>.</span></h1>
        <p className="brand-sub">Buku catatan pribadimu, di mana saja, kapan saja.</p>

        <div className="tabs">
          <button
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => setMode("login")}
            type="button"
          >
            Masuk
          </button>
          <button
            className={mode === "signup" ? "tab active" : "tab"}
            onClick={() => setMode("signup")}
            type="button"
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <div className="input-wrap">
              <MailIcon />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com"
              />
            </div>
          </label>
          <label>
            Kata sandi
            <div className="input-wrap">
              <LockIcon />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="minimal 6 karakter"
              />
            </div>
          </label>

          {error && <div className="alert error">⚠️ {error}</div>}
          {message && <div className="alert success">✅ {message}</div>}

          <button type="submit" className="primary-btn" disabled={busy}>
            {busy ? "Memproses..." : mode === "login" ? "Masuk" : "Buat akun"}
          </button>
        </form>
      </div>
    </div>
  );
}
