// Frankfurter API: 1 TL kaç dolar ve kaç euro?
const KUR_ADRESI = "https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR";

// Başarılı olursa { USD: 0.02, EUR: 0.02 } döner, olmazsa null.
// null gelirse site yine çalışır, sadece döviz fiyatları görünmez.
export async function kurlariGetir() {
  try {
    const yanit = await fetch(KUR_ADRESI);
    if (!yanit.ok) return null;
    const veri = await yanit.json();
    return { tarih: veri.date, USD: veri.rates.USD, EUR: veri.rates.EUR };
  } catch {
    return null;
  }
}
