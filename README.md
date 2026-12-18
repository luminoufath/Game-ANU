# ANU! — Game Kartu Multiplayer

Game kartu gaya UNO berbasis web (HTML, CSS, JavaScript murni) yang bisa dimainkan bareng teman secara realtime lewat MQTT.

## Fitur
- **Mode Solo (FFA):** 1–5 pemain (bisa tambah/hapus bot)
- **Mode Team (2 vs 2):** Tukar tim di lobby, kartu rekan satu tim terbuka & bisa diperbesar
- **Spin Bonus (1x per game):** Muncul setelah 10 detik (kartu bonus, intip kartu lawan, atau zonk foto)
- **Emote, efek suara, & deteksi teriak `ANU!` / `TANGKAP!`**
- **Responsif di HP miring (landscape) & tegak (portrait)**

## Struktur Folder
```text
├── index.html
├── README.md
├── assets/
│   └── bidadari.jpeg      # Salin foto dari folder lama ke sini
├── css/
│   ├── lobby.css          # Reset, background, splash, lobby, kipas kartu, mode, Solo/Team
│   ├── game.css           # HUD, meja 3D, kartu SVG, tangan, avatar, tombol ANU!
│   ├── modals.css         # Ranking, spin roulette, intip kartu, foto troll, popup rekan
│   └── mobile.css         # Semua aturan @media HP landscape & portrait
└── js/
    ├── network.js         # Konstanta, helper DOM, state global, MQTT & lobby
    ├── game.js            # Aturan kartu, bot engine, audio/emote, SVG kartu & meja
    ├── spin.js            # Spin roulette, intip kartu, foto troll, popup kartu rekan
    └── ui.js              # Splash, menu, render utama, interaksi & copy link room
```

## Cara Menjalankan di Lokal
1. Salin file foto `bidadari.jpeg` ke dalam folder `assets/`.
2. Buka folder ini di VS Code, lalu jalankan lewat ekstensi **Live Server** atau buka `index.html` langsung di browser.
3. Setiap kali mengubah file CSS/JS, naikkan angka `?v=` hanya pada file yang diubah di `index.html` agar cache browser langsung segar.
