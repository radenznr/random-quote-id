
# Kutipin — Random Quote Generator (Indonesia)

Generator kutipan Indonesia yang selalu **segar** dari API AI (OpenAI). Frontend statis + Serverless Function Vercel (`/api/quotes`) dengan **Structured Outputs (JSON Schema)** agar hasil rapi dan mudah diproses.

![Preview](https://user-images.githubusercontent.com/placeholder/12345/placeholder.png)

## 🚀 Fitur
- 🎯 Atur **tema**, **nada**, **panjang**, dan **jumlah** kutipan (1–20).
- 🧠 Kutipan **orisinal** berbahasa Indonesia (bukan kumpulan quote lama).
- 🧩 Output **JSON** konsisten (Structured Outputs) → mudah dirender.
- ⭐ Simpan **favorit** (LocalStorage), **salin** cepat, dan **ekspor** `.txt`.
- 🔒 **API key aman di server** (Serverless Function), bukan di browser.
- ⚙️ Model AI bisa diganti lewat env: `OPENAI_MODEL` (default: `gpt-4o-mini`).

## 📦 Struktur
```
random-quote-id/
├─ README.md
├─ index.html
├─ styles.css
├─ app.js
├─ api/
│  └─ quotes.js
├─ package.json
├─ .gitignore
└─ .env.example
```

## 🛠️ Cepat Coba (Lokal)
1. **Install dependencies**
   ```bash
   npm i
   ```
2. (Opsional) buat file `.env` untuk dev lokal:
   ```env
   OPENAI_API_KEY=sk-...   # API key Anda
   OPENAI_MODEL=gpt-4o-mini
   ```
   Atau tarik variabel dari Vercel:
   ```bash
   npx vercel env pull
   ```
3. Jalankan secara lokal (butuh Vercel CLI):
   ```bash
   npx vercel dev
   ```
   Buka `http://localhost:3000`.

## ☁️ Deploy ke Vercel via GitHub
1. Push repo ini ke GitHub.
2. Di **Vercel Dashboard → Add New → Project → Import from Git**, pilih repo.
3. Tambah **Environment Variables** untuk semua lingkungan (Development/Preview/Production):
   - `OPENAI_API_KEY` = `sk-...`
   - `OPENAI_MODEL` (opsional) = `gpt-4o-mini`
4. **Deploy**. Setiap push ke GitHub akan auto‑deploy.

## 🔌 API Endpoint
- **URL**: `/api/quotes`
- **Method**: `POST`
- **Body JSON**:
  ```json
  {
    "topic": "karier | cinta | ... (opsional)",
    "tone": "netral | motivasi | romantis | humoris | bijak | spiritual",
    "length": "pendek | sedang | panjang",
    "count": 5
  }
  ```
- **Response (contoh)**:
  ```json
  {
    "quotes": [
      { "text": "Rasa takut bukan lawan mimpi; ia penuntun untuk lebih berani.", "tags": [] }
    ],
    "meta": { "requestId": "req_xxx", "model": "gpt-4o-mini" }
  }
  ```

## 🧩 Kustomisasi
- **Model**: ubah env `OPENAI_MODEL` ke `gpt-4o` untuk kualitas maksimum (biaya lebih tinggi).
- **Batas kata** per panjang kutipan di `api/quotes.js` (map `lengthMap`).
- **Tag otomatis**: ubah prompt `systemInstructions` agar AI mengisi `tags` sesuai kebutuhan.
- **Streaming**: bisa diaktifkan dengan Responses API (SSE) jika ingin animasi mengetik.

## 🔐 Keamanan
- **Jangan** menaruh `OPENAI_API_KEY` di frontend/browser.
- Batasi jumlah `count` (sudah dibatasi 1–20) dan pertimbangkan rate‑limit jika publik.
- Prompt menghindari klaim atribusi ke tokoh nyata dan konten berbahaya.

## 🧰 Troubleshooting
- **405 Method Not Allowed**: Pastikan request `POST` ke `/api/quotes`.
- **500 / Unauthorized**: Pastikan `OPENAI_API_KEY` valid & tersedia di Environment Variables.
- **Model Not Found**: Ganti `OPENAI_MODEL` ke model yang tersedia pada akun Anda (mis. `gpt-4o-mini`).

## 📄 Lisensi
Gunakan bebas untuk keperluan pribadi/komersial. Tambahkan lisensi pilihan Anda bila dibutuhkan.
