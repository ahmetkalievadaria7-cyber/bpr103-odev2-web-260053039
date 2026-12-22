import confetti from "canvas-confetti";
import { urunleriGetir, urunYolu, siparisVer, siparisGetir } from "./api.js";
import { kurlariGetir } from "./doviz.js";
import { oku, yaz } from "./depolama.js";
import {
  olustur, durumGoster, hatayiGoster, fiyatMetni, tarihMetni, KATEGORI_ADLARI, DURUM_ADLARI,
} from "./ekran.js";

const EN_FAZLA_ADET = 10;

const filtreFormu = document.querySelector("#filtre-formu");
const istekYolu = document.querySelector("#istek-yolu");
const kurBilgisi = document.querySelector("#kur-bilgisi");
const urunListesi = document.querySelector("#urun-listesi");
const sepetListesi = document.querySelector("#sepet-listesi");
const sepetToplam = document.querySelector("#sepet-toplam");
const siparisFormu = document.querySelector("#siparis-formu");
const siparisMesaji = document.querySelector("#siparis-mesaji");
const takipFormu = document.querySelector("#takip-formu");
const takipSonucu = document.querySelector("#takip-sonucu");

let kurlar = null;
let sepet = oku("odev2-sepet", []); // [{ urunId, ad, fiyat, adet }]

// ---------- Ürünler ----------

function filtreleriOku() {
  const v = new FormData(filtreFormu);
  return {
    kategori: v.get("kategori"),
    ara: v.get("ara").trim(),
    enFazlaFiyat: v.get("enFazlaFiyat"),
    sirala: v.get("sirala"),
    vejetaryen: v.get("vejetaryen") === "on",
    stokta: v.get("stokta") === "on",
  };
}

async function urunleriYukle() {
  const filtreler = filtreleriOku();
  istekYolu.textContent = urunYolu(filtreler);
  durumGoster(urunListesi, "yukleniyor", "Ürünler yükleniyor... (Sunucu uykudaysa 1 dakika sürebilir.)");
  try {
    // Ürünler ve döviz kurları aynı anda isteniyor
    const [urunler, gelenKurlar] = await Promise.all([
      urunleriGetir(filtreler),
      kurlar ? kurlar : kurlariGetir(),
    ]);
    kurlar = gelenKurlar;
    kurBilgisi.textContent = kurlar
      ? `Döviz kurları: Frankfurter API, ${kurlar.tarih}`
      : "Döviz kurları alınamadı, fiyatlar sadece TL.";
    urunleriCiz(urunler);
  } catch (hata) {
    hatayiGoster(urunListesi, hata);
  }
}

function urunleriCiz(urunler) {
  if (urunler.length === 0) {
    durumGoster(urunListesi, "bos", "Bu filtrelere uyan ürün yok.");
    return;
  }
  const kartlar = urunler.map((urun) => {
    const kart = olustur("article", "urun-karti");
    kart.append(olustur("h3", "", urun.ad));
    let etiket = KATEGORI_ADLARI[urun.kategori];
    if (urun.vejetaryen) etiket += " · Vejetaryen";
    kart.append(olustur("p", "etiket", etiket));
    kart.append(olustur("p", "", urun.aciklama));
    kart.append(olustur("p", "fiyat", fiyatMetni(urun.fiyat, kurlar)));
    const buton = olustur("button", "", urun.stokta ? "Sepete ekle" : "Stokta yok");
    buton.type = "button";
    buton.disabled = !urun.stokta;
    buton.addEventListener("click", () => sepeteEkle(urun));
    kart.append(buton);
    return kart;
  });
  urunListesi.replaceChildren(...kartlar);
}

let beklemeSayaci;
filtreFormu.addEventListener("input", () => {
  // her harfte istek atmamak için 400 ms bekle
  clearTimeout(beklemeSayaci);
  beklemeSayaci = setTimeout(urunleriYukle, 400);
});
filtreFormu.addEventListener("submit", (olay) => olay.preventDefault());

// ---------- Sepet ----------

function sepetiKaydet() {
  yaz("odev2-sepet", sepet);
  sepetiCiz();
}

function sepeteEkle(urun) {
  const satir = sepet.find((s) => s.urunId === urun.id);
  if (satir === undefined) {
    sepet = [...sepet, { urunId: urun.id, ad: urun.ad, fiyat: urun.fiyat, adet: 1 }];
  } else if (satir.adet >= EN_FAZLA_ADET) {
    durumGoster(siparisMesaji, "hata", `Bir üründen en fazla ${EN_FAZLA_ADET} adet alınabilir.`);
    return;
  } else {
    sepet = sepet.map((s) => (s.urunId === urun.id ? { ...s, adet: s.adet + 1 } : s));
  }
  siparisMesaji.replaceChildren();
  sepetiKaydet();
}

function adetAzalt(urunId) {
  sepet = sepet
    .map((s) => (s.urunId === urunId ? { ...s, adet: s.adet - 1 } : s))
    .filter((s) => s.adet > 0);
  sepetiKaydet();
}

function sepetiCiz() {
  if (sepet.length === 0) {
    sepetListesi.replaceChildren(olustur("li", "kucuk", "Sepet boş."));
    sepetToplam.textContent = "";
    return;
  }
  const satirlar = sepet.map((s) => {
    const li = olustur("li", "sepet-satiri");
    li.append(olustur("span", "", `${s.ad} × ${s.adet} = ${s.fiyat * s.adet} ₺`));
    const azalt = olustur("button", "kucuk-buton", "−");
    azalt.type = "button";
    azalt.addEventListener("click", () => adetAzalt(s.urunId));
    li.append(azalt);
    return li;
  });
  sepetListesi.replaceChildren(...satirlar);
  const toplam = sepet.reduce((t, s) => t + s.fiyat * s.adet, 0);
  sepetToplam.textContent = `Tahmini toplam: ${fiyatMetni(toplam, kurlar)}`;
}

// ---------- Sipariş ----------

siparisFormu.addEventListener("submit", async (olay) => {
  olay.preventDefault();
  if (sepet.length === 0) {
    durumGoster(siparisMesaji, "hata", "Sepet boş. Önce ürün ekleyin.");
    return;
  }
  const masaNo = Number(new FormData(siparisFormu).get("masaNo"));
  const buton = siparisFormu.querySelector("button");
  buton.disabled = true;
  durumGoster(siparisMesaji, "yukleniyor", "Sipariş gönderiliyor...");
  try {
    // Fiyat ve toplamı sunucu hesaplıyor, biz sadece ürün ve adet gönderiyoruz
    const siparis = await siparisVer({
      masaNo,
      kalemler: sepet.map((s) => ({ urunId: s.urunId, adet: s.adet })),
    });
    sepet = [];
    sepetiKaydet();
    yaz("odev2-sonSiparis", siparis.id);
    durumGoster(siparisMesaji, "basari", `Siparişiniz alındı! Sipariş no: ${siparis.id}, toplam ${siparis.toplam} ₺`);
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.7 } });
    takipFormu.elements.id.value = siparis.id;
    siparisiGoster(siparis);
  } catch (hata) {
    hatayiGoster(siparisMesaji, hata);
  } finally {
    buton.disabled = false;
  }
});

// ---------- Takip ----------

function siparisiGoster(siparis) {
  const kutu = olustur("div", "siparis-karti");
  kutu.append(olustur("h3", "", `Sipariş #${siparis.id} · Masa ${siparis.masaNo}`));
  kutu.append(olustur("p", `rozet rozet-${siparis.durum}`, DURUM_ADLARI[siparis.durum]));
  const liste = olustur("ul");
  for (const k of siparis.kalemler) {
    liste.append(olustur("li", "", `${k.ad} × ${k.adet} = ${k.araToplam} ₺`));
  }
  kutu.append(liste);
  kutu.append(olustur("p", "toplam", `Toplam: ${siparis.toplam} ₺`));
  kutu.append(olustur("p", "kucuk", tarihMetni(siparis.olusturmaTarihi)));
  takipSonucu.replaceChildren(kutu);
}

async function siparisiSorgula(id) {
  durumGoster(takipSonucu, "yukleniyor", "Sipariş aranıyor...");
  try {
    siparisiGoster(await siparisGetir(id));
  } catch (hata) {
    hatayiGoster(takipSonucu, hata);
  }
}

takipFormu.addEventListener("submit", (olay) => {
  olay.preventDefault();
  const id = takipFormu.elements.id.value.trim();
  if (id === "") {
    durumGoster(takipSonucu, "hata", "Sipariş numarası yazın.");
    return;
  }
  yaz("odev2-sonSiparis", Number(id));
  siparisiSorgula(id);
});

// ---------- Başlat ----------

export function musteriBaslat() {
  sepetiCiz();
  urunleriYukle();
  const sonSiparis = oku("odev2-sonSiparis", null);
  if (sonSiparis !== null) {
    takipFormu.elements.id.value = sonSiparis;
    siparisiSorgula(sonSiparis);
  }
}
