# InvictusGo Sipariş – Ön Yüz

| | |
|---|---|
| Ders | BPR 103 Web Tasarımı ve Kodlama |
| Ödev | Ödev 2 – Kafe sipariş sistemi (B bölümü: ön yüz) |
| Öğrenci | Dariya Akhmetkaliyeva |
| Öğrenci No | 260053039 |
| Program | Bilgisayar Programcılığı |
| Canlı site | https://ahmetkalievadaria7-cyber.github.io/bpr103-odev2-web-260053039/ |
| API | https://bpr103-odev2-api-260053039.onrender.com |
| API deposu | https://github.com/ahmetkalievadaria7-cyber/bpr103-odev2-api-260053039 |

Vite + saf JavaScript (Vanilla) ile yazılmış, iki sekmeli sipariş sitesi. Veriler Render'daki API'den geliyor.

## Özellikler

**Müşteri sekmesi**
- Ürünler ve döviz kurları `Promise.all` ile aynı anda yükleniyor.
- Filtreler (kategori, arama, en fazla fiyat, sıralama, vejetaryen, sadece stoktakiler) sorgu parametresi olarak sunucuya gidiyor; gönderilen istek yolu ekranda görünüyor.
- Dört durum: yükleniyor, hata, boş sonuç, sonuç.
- Fiyatlar TL, dolar ve euro olarak.
- Sepet (bir üründen en fazla 10), sipariş verme, sipariş takibi.
- Sipariş başarılı olunca konfeti.

**Yönetim sekmesi**
- İstatistik kutuları.
- Ürün ekleme, düzenleme, silme (silmeden önce onay). Sunucudan gelen hatalar liste olarak gösteriliyor.
- Sipariş listesi, duruma göre filtre, durumu ilerletme ve iptal.

## Çalıştırma

```
npm install
npm run dev      # http://localhost:5173
npm run build    # docs klasörüne derler (GitHub Pages bu klasörü yayınlıyor)
```

`vite.config.js`: `base: "./"` ve `build.outDir: "docs"`.

## Modüller (src)

| Dosya | Görevi |
|---|---|
| config.js | API adresi |
| api.js | Tek `istekGonder` fonksiyonu: 204, sunucu hataları (durumKodu, ayrintilar) ve ağ hataları |
| doviz.js | Frankfurter'dan kur; olmazsa `null` döner, site yine çalışır |
| depolama.js | localStorage okuma/yazma |
| ekran.js | Ekrana yazma yardımcıları (sadece `textContent`) |
| musteri.js | Müşteri sekmesi |
| yonetim.js | Yönetim sekmesi |
| main.js | Sekmeler, başlangıç |
| style.css | Tasarım (önce mobil, 768px üstünde iki sütun) |

## Kullanılan npm paketi

- [canvas-confetti](https://www.npmjs.com/package/canvas-confetti): sipariş başarılı olunca konfeti.

## Dış API

- Frankfurter: `https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR`

## localStorage anahtarları

| Anahtar | İçerik |
|---|---|
| odev2-sekme | Son açık sekme |
| odev2-sepet | Sepet |
| odev2-sonSiparis | Son sipariş numarası (takip için) |

## Bilinen sınırlar

- Render ücretsiz planda uyuyor; ilk yükleme 1 dakika kadar sürebilir.
- Yönetim sekmesinde giriş yok, herkes açabilir.
- Sepetteki fiyat tahmini; gerçek toplamı sunucu hesaplıyor.
- Frankfurter'a ulaşılamazsa fiyatlar sadece TL görünür.
