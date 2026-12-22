// Ekrana bir şey yazan küçük yardımcılar. Sadece textContent kullanılıyor (XSS olmasın diye).

export const KATEGORI_ADLARI = { kahve: "Kahve", cay: "Çay", tatli: "Tatlı", atistirmalik: "Atıştırmalık" };
export const DURUM_ADLARI = { hazirlaniyor: "Hazırlanıyor", hazir: "Hazır", "teslim-edildi": "Teslim edildi" };

export function olustur(etiket, sinif = "", metin = "") {
  const oge = document.createElement(etiket);
  if (sinif) oge.className = sinif;
  if (metin !== "") oge.textContent = metin;
  return oge;
}

// tur: "yukleniyor" | "hata" | "bos" | "basari"
export function durumGoster(kutu, tur, mesaj, ayrintilar = []) {
  const p = olustur("div", `durum durum-${tur}`);
  p.append(olustur("p", "", mesaj));
  if (ayrintilar.length > 0) {
    const liste = olustur("ul");
    for (const a of ayrintilar) liste.append(olustur("li", "", a));
    p.append(liste);
  }
  kutu.replaceChildren(p);
}

export function hatayiGoster(kutu, hata) {
  const kod = hata.durumKodu ? ` (${hata.durumKodu})` : "";
  durumGoster(kutu, "hata", hata.message + kod, hata.ayrintilar || []);
}

export function fiyatMetni(tl, kurlar) {
  if (!kurlar) return `${tl} ₺`;
  return `${tl} ₺ · $${(tl * kurlar.USD).toFixed(2)} · €${(tl * kurlar.EUR).toFixed(2)}`;
}

export function tarihMetni(iso) {
  return new Date(iso).toLocaleString("tr-TR");
}
