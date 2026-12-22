// localStorage yardımcıları. Anahtarların hepsi "odev2-" ile başlıyor.
export function oku(anahtar, varsayilan) {
  try {
    const metin = localStorage.getItem(anahtar);
    return metin === null ? varsayilan : JSON.parse(metin);
  } catch {
    return varsayilan; // kayıt bozuksa site çökmesin
  }
}

export function yaz(anahtar, deger) {
  localStorage.setItem(anahtar, JSON.stringify(deger));
}
