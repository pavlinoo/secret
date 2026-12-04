# 💗 Love Confession Website

Website pengakuan romantis interaktif — *"Would u be my girlfriend?"* — dengan **Admin Dashboard** sehingga semua teks, foto, desain, dan musik bisa diedit tanpa menyentuh kode.

**Stack:** React 19 · TypeScript · Tailwind CSS v4 · Vite · Supabase (Auth, Postgres + RLS, Storage)

---

## ✨ Isi website

| Halaman | URL | Untuk siapa |
|---|---|---|
| Pengalaman romantis (5 tahap) | `/` | Penerima — hanya melihat versi **yang sudah di-publish** |
| Admin Dashboard | `/admin` | Hanya kamu (pemilik) |

**5 tahap untuk penerima:**
1. **The Question** — tombol NO kabur kalau kursor mendekat (±120px) / saat disentuh di HP, plus pesan lucu acak.
2. **The YES Surprise** — confetti hati + pesan romantis.
3. **5 Little Memories** — galeri foto (Polaroid / Scrapbook / Grid) + lightbox (geser / tombol panah / keyboard).
4. **My Little Promises** — janji dibuka satu per satu.
5. **The Final Love Letter** — amplop yang terbuka jadi surat tulisan tangan.

**Admin Dashboard:**
- Edit semua judul, paragraf, label tombol, pesan tombol NO, janji, surat, footer. Ketik `{name}` untuk otomatis memasukkan nama panggilan penerima.
- **Photo manager:** upload dari laptop/HP (JPG/JPEG/PNG/WEBP), progress bar, kompresi otomatis, ganti, hapus, urutkan (drag & drop atau tombol ↑↓), edit caption/tanggal/lokasi.
- **Desain:** preset warna, semua warna & gradient, font, hero image, intensitas hati melayang, layout galeri, confetti/transisi/sparkle.
- **Musik:** upload audio, on/off, volume, mulai setelah interaksi / hanya lewat tombol ♪, loop. Tidak pernah autoplay sebelum ada interaksi.
- **Admin Mode / Visitor Mode**, live preview (HP/desktop) yang berubah saat kamu mengetik.
- **Draft vs Publish:** draft tersimpan otomatis; penerima hanya melihat versi yang di-publish. Ada riwayat versi (restore), "revert draft ke versi live", dan unpublish.

---

## 🔐 Keamanan (ringkas)

- Browser hanya memakai **anon public key**. *Jangan pernah* memasukkan `service_role` key ke frontend.
- Semua tulis/hapus/publish dilindungi **Row Level Security** + fungsi `is_owner()` di Postgres. Publish berjalan lewat fungsi server `publish_site()` yang memeriksa kepemilikan.
- **Draft bersifat privat** (tabel `site_draft` hanya bisa dibaca pemilik). Publik hanya bisa membaca `site_published`.
- **Bucket foto bersifat privat.** Pengunjung hanya bisa mendapat *signed URL* untuk file yang dipakai oleh versi **published**. Foto draft yang belum di-publish tidak bisa diakses publik.
- Pemilik = akun pertama yang login ke `/admin` (diklaim sekali lewat `claim_ownership()`, setelah itu terkunci). Karena itu **matikan pendaftaran publik** (langkah 3 di bawah).

---

## 🚀 Setup (± 15 menit)

### 1. Buat project Supabase
Buka <https://supabase.com> → **New project**. Simpan password database-nya.

### 2. Jalankan SQL
Supabase Dashboard → **SQL Editor** → **New query** → tempel seluruh isi `supabase/migrations/0001_init.sql` → **Run**.

Ini membuat tabel, kebijakan RLS, fungsi publish, dan bucket storage `media`.

### 3. Buat akun pemilik & kunci pendaftaran
1. **Authentication → Sign In / Providers → Email**: matikan **"Allow new users to sign up"**.
2. **Authentication → Users → Add user → Create new user**: isi email & password kamu, centang **Auto Confirm User**.

### 4. Ambil kunci API
**Project Settings → API**: salin **Project URL** dan **anon public key**.

### 5. Jalankan di laptop
Butuh **Node.js 20+**.

```bash
npm install
cp .env.example .env.local     # lalu isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm run dev
```

Buka `http://localhost:5173/admin` → login dengan akun dari langkah 3. Login pertama otomatis menjadikan akun itu pemilik.

### 6. Deploy (gratis)

**Vercel** (disarankan)
1. Push folder ini ke GitHub.
2. <https://vercel.com> → **Add New → Project** → pilih repo. Framework: **Vite** (otomatis).
3. Tambahkan Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` → **Deploy**.
4. `vercel.json` sudah mengatur agar `/admin` berfungsi.

**Netlify**: Build command `npm run build`, publish directory `dist`, isi env var yang sama. File `public/_redirects` sudah disertakan.

### 7. Setelah deploy
Supabase → **Authentication → URL Configuration** → set **Site URL** ke domain kamu (mis. `https://untuk-nadia.vercel.app`). Ini diperlukan agar link "Forgot password" mengarah ke tempat yang benar.

---

## 💌 Alur pemakaian

**Kamu (pemilik):**
1. Buka `https://domainkamu/admin` dan login.
2. **Settings** → isi nama panggilan penerima.
3. **📷 Photos** → upload 5 foto kencan (5 foto pertama otomatis mendapat caption default yang bisa diedit).
4. Edit caption, pesan, janji, dan surat.
5. **Visitor Mode** → coba seluruh pengalaman dari awal sampai akhir.
6. **Publish**.
7. **Copy public link** → kirim ke dia. 🤞

**Dia (penerima):** buka link → lihat pertanyaan → coba klik NO (kabur!) → klik YES → confetti → kenangan → janji → buka surat.

> Mengedit setelah publish? Perubahan tersimpan sebagai draft dulu — penerima tetap melihat versi lama sampai kamu klik **Publish** lagi.

---

## 🗂️ Struktur

```
supabase/migrations/0001_init.sql   ← tabel, RLS, storage, fungsi publish
src/
  App.tsx                ← router kecil: /admin vs publik
  lib/                   ← tipe konten, default teks, API Supabase, upload & kompresi gambar, tema
  visitor/               ← 5 tahap + Experience (dipakai juga oleh live preview admin)
  admin/                 ← login, dashboard, editor (teks, foto, desain, musik, publish & riwayat)
  components/            ← hati melayang, confetti, music player, ikon
```

Semua konten disimpan sebagai satu dokumen JSON (`SiteContent` di `src/lib/types.ts`). Menambah field baru cukup dengan menambahkannya di `types.ts` + `defaults.ts`. Konten lama otomatis digabung dengan default, jadi tidak akan rusak.

---

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| Muncul layar "connect Supabase" | Env var belum diisi / server belum di-restart / belum redeploy setelah menambah env var. |
| "This account isn't the owner" | Ada akun lain yang sudah login duluan. Di SQL Editor jalankan `delete from site_owner;` lalu login lagi dengan akunmu. |
| Upload gagal "new row violates row-level security" | SQL di langkah 2 belum dijalankan, atau kamu login dengan akun bukan pemilik. |
| Foto tidak muncul di link publik | Pastikan sudah klik **Publish** setelah upload — foto draft memang sengaja tidak bisa dilihat publik. |
| `/admin` 404 setelah deploy | Pastikan `vercel.json` / `public/_redirects` ikut ter-deploy. |
| Musik tidak berbunyi | Browser memblokir autoplay; musik baru mulai setelah tap pertama atau saat tombol ♪ ditekan. |

**Bersih-bersih storage:** Settings → *Clean up unused files* menghapus file yang tidak dipakai draft maupun versi live.
