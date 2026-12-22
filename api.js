import { API_ADRESI } from "./config.js";

// Sunucudan gelen hata: mesaj + durum kodu + ayrıntılar listesi
export class ApiHatasi extends Error {
  constructor(mesaj, durumKodu, ayrintilar = []) {
    super(mesaj);
    this.durumKodu = durumKodu;
    this.ayrintilar = ayrintilar;
  }
}

// Bütün istekler bu tek fonksiyondan geçiyor
export async function istekGonder(yol, secenekler = {}) {
  let yanit;
  try {
    yanit = await fetch(API_ADRESI + yol, {
      method: secenekler.method || "GET",
      headers: secenekler.govde ? { "Content-Type": "application/json" } : {},
      body: secenekler.govde ? JSON.stringify(secenekler.govde) : undefined,
    });
  } catch {
    // fetch sadece ağ hatasında (sunucuya ulaşılamazsa) hata atar
    throw new ApiHatasi("Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.", 0);
  }

  if (yanit.status === 204) return null; // silme: gövde yok

  let veri = null;
  try {
    veri = await yanit.json();
  } catch {
    veri = null;
  }

  if (!yanit.ok) {
    const mesaj = veri && veri.hata ? veri.hata : `Beklenmeyen hata (${yanit.status})`;
    const ayrintilar = veri && veri.ayrintilar ? veri.ayrintilar : [];
    throw new ApiHatasi(mesaj, yanit.status, ayrintilar);
  }
  return veri;
}

// Filtrelerden sorgu adresi yapıyor: /api/urunler?kategori=tatli&sirala=fiyat-artan
export function urunYolu(filtreler) {
  const parametreler = new URLSearchParams();
  for (const [anahtar, deger] of Object.entries(filtreler)) {
    if (deger === true) parametreler.set(anahtar, "true");
    else if (deger !== "" && deger !== false) parametreler.set(anahtar, deger);
  }
  const metin = parametreler.toString();
  return metin ? `/api/urunler?${metin}` : "/api/urunler";
}

export const urunleriGetir = (filtreler) => istekGonder(urunYolu(filtreler));
export const istatistikGetir = () => istekGonder("/api/urunler/istatistik");
export const urunEkle = (urun) => istekGonder("/api/urunler", { method: "POST", govde: urun });
export const urunGuncelle = (id, urun) =>
  istekGonder(`/api/urunler/${id}`, { method: "PUT", govde: urun });
export const urunSil = (id) => istekGonder(`/api/urunler/${id}`, { method: "DELETE" });

export const siparisleriGetir = (durum) =>
  istekGonder(durum ? `/api/siparisler?durum=${durum}` : "/api/siparisler");
export const siparisGetir = (id) => istekGonder(`/api/siparisler/${id}`);
export const siparisVer = (siparis) =>
  istekGonder("/api/siparisler", { method: "POST", govde: siparis });
export const siparisDurumuDegistir = (id, durum) =>
  istekGonder(`/api/siparisler/${id}`, { method: "PUT", govde: { durum } });
export const siparisIptal = (id) => istekGonder(`/api/siparisler/${id}`, { method: "DELETE" });
