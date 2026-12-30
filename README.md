# ZENFRIX REST API

## Coba di komputer
    npm install
    npm start
Buka http://localhost:3000

## Deploy ke Vercel
Cara 1 (GitHub): upload folder ini ke repo GitHub, buka vercel.com > Add New > Project > pilih repo > Deploy.

Cara 2 (terminal):
    npm i -g vercel
    vercel --prod

## API key (opsional)
Di Vercel: Settings > Environment Variables > tambah API_KEY, lalu deploy ulang.
Pakai dengan menambahkan ?apikey=KUNCI di URL.

## Catatan
- Endpoint TikTok bergantung pada layanan pihak ketiga (tikwm.com), bisa berubah atau dibatasi.
- Unduh hanya konten milik sendiri atau yang sudah diizinkan.
