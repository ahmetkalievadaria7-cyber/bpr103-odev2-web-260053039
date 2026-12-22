import "./style.css";
import { musteriBaslat } from "./musteri.js";
import { yonetimBaslat } from "./yonetim.js";
import { oku, yaz } from "./depolama.js";

console.log("BPR103 Ödev 2 | Dariya Akhmetkaliyeva | 260053039");

const butonlar = document.querySelectorAll(".sekme-butonu");
const icerikler = document.querySelectorAll(".sekme-icerik");

function sekmeAc(ad) {
  for (const b of butonlar) b.classList.toggle("aktif", b.dataset.sekme === ad);
  for (const i of icerikler) i.hidden = i.id !== ad;
  yaz("odev2-sekme", ad);
  // Yönetim sekmesi her açıldığında veriler yeniden yükleniyor
  if (ad === "yonetim") {
    yonetimBaslat();
  }
}

for (const b of butonlar) {
  b.addEventListener("click", () => sekmeAc(b.dataset.sekme));
}

musteriBaslat();
sekmeAc(oku("odev2-sekme", "musteri") === "yonetim" ? "yonetim" : "musteri");
