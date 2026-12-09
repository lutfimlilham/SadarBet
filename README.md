# TamengJudol

Aplikasi pencegahan judi online untuk mahasiswa (proyek Fundamen Sains Data). Satu basis kode React yang berjalan sebagai **aplikasi web** dan, lewat Capacitor, sebagai **aplikasi Android (APK)**. Keduanya memakai **Supabase** (database, Google Login, Edge Function) yang sama.

| Fitur | Keterangan |
|---|---|
| Periksa | Klasifikasi teks promosi judol **di perangkat** (Naive Bayes n-gram karakter). Skor ragu-ragu dikirim ke AI API. |
| Dorongan | Penundaan 5 menit, tujuan pribadi, pesan suportif dari AI API, pencatatan sesi. |
| Lapor | Catatan laporan + tautan ke aduankonten.id. |
| Pendamping | Undangan berbasis email dengan persetujuan; pendamping hanya melihat ringkasan. |
| Dashboard | Khusus admin (web): statistik dan pengelolaan status laporan. |

## Arsitektur
```
React (web + Capacitor Android) --supabase-js--> Supabase (Auth Google, Postgres+RLS, Edge Function ai-assist --> AI API)
                 |
          public/model.json  <-- ml/train.py (scikit-learn Naive Bayes)
```

## Menjalankan
1. **Supabase**: buat proyek, jalankan `supabase/schema.sql` di SQL Editor.
2. **Google Login**: Google Cloud Console -> OAuth client (Web). Authorized redirect URI: `https://<PROJECT>.supabase.co/auth/v1/callback`. Isi Client ID/Secret di Supabase -> Authentication -> Providers -> Google.
3. Supabase -> Authentication -> URL Configuration -> **Redirect URLs**: tambahkan URL web Anda (mis. `https://tamengjudol.vercel.app`, `http://localhost:5173`) dan `app.tamengjudol://login-callback`.
4. **AI API**: 
   ```
   supabase login && supabase link --project-ref <PROJECT>
   supabase secrets set ANTHROPIC_API_KEY=... 
   supabase functions deploy ai-assist
   ```
   (opsional `AI_MODEL`, bawaan `claude-haiku-5-5`).
5. **Web**: `cp .env.example .env` (isi URL dan anon key), lalu `npm install && npm run dev`. Deploy ke Vercel/Netlify dengan dua variabel lingkungan yang sama (build command `npm run build`, output `dist`).
6. **Admin**: login sekali, lalu di SQL Editor: `update public.profiles set role='admin' where email='emailmu@gmail.com';`
7. **APK**: unggah repo ke GitHub, tambahkan secrets `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (Settings -> Secrets -> Actions). Workflow *Build APK* berjalan otomatis; unduh `app-debug.apk` dari Artifacts, atau beri tag `v0.1.0` agar APK terlampir di **Releases** (tautan publik untuk dosen).

## Machine Learning
```
cd ml && pip install -r requirements.txt
python make_dataset.py   # dataset awal SINTETIS; ganti/tambah dengan data nyata (kolom text,label,group)
python train.py          # latih, evaluasi (metrics.json), ekspor ../public/model.json
npm run test:parity      # pastikan hasil JS = Python
```
Algoritma: Multinomial Naive Bayes pada n-gram karakter (3-5) setelah normalisasi (leetspeak, pemisahan huruf). Evaluasi memakai *group split* (beberapa template sengaja tidak dilihat saat training) dan pembanding berupa daftar kata kunci.

**Catatan jujur:** angka evaluasi pada dataset sintetis tidak mencerminkan kinerja pada komentar sungguhan. Kumpulkan contoh nyata (anonim) lalu latih ulang.

## Privasi
Teks yang diperiksa tidak disimpan; hanya label, skor, sumber, dan panjang teks. Teks dikirim ke AI API hanya saat skor model ragu-ragu. Kunci API hanya ada di Edge Function.
