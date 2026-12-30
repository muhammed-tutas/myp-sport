// Öz yinelemeli metot: envanter değeri
function envanterDegeri(i) {
  if (i >= urunler.length) return 0;
  return urunler[i].fiyat * urunler[i].stok + envanterDegeri(i + 1);
}

// Öz yinelemeli metot: toplam ciro
function toplamCiro(i) {
  if (i >= satislar.length) return 0;
  return satislar[i] + toplamCiro(i + 1);
}

// String arama, filtreleme ve sıralama
function listele() {
  const aranan = $("ara").value.trim().toLocaleLowerCase("tr");
  const sonuc = urunler.filter(u =>
    u.ad.toLocaleLowerCase("tr").includes(aranan) &&
    (seciliKategori === "" || u.kat === seciliKategori));
  const sira = $("sirala").value;
  sonuc.sort((a, b) => {
    if (sira === "artan") return a.fiyat - b.fiyat;
    if (sira === "azalan") return b.fiyat - a.fiyat;
    return a.ad.localeCompare(b.ad, "tr");
  });
  $("liste").innerHTML = sonuc.map(u => `
    <div class="kart">${u.resim ? `<img src="${u.resim}" alt="${temizle(u.ad)}">` : ""}<h3>${temizle(u.ad)}</h3><p>${para(u.fiyat)}</p><p>Stok: ${u.stok}</p>
    <button class="btn" data-ekle="${urunler.indexOf(u)}" ${u.stok === 0 ? "disabled" : ""}>Sepete ekle</button></div>`
  ).join("") || "<p>Ürün bulunamadı. Aramayı değiştirin.</p>";
}

function raporla() {
  $("ozet").textContent = `Envanter değeri: ${para(envanterDegeri(0))} | Toplam ciro: ${para(toplamCiro(0))}`;
  $("kritik").innerHTML = urunler.filter(u => u.stok <= KRITIK_STOK)
    .map(u => `<li>Kritik stok: ${temizle(u.ad)} (${u.stok} adet)</li>`).join("");
}

function yenile() { listele(); sepetiGoster(); raporla(); }

document.addEventListener("click", e => {
  const d = e.target.dataset;
  const kategori = e.target.closest("[data-kat]");
  if (d.ekle !== undefined) sepeteEkle(Number(d.ekle));
  else if (d.sil !== undefined) {
    const [k] = sepet.splice(Number(d.sil), 1);
    k.urun.stok += k.miktar;
  } else if (kategori) {
    seciliKategori = kategori.dataset.kat;
    $("urunler").scrollIntoView();
  } else if (e.target.id === "tumu") {
    seciliKategori = "";
    $("ara").value = "";
  } else if (e.target.id === "satis") {
    if (sepet.length === 0) $("mesaj").textContent = "Önce sepete ürün ekleyin.";
    else {
      const tutar = sepetHesapla().genel;
      satislar.push(tutar);
      sepet.length = 0;
      $("mesaj").textContent = "Satış tamamlandı: " + para(tutar);
    }
  } else return;
  yenile();
});
$("ekle").addEventListener("click", urunEkle);
$("ara").addEventListener("input", listele);
$("sirala").addEventListener("change", listele);
$("kod").addEventListener("input", sepetiGoster);
yenile();
