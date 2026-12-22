import {
  istatistikGetir, urunleriGetir, urunEkle, urunGuncelle, urunSil,
  siparisleriGetir, siparisDurumuDegistir, siparisIptal,
} from "./api.js";
import {
  olustur, durumGoster, hatayiGoster, tarihMetni, KATEGORI_ADLARI, DURUM_ADLARI,
} from "./ekran.js";

const istatistikKutusu = document.querySelector("#istatistik");
const urunFormu = document.querySelector("#urun-formu");
const formBasligi = document.querySelector("#form-basligi");
const formMesaji = document.querySelector("#form-mesaji");
const formTemizle = document.querySelector("#form-temizle");
const yonetimUrunleri = document.querySelector("#yonetim-urunleri");
const durumFiltresi = document.querySelector("#durum-filtresi");
const siparisListesi = document.querySelector("#siparis-listesi");

const SONRAKI_DURUM = { hazirlaniyor: "hazir", hazir: "teslim-edildi" };

// ---------- İstatistik ----------

async function istatistikYukle() {
  durumGoster(istatistikKutusu, "yukleniyor", "İstatistik yükleniyor...");
  try {
    const i = await istatistikGetir();
    const kutular = [
      ["Ürün sayısı", i.urunSayisi],
      ["Ortalama fiyat", `${i.ortalamaFiyat} ₺`],
      ["Stokta olmayan", i.stoktaOlmayan],
      ...Object.entries(i.kategoriler).map(([k, sayi]) => [KATEGORI_ADLARI[k] || k, sayi]),
    ].map(([ad, deger]) => {
      const kutu = olustur("div", "sayi-kutusu");
      kutu.append(olustur("strong", "", String(deger)), olustur("span", "", ad));
      return kutu;
    });
    istatistikKutusu.replaceChildren(...kutular);
  } catch (hata) {
    hatayiGoster(istatistikKutusu, hata);
  }
}

// ---------- Ürün listesi ----------

async function yonetimUrunleriniYukle() {
  durumGoster(yonetimUrunleri, "yukleniyor", "Ürünler yükleniyor...");
  try {
    const urunler = await urunleriGetir({});
    if (urunler.length === 0) {
      durumGoster(yonetimUrunleri, "bos", "Hiç ürün yok.");
      return;
    }
    const satirlar = urunler.map((urun) => {
      const satir = olustur("div", "yonetim-satiri");
      const stok = urun.stokta ? "" : " · stokta yok";
      satir.append(olustur("span", "", `#${urun.id} ${urun.ad} · ${urun.fiyat} ₺${stok}`));
      const duzenle = olustur("button", "kucuk-buton", "Düzenle");
      duzenle.type = "button";
      duzenle.addEventListener("click", () => formuDoldur(urun));
      const sil = olustur("button", "kucuk-buton tehlike", "Sil");
      sil.type = "button";
      sil.addEventListener("click", () => urunuSil(urun));
      satir.append(duzenle, sil);
      return satir;
    });
    yonetimUrunleri.replaceChildren(...satirlar);
  } catch (hata) {
    hatayiGoster(yonetimUrunleri, hata);
  }
}

async function urunuSil(urun) {
  if (!confirm(`"${urun.ad}" silinsin mi?`)) return;
  try {
    await urunSil(urun.id);
    durumGoster(formMesaji, "basari", `"${urun.ad}" silindi.`);
    yenile();
  } catch (hata) {
    hatayiGoster(formMesaji, hata);
  }
}

// ---------- Ürün formu (ekle / güncelle) ----------

function formuDoldur(urun) {
  const e = urunFormu.elements;
  e.id.value = urun.id;
  e.ad.value = urun.ad;
  e.kategori.value = urun.kategori;
  e.fiyat.value = urun.fiyat;
  e.aciklama.value = urun.aciklama;
  e.vejetaryen.checked = urun.vejetaryen;
  e.stokta.checked = urun.stokta;
  formBasligi.textContent = `Ürünü düzenle (#${urun.id})`;
  formMesaji.replaceChildren();
  urunFormu.scrollIntoView({ behavior: "smooth" });
}

function formuSifirla() {
  urunFormu.reset();
  urunFormu.elements.id.value = "";
  formBasligi.textContent = "Yeni ürün";
}

formTemizle.addEventListener("click", () => {
  formuSifirla();
  formMesaji.replaceChildren();
});

urunFormu.addEventListener("submit", async (olay) => {
  olay.preventDefault();
  const e = urunFormu.elements;
  const urun = {
    ad: e.ad.value,
    kategori: e.kategori.value,
    fiyat: Number(e.fiyat.value),
    aciklama: e.aciklama.value,
    vejetaryen: e.vejetaryen.checked,
    stokta: e.stokta.checked,
  };
  const id = e.id.value;
  try {
    const sonuc = id ? await urunGuncelle(id, urun) : await urunEkle(urun);
    durumGoster(formMesaji, "basari", id ? `"${sonuc.ad}" güncellendi.` : `"${sonuc.ad}" eklendi (#${sonuc.id}).`);
    formuSifirla();
    yenile();
  } catch (hata) {
    hatayiGoster(formMesaji, hata); // 400 ise ayrıntılar liste olarak çıkıyor
  }
});

// ---------- Siparişler ----------

async function siparisleriYukle() {
  durumGoster(siparisListesi, "yukleniyor", "Siparişler yükleniyor...");
  try {
    const siparisler = await siparisleriGetir(durumFiltresi.value);
    if (siparisler.length === 0) {
      durumGoster(siparisListesi, "bos", "Bu durumda sipariş yok.");
      return;
    }
    const kartlar = siparisler.map((s) => {
      const kart = olustur("div", "siparis-karti");
      kart.append(olustur("h3", "", `#${s.id} · Masa ${s.masaNo} · ${s.toplam} ₺`));
      kart.append(olustur("p", `rozet rozet-${s.durum}`, DURUM_ADLARI[s.durum]));
      const urunler = s.kalemler.map((k) => `${k.ad} × ${k.adet}`).join(", ");
      kart.append(olustur("p", "", urunler));
      kart.append(olustur("p", "kucuk", tarihMetni(s.olusturmaTarihi)));
      const butonlar = olustur("div", "satir");
      const sonraki = SONRAKI_DURUM[s.durum];
      if (sonraki) {
        const ilerlet = olustur("button", "kucuk-buton", `→ ${DURUM_ADLARI[sonraki]}`);
        ilerlet.type = "button";
        ilerlet.addEventListener("click", () => durumuDegistir(s.id, sonraki));
        butonlar.append(ilerlet);
      }
      if (s.durum === "hazirlaniyor") {
        const iptal = olustur("button", "kucuk-buton tehlike", "İptal et");
        iptal.type = "button";
        iptal.addEventListener("click", () => siparisiIptalEt(s.id));
        butonlar.append(iptal);
      }
      kart.append(butonlar);
      return kart;
    });
    siparisListesi.replaceChildren(...kartlar);
  } catch (hata) {
    hatayiGoster(siparisListesi, hata);
  }
}

async function durumuDegistir(id, durum) {
  try {
    await siparisDurumuDegistir(id, durum);
    siparisleriYukle();
  } catch (hata) {
    hatayiGoster(siparisListesi, hata);
  }
}

async function siparisiIptalEt(id) {
  if (!confirm(`#${id} numaralı sipariş iptal edilsin mi?`)) return;
  try {
    await siparisIptal(id);
    siparisleriYukle();
  } catch (hata) {
    hatayiGoster(siparisListesi, hata);
  }
}

durumFiltresi.addEventListener("change", siparisleriYukle);

// ---------- Başlat ----------

function yenile() {
  istatistikYukle();
  yonetimUrunleriniYukle();
}

export function yonetimBaslat() {
  yenile();
  siparisleriYukle();
}
