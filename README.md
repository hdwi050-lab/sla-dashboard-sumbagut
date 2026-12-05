# ⚡ SLA Dashboard Kendala Sistem (Realtime Version)

Dashboard interaktif untuk memantau SLA kendala sistem SUMBAGUT dengan **data real-time** langsung dari Feishu Base (MASTERDATA).

## 📂 Struktur Project

```
sla-dashboard-realtime/
├── index.html              # Dashboard utama (realtime version)
├── functions/
│   └── api/
│       └── kendala.js      # Cloudflare Pages Function (API endpoint)
└── README.md               # Dokumentasi ini
```

## 🚀 Cara Deploy ke Cloudflare Pages

### Prasyarat
- Akun Cloudflare (gratis sudah cukup)
- Aplikasi Feishu dengan izin Bitable Read (app_id + app_secret)

### Step 1: Upload ke GitHub (jika belum)
Repo ini sudah diupload ke GitHub. Kalau mau upload sendiri:
```bash
git init
git add .
git commit -m "Initial commit - SLA Dashboard Realtime"
git remote add origin <repo-url>
git push -u origin main
```

### Step 2: Connect ke Cloudflare Pages
1. Buka **Cloudflare Dashboard** → **Workers & Pages** → **Create application**
2. Pilih tab **Pages** → **Connect to Git**
3. Pilih repo **`sla-dashboard-sumbagut`**
4. Klik **Begin setup**

### Step 3: Konfigurasi Build
| Field | Isi |
|-------|-----|
| **Project name** | `sla-dashboard-sumbagut` |
| **Production branch** | `main` |
| **Framework preset** | None |
| **Build command** | *(kosongkan)* |
| **Build output directory** | `/` |

Klik **Save and Deploy**

### Step 4: Setting Environment Variables
Setelah deploy pertama selesai:
1. Masuk project → tab **Settings** → **Environment Variables**
2. Klik **Add variables** dan tambahkan:

| Variable Name | Value |
|--------------|-------|
| `FEISHU_APP_ID` | `cli_aafb216d26f85d1d` |
| `FEISHU_APP_SECRET` | `WUwLP68i2x9my8C0AcWS6fZ3HiID5Lam` |

⚠️ **PENTING**: Pastikan Feishu App kamu punya izin `bitable:app:read` (baca Base) dan Base MASTERDATA sudah di-share ke app tersebut.

### Step 5: Redeploy
Setelah nambah environment variables:
1. Tab **Deployments**
2. Klik titik 3 di deployment terakhir → **Retry deployment**
3. Tunggu sampai status **Success**

### ✅ Selesai!
Dashboard kamu sekarang live di:
`https://sla-dashboard-sumbagut.pages.dev`

Data otomatis refresh setiap **60 detik** dan kamu bisa klik tombol **🔄 Refresh** kapan aja.

---

## 🔌 API Endpoint

Dashboard menggunakan API internal:
- **`GET /api/kendala** — Data semua kendala (format compact untuk dashboard)
- **`GET /api/health** — Health check

### Format Response
```json
{
  "success": true,
  "count": 350,
  "cached": false,
  "timestamp": "2026-12-05T10:00:00.000Z",
  "data": [
    {
      "s": 1793082190150,  // submit timestamp (ms)
      "c": 1793082267397,  // complete timestamp (ms)
      "st": "Approved",     // status
      "t": "Kendala",       // tipe pengajuan
      "w": "Siang",         // waktu (Pagi/Siang/Sore/Malam)
      "d": "GNS01\tSITOLI", // dropoint
      "a": "Agent03",       // agent
      "p": "",              // prioritas
      "r": "202610271873",  // request number
      "rh": 0.02            // resolution time (hours)
    }
  ]
}
```

---

## ⚙️ Konfigurasi Lanjutan

### Ganti Interval Auto-Refresh
Edit file `index.html`, cari fungsi `startAutoRefresh(60)` dan ganti `60` dengan angka detik yang diinginkan.

### Ganti Base/Table
Edit file `functions/api/kendala.js`:
```javascript
const BASE_TOKEN = 'Hw0cbWqSXaBPSqscb6yloVxBgHf';
const TABLE_ID = 'tbl9ajzQbvJDgphW';
```

### Cache
API secara default cache data selama **30 detik** untuk mengurangi hit ke Feishu API. Ubah `CACHE_TTL` di `kendala.js` untuk menyesuaikan.

---

## 🔒 Keamanan

- Credentials Feishu disimpan di **Environment Variables** Cloudflare (tidak hardcode)
- Tambahkan **Cloudflare Access** di Pages Settings → Access kalau mau dashboardnya cuma bisa diakses orang tertentu
- Tambahkan **rate limiting** kalau perlu (via Cloudflare Rules)

---

## 📝 Catatan

- Data diambil dari **Base MASTERDATA** (AGT03 - Kendala system baru)
- Base `UAtWbGNHTar0SZsyypwl60mXggh` (yang lama) sudah di-delete, jadi kita pakai MASTERDATA
- Dashboard otomatis **fallback** ke data terakhir kalau API error (tetep bisa lihat data meskipun API lagi gangguan)
