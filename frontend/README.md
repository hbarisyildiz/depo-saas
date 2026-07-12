# Depo SaaS Frontend (Vite + TS)

Prototipin urunlesmis hali — ROADMAP karar 6.1. Ekranlar kademeli tasinir;
tasinana kadar kok dizindeki statik prototip referans olarak calisir.

## Yapi

- Cok sayfali (MPA): sayfa basina HTML girisi (`vite.config.ts` -> `rollupOptions.input`)
- `src/lib/` — api (token'li fetch, 401'de oturum temizleme), auth (localStorage,
  prototiple ayni anahtar), html (escape), format
- `src/shell/` — ortak musteri nav + detay panel toggle
- `src/screens/<ekran>/` — ekran basina: `*-api.ts` (adapter + tipler),
  `*-view.ts` (markup), `*-page.ts` (state + eventler)

## Tasinan ekranlar

Tum musteri workspace'i tasindi:

- login
- customer-home (Mini dashboard)
- stocks (Stoklar)
- products (Urunler)
- entry-exit (Giris / cikis)
- quick-count (Hizli sayim)
- stock-trace (Stok detayi — Stoklar'dan ?productId= ile acilir)
- unique-stock (Tekil stok — RFID bekliyor bos-state)
- finder (Son gorulme — RFID bekliyor bos-state)

Kalan (platform workspace): index/onboarding/customer-detail/package-features/support-health.

## Calistirma

```bash
npm install
npm run dev      # http://localhost:5173 (API: localhost:3001 varsayilan)
npm run build    # tsc --noEmit + vite build -> dist/
```

API adresi `VITE_API_BASE_URL` ile degistirilir (.env dosyasi).

## Kurallar

- Backend'den gelen her alan render'da `escapeHtml`'den gecer
- Ekran dili ve data/view/page ayrimi prototipteki desenle birebir korunur
- Yeni ekran tasindiginda vite.config.ts'e girisi eklenir ve bu README guncellenir
