# YouTube Smart Subtitle Downloader

[English](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader#readme) | [Español](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.es.md) | [Português (BR)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.pt.md) | [हिन्दी](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.hi.md) | [Bahasa Indonesia](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.id.md) | [Deutsch](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.de.md) | [Français](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.fr.md) | [Русский](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/docs/README.ru.md)

[![Firefox](https://img.shields.io/badge/Firefox-supported-d9480f.svg?logo=firefox&logoColor=white)](#)
[![Chrome](https://img.shields.io/badge/Chrome-supported-1a73e8.svg?logo=googlechrome&logoColor=white)](#)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-2e7d32.svg?logo=tampermonkey&logoColor=white)](https://www.tampermonkey.net/)
[![GreasyFork installs](https://img.shields.io/greasyfork/dt/610376?color=1a7f37&logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![GreasyFork version](https://img.shields.io/greasyfork/v/610376?logo=greasyfork&logoColor=white)](https://greasyfork.org/en/scripts/610376-youtube-smart-subtitle-downloader)
[![Release](https://img.shields.io/github/v/release/OlyoshaOlyosha/youtube-smart-subtitle-downloader?logo=github&logoColor=white)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE)

Userscript Tampermonkey yang menambahkan panel subtitle ke YouTube dan memungkinkan mengunduh jalur caption apa pun yang tersedia sebagai **TXT** atau **SRT** - termasuk caption dari skrip terjemahan suara VOT, yang tidak pernah disediakan YouTube sendiri - dengan filter [SponsorBlock](https://sponsor.ajay.app/) opsional.

Berfungsi di video biasa dan Shorts.

![Subtitle panel on a YouTube video](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/panel.png)

## Fitur

- Unduh subtitle / caption YouTube dengan satu klik
- TXT (teks polos) atau SRT (subtitle bertiming)
- Semua jalur caption ditampilkan: caption manual (biru), otomatis (abu-abu), terjemahan suara VOT (oranye)
- Menangkap PoToken dari permintaan player itu sendiri, sehingga unduhan tetap berhasil ketika URL caption biasa membalas kosong
- Tetap bekerja saat YouTube berpindah halaman tanpa reload (SPA) dan di Shorts
- Antarmuka dalam bahasa Inggris, Rusia, Spanyol, Portugis, Hindi, Indonesia, Jerman dan Prancis: terdeteksi dari browser, bisa diganti di pengaturan
- Mode salin opsional: klik pada bahasa menyalin subtitle ke papan klip alih-alih mengunduh berkas
- Filter [SponsorBlock](https://sponsor.ajay.app/) opsional: lewati segmen sponsor, intro, outro dan lainnya saat mengunduh caption asli (nonaktif secara default, kategori bisa dipilih)
- Multi-pilih opsional: centang beberapa trek lalu unduh atau salin sekaligus
- Pembersihan teks opsional di pengaturan: daftar filter untuk anotasi seperti [musik] atau (tepuk tangan) dan filter regex Anda sendiri

## Pemasangan

[![Install](https://img.shields.io/badge/Install-Tampermonkey-green.svg)](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js)

1. Pasang [Tampermonkey](https://www.tampermonkey.net/) atau [Violentmonkey](https://violentmonkey.github.io/) di browser Anda - satu manajer saja, jangan keduanya.
2. Buka berkas skrip dan konfirmasi pemasangan:

   https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/dist/youtube-smart-subtitle-downloader.user.js

> **Setelah memasang atau memperbarui, lakukan hard reload halaman YouTube: Ctrl+Shift+R (Cmd+Shift+R di Mac).** Reload biasa atau tombol reload di player bisa menyisakan versi lama di cache - hanya hard reload yang menjamin skrip baru.

Tampermonkey memeriksa URL yang sama untuk pembaruan.

> **Chrome, Edge, Brave (Tampermonkey 5.2+, MV3):** aktifkan mode pengembang di `chrome://extensions`, dan di Chrome 138+ juga «Allow user scripts» di detail ekstensi - tanpa itu skrip tidak bisa berjalan sama sekali.

## Penggunaan

Buka sebuah video YouTube (atau Short). Panel ringkas muncul di bawah video - `Subtitle:` dengan pemilih format dan satu tombol per bahasa.

- Klik tombol bahasa untuk mengunduh jalur itu.
- Dengan mode salin aktif di pengaturan, klik menyalin teks ke papan klip.
- `TXT` / `SRT` mengganti format keluaran.
- Ikon roda gigi membuka pengaturan: posisi panel, bahasa antarmuka, filter SponsorBlock, legenda warna dan diagnostik.

Mode pengembang di pengaturan mencetak log `[Sub]` ke konsol browser; **Salin diagnostik** mengumpulkannya (dengan nilai PoToken dan tanda tangan disamarkan) tanpa membuka konsol.

![Subtitle download settings: format, placement, SponsorBlock filter, language and diagnostics](https://raw.githubusercontent.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/main/img/settings.png)

Berkas disimpan sebagai `<judul video> - <bahasa>.<ext>`.

## Format

| Format | Isi |
|---|---|
| TXT | Teks polos, satu baris subtitle per baris |
| SRT | Cue bernomor dengan timing `HH:MM:SS,mmm --> HH:MM:SS,mmm` |

## Cara kerjanya

1. Skrip berjalan di `document-start` dan membungkus tiga API browser: `XMLHttpRequest.open`, `fetch` dan `URL.createObjectURL`.
2. Saat player YouTube meminta caption (`/api/timedtext`), pembungkus mengingat URL itu - di dalamnya ada **PoToken** yang kini diwajibkan YouTube; tanpanya endpoint caption menjawab `200` dengan isi kosong.
3. Daftar jalur caption berasal dari respons player (`ytInitialPlayerResponse` / `getPlayerResponse()`) - setiap jalur punya URL dasar yang ditandatangani.
4. Klik pada bahasa membuat ulang URL itu (`fmt=json3` + token yang ditangkap), mengunduhnya dengan `GM_xmlhttpRequest`, mengurai XML / VTT / JSON3 lalu menyimpan TXT atau SRT.
5. Di Shorts hal yang sama terjadi di dalam player Shorts; sebuah penjaga mengabaikan jalur caption milik video berikutnya yang sudah dimuat sebelumnya.

Intersepsi kedua (`URL.createObjectURL`) yang memungkinkan integrasi VOT: skrip terjemahan suara membuat caption-nya sebagai Blob di memori, dan skrip ini membacanya sebelum hilang.

## Integrasi VOT

Jika userscript [VOT (voice-over-translation)](https://github.com/ilyhalight/voice-over-translation) aktif, subtitle-nya tertangkap otomatis dan tampil sebagai tombol `VOT` oranye. Integrasi bekerja dengan mencegat URL blob yang dibuat skrip itu di halaman - tidak perlu API atau konfigurasi bersama.

## Pertanyaan umum

### Bagaimana cara mengunduh subtitle dari video YouTube?
Buka videonya, temukan panel di bawahnya, pilih TXT atau SRT lalu klik bahasanya. Browser menyimpan berkasnya ke folder unduhan.

### Apakah berfungsi di YouTube Shorts?
Ya. Di Shorts panel berada di dalam deskripsi video, jadi buka dulu deskripsinya. Shorts memakai endpoint caption yang sama dengan video biasa.

### Mengapa berkas unduhan kosong?
YouTube membatasi permintaan caption (`HTTP 429`). Skrip menampilkan sisa waktu tunggu - tunggu lalu coba lagi; percobaan berulang memperpanjang batasnya. Jika player YouTube sendiri tidak bisa menampilkan caption video itu, tidak ada yang bisa diunduh.

### Bisakah saya mengunduh caption otomatis atau terjemahan?
Bisa: caption otomatis adalah jalur abu-abu terpisah, dan caption dari skrip terjemahan suara VOT tampil sebagai jalur VOT oranye.

### Mengapa panel tidak muncul?
Muat ulang halaman. Di browser Chromium pastikan mode pengembang dan «Allow user scripts» aktif (lihat Pemasangan). Di Shorts, buka deskripsinya.

### Apakah filter SponsorBlock berlaku untuk unduhan?
Opsional: aktifkan dan pilih kategori di pengaturan; hanya caption asli bertiming yang difilter.

### Tidak ada berkas yang tersimpan setelah saya klik bahasa
Periksa sakelar mode salin di pengaturan (⚙️): saat aktif, klik menyalin subtitle ke papan klip alih-alih menyimpan berkas.

## Berkontribusi

Issue dan pull request sangat diterima.

- **Laporan bug** - buka [issue](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues) dengan browser, versi Tampermonkey, tautan video atau Short, dan log konsol (baris `[Sub]`). Mode pengembang di pengaturan menampilkan diagnostik yang sama di halaman.
- **Kode** - ubah hanya `src/`, `dist/` dihasilkan. Jalankan `npm install`, buat perubahan, lalu `npm test` dan `npm run lint`, dan bangun ulang dengan `npm run build`.
- **Pull request** - kecil dan fokus; kode, komentar dan pesan commit dalam bahasa Inggris (Conventional Commits).

Detail lebih lanjut di [CONTRIBUTING.md](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/CONTRIBUTING.md).

## Pengembangan

```bash
npm install
npm run build   # bundle src/ -> dist/youtube-smart-subtitle-downloader.user.js
npm run watch   # rebuild on change
npm test        # node:test suites for the parsers
npm run lint    # eslint
```

Sumber ada di `src/` sebagai modul ES; berkas `dist/` yang sudah dibundel adalah satu-satunya artefak yang dipasang pengguna. Header metadata UserScript ada di `src/header.txt` dan `@version`-nya berasal dari `package.json`.

## Lisensi

MIT - lihat [LICENSE](https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/blob/main/LICENSE).
