# Defterim · Günlük çalışma defteri

İngilizce, iş başvurusu, logo öğrenme ve kitap okuma için telefonda ve bilgisayarda çalışan, ana ekrana eklenebilen (PWA) bir defter.

## Klasördekiler
| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `styles.css`, `app.js` | Defterin kendisi |
| `sw.js`, `manifest.webmanifest`, `icons/` | Ana ekrana ekleme, internetsiz açılma, bildirimler |
| `api/` | Akşam bildirimi için sunucu kodu (Vercel) |
| `vercel.json` | Her gün 18:00 UTC'de (Türkiye'de 21:00) bildirimi gönderen zamanlayıcı |
| `kurulum.html` | Bildirim anahtarlarını tarayıcında üreten yardımcı sayfa |

## Vercel ortam değişkenleri
Gizli bilgiler koda yazılmaz. Vercel'de **Settings → Environment Variables** bölümüne girilir:

| Ad | Nereden |
|---|---|
| `VAPID_PUBLIC_KEY` | `kurulum.html` sayfası |
| `VAPID_PRIVATE_KEY` | `kurulum.html` sayfası (gizli) |
| `CRON_SECRET` | `kurulum.html` sayfası (gizli) |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis entegrasyonu bunları kendisi ekler |

## Veriler
Defter verileri tarayıcının `localStorage` alanında, `calisma-defteri` anahtarında durur. Ayarlar'dan JSON yedeği indirip yükleyebilirsin. Veri yapısı değişirse `app.js` içindeki `migrate()` eski kayıtları yeni yapıya çevirir.
