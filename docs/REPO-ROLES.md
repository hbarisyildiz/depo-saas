# Repo Roles

Son guncelleme: 2026-04-21

Bu dosya iki repo arasindaki rol dagilimini kalici olarak sabitler.

## 1. Resmi karar

### `depo-saas`

Bu repo yeni urunun resmi repo'sudur.

Burasi:

- yeni mimari kararlarin uygulandigi yer
- yeni ekranlarin ve akislarin insa edildigi yer
- paketli SaaS sisteminin source of truth'u

Kisa tanim:

- resmi urun repo'su = `depo-saas`

### `depo`

Bu repo referans kaynaktir.

Burasi:

- mevcut calisan urunun domain bilgisini tasir
- backend davranislarinin nasil calistigini gosterir
- veri modeli ve operasyon mantigi icin inceleme kaynagidir

Kisa tanim:

- referans repo = `depo`

## 2. Calisma kurali

Dogru akis:

1. Ozellik veya ekran ihtiyacini `depo-saas` tarafinda tanimla
2. `depo` icinde mevcut benzer davranisi incele
3. Gerekirse aynisini ya da daha iyisini `depo-saas` icinde kur
4. `depo`dan kod veya davranis tasirken mantigi anla; birebir tasimayi varsayilan yapma

## 3. Ne yapmayacagiz

Sunlar yasak kabul edilmeli:

- ayni ozelligi iki repoda paralel source of truth olarak gelistirmek
- `depo`yu resmi urun repo'su gibi kullanmaya devam etmek
- `depo-saas`i sadece mockup klasoru gibi gormek

## 4. Neden boyle

Cunku:

- `depo` degerli ama eski kararlarla yuklu
- `depo-saas` daha temiz paketli SaaS kurgusu icin acildi
- kontrollu yeniden insa ile daha net urun cikarabiliriz

## 5. Uygulama sonucu

Bundan sonra:

- urun hedefi `depo-saas` icinde netlesecek
- gercek implementasyon da giderek `depo-saas` icinde toplanacak
- `depo` ise sadece referans, dogrulama ve davranis inceleme kaynagi olacak

## 6. Kisa karar cumlesi

`depo-saas` yeni resmi urun repo'sudur.
`depo` ise ondan faydalandigimiz referans kaynaktir.
