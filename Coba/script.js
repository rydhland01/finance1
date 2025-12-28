const { jsPDF } = window.jspdf;

let data = JSON.parse(localStorage.getItem("transaksi")) || [];
const savedPass = localStorage.getItem("password") || "1234";

function unlock() {
  if (pass.value === savedPass) {
    lock.style.display = "none";
    app.style.display = "block";
    render();
  } else {
    alert("Password salah");
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const tgl = new Date(tanggal.value);

  data.push({
    tanggal: tanggal.value,
    bulan: tgl.getMonth(),
    tahun: tgl.getFullYear(),
    jenis: jenis.value,
    kategori: kategori.value,
    nominal: Number(nominal.value),
    catatan: catatan.value
  });

  localStorage.setItem("transaksi", JSON.stringify(data));
  form.reset();
  render();
});

function isiBulan() {
  const unik = [...new Set(data.map(t => `${t.bulan}-${t.tahun}`))];
  bulanSelect.innerHTML = unik.map(u => {
    const [b, t] = u.split("-");
    return `<option value="${u}">${new Date(t, b).toLocaleString("id-ID", { month: "long", year: "numeric" })}</option>`;
  }).join("");
}

bulanSelect.onchange = render;

function render() {
  isiBulan();
  if (!bulanSelect.value) return;

  const [bAktif, tAktif] = bulanSelect.value.split("-").map(Number);
  let masuk = 0, keluar = 0;
  let kategoriData = {};

  data.forEach(t => {
    if (t.bulan === bAktif && t.tahun === tAktif) {
      if (t.jenis === "Masuk") masuk += t.nominal;
      else {
        keluar += t.nominal;
        kategoriData[t.kategori] = (kategoriData[t.kategori] || 0) + t.nominal;
      }
    }
  });

  masukEl.textContent = masuk;
  keluarEl.textContent = keluar;
  saldoEl.textContent = masuk - keluar;

  if (window.chart) window.chart.destroy();
  window.chart = new Chart(grafik, {
    type: "pie",
    data: {
      labels: Object.keys(kategoriData),
      datasets: [{ data: Object.values(kategoriData) }]
    }
  });
}

function exportPDF() {
  const pdf = new jsPDF();
  pdf.text("Laporan Keuangan Bulanan", 10, 10);
  pdf.text(`Pemasukan: Rp ${masukEl.textContent}`, 10, 20);
  pdf.text(`Pengeluaran: Rp ${keluarEl.textContent}`, 10, 30);
  pdf.text(`Saldo: Rp ${saldoEl.textContent}`, 10, 40);
  pdf.save("laporan-keuangan.pdf");
}

function backupData() {
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "backup-keuangan.json";
  a.click();
}

function restoreData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    data = JSON.parse(reader.result);
    localStorage.setItem("transaksi", JSON.stringify(data));
    render();
  };
  reader.readAsText(file);
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
