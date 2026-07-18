# Catatan — Notes App

Aplikasi catatan sederhana (Next.js + Supabase Auth + Postgres dengan Row Level
Security) — dibuat sebagai **subjek/case-study** untuk tugas *Perancangan dan
Implementasi Sistem Aman Berbasis Cloud*.

Stack: **Vercel** (frontend) + **Supabase** (database + auth) + **Cloudflare**
(firewall + SSL) + **cloud-audit-bot** (alat pengujian keamanan, project terpisah).

---

## 1. Fitur

- Daftar & login (email + password) via **Supabase Auth**
- CRUD catatan (tambah, lihat, ubah, hapus)
- Setiap pengguna **hanya bisa melihat catatannya sendiri**, ditegakkan oleh
  **Row Level Security (RLS)** di level database Postgres — bukan cuma di
  logika frontend
- Siap deploy gratis ke Vercel/Netlify

## 2. Menjalankan secara lokal

```bash
npm install
cp .env.local.example .env.local   # isi dengan kredensial Supabase kamu
npm run dev
```

Buka `http://localhost:3000`.

---

## 3. Setup Supabase (Database + Auth) — GRATIS

1. Daftar di [supabase.com](https://supabase.com) → **New project** (free tier).
2. Setelah project siap, buka **SQL Editor** → **New query** → tempel isi
   `supabase/schema.sql` dari folder ini → **Run**.
   - 📸 **Screenshot untuk laporan**: hasil query berhasil dijalankan, dan tab
     **Table Editor** yang menunjukkan tabel `notes` dengan RLS **Enabled**.
3. Buka **Authentication → Providers**, pastikan **Email** provider aktif.
   - (Opsional, disarankan untuk demo) nonaktifkan "Confirm email" di
     **Authentication → Settings** supaya bisa langsung login setelah daftar
     tanpa perlu cek inbox — jelaskan di laporan kenapa untuk demo publik
     lebih baik email confirmation tetap **aktif** di produksi sungguhan.
4. Ambil kredensial di **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - 📸 **Screenshot untuk laporan**: halaman API settings (blur/crop key asli
     sebelum ditaruh di laporan publik).
5. Cek **Database → Backups**: Supabase otomatis membuat backup harian
   walau di free tier (retensi terbatas). Screenshot halaman ini sebagai bukti
   mekanisme **backup**.

## 4. Setup Vercel (Frontend) — GRATIS

1. Push project ini ke GitHub (repo baru).
2. Di [vercel.com](https://vercel.com) → **Add New Project** → import repo
   tersebut.
3. Di step **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**. Vercel otomatis memberi domain `*.vercel.app` dengan
   **HTTPS/SSL aktif secara default** (ini juga bisa jadi bukti "enkripsi
   in-transit" di laporan).
   - 📸 **Screenshot untuk laporan**: halaman deployment sukses + domain live.

## 5. Setup Cloudflare (Firewall & SSL tambahan) — GRATIS

Ini opsional-tapi-disarankan supaya kamu punya kontrol firewall/WAF yang lebih
eksplisit untuk didemokan (Vercel sendiri sudah HTTPS, tapi Cloudflare menambah
lapisan WAF/rate-limit yang bisa kamu screenshot sebagai fitur keamanan
tambahan).

1. Beli/pakai domain gratis (atau subdomain gratis dari Freenom/dsb — sesuaikan
   kebijakan kampus) lalu daftarkan ke [cloudflare.com](https://cloudflare.com)
   (free plan).
2. Ubah nameserver domain ke nameserver Cloudflare.
3. Tambahkan DNS record **CNAME** mengarah ke domain Vercel kamu
   (`cname.vercel-dns.com` sesuai instruksi Vercel), pastikan **Proxy status:
   Proxied** (awan oranye aktif) — ini yang mengaktifkan WAF/firewall Cloudflare.
4. Di **SSL/TLS → Overview**, set mode ke **Full (strict)**.
   - 📸 **Screenshot**: halaman SSL/TLS mode.
5. Di **Security → WAF**, aktifkan **Managed Rules** bawaan (free tier) dan
   **Bot Fight Mode**.
   - 📸 **Screenshot**: halaman WAF aktif.
6. Di **Security → Settings**, set **Security Level** ke Medium/High, dan
   opsional aktifkan 1 **Rate Limiting Rule** gratis (mis. maks 100 request/menit
   per IP ke `/`).
   - 📸 **Screenshot**: konfigurasi rate limiting.
7. Di **Analytics → Security**, ini yang jadi bukti **logging/monitoring** —
   screenshot setelah ada beberapa request masuk (termasuk saat kamu jalankan
   `cloud-audit-bot` terhadap domain ini, karena scan port/HTTP akan tercatat
   di sini).

Sekarang domain final kamu (misal `notes.namadomainkamu.com`) sudah dilindungi
Cloudflare dan siap diaudit.

## 6. Audit dengan cloud-audit-bot

Arahkan target audit ke domain final (di depan Cloudflare):

```bash
# di project cloud-audit-bot
python3 app.py --host notes.namadomainkamu.com
# atau tambahkan lewat web dashboard: python3 webapp.py
```

Hasil yang diharapkan:
- SSL aktif (dari Cloudflare/Let's Encrypt) ✅
- Header keamanan sebagian mungkin masih kurang (HSTS, CSP) → jadi contoh
  temuan nyata + rekomendasi mitigasi di laporan
- Port berisiko (3389, 3306, dst) harusnya **tertutup** karena Vercel/Cloudflare
  tidak mengekspos port tersebut → bukti firewall bekerja
- Reputasi IP (AbuseIPDB) — IP Cloudflare edge biasanya bersih, jelaskan di
  laporan bahwa ini menunjukkan manfaat berada di belakang reverse proxy
  ternama (reputasi IP Cloudflare jauh lebih terpercaya dibanding IP asal kamu)

Lampirkan laporan PDF yang dihasilkan sebagai bukti "hasil pengujian keamanan"
di laporan teknis.

---

## 7. Pemetaan ke Aspek Keamanan (untuk Bab "Konfigurasi Keamanan")

| Aspek | Implementasi |
|---|---|
| **Enkripsi (in-transit)** | HTTPS otomatis dari Vercel + Cloudflare SSL Full(Strict) |
| **Enkripsi (at-rest)** | Data di Supabase Postgres terenkripsi at-rest oleh provider (AWS/GCP di balik Supabase) |
| **Autentikasi** | Supabase Auth (email + password, hashed & dikelola oleh Supabase, JWT session) |
| **IAM / Access Control** | Row Level Security (RLS) di tabel `notes` — `auth.uid() = user_id`, ditegakkan di level database |
| **Firewall** | Cloudflare WAF (Managed Rules), Bot Fight Mode, Rate Limiting |
| **Backup** | Backup otomatis harian Supabase (Database → Backups) |
| **Logging & Monitoring** | Cloudflare Security Analytics + histori scan `cloud-audit-bot` (SQLite + Telegram) |

## 8. Catatan Keamanan Dependency (bahan Bab "Analisis Risiko")

Saat proyek ini dibuat, `npm audit` melaporkan 2 isu pada `next`/`postcss` yang
baru sepenuhnya tertutup di Next.js versi 16.x (breaking change dari versi 14
yang dipakai di sini). Proyek ini sudah memakai **patch terbaru di jalur 14.2.x
(14.2.35)**. Kerentanan yang tersisa terkait fitur **Image Optimizer, Server
Actions/Components, Middleware, dan i18n routing** — semuanya **tidak dipakai**
oleh aplikasi ini (murni Pages Router, client-side rendering, tanpa
`next/image`, middleware, atau server actions), sehingga permukaan
serangannya tidak relevan untuk deployment ini. Tetap disarankan menjalankan
`npm audit` secara berkala dan mempertimbangkan migrasi ke Next.js 16 di masa
mendatang — ini contoh nyata *dependency risk assessment* yang bisa kamu
tuliskan di laporan.
