/* =========================================================
   KasirKu UMKM — Logika Dashboard Manajemen Kasir (Lengkap)
   Data disimpan di localStorage:
   - kasirku_kategori    : kategori produk
   - kasirku_produk      : daftar produk & stok (per kategori)
   - kasirku_pelanggan   : data pelanggan
   - kasirku_transaksi   : riwayat transaksi (untuk laporan)
   - kasirku_pengeluaran : biaya operasional (untuk laba)
   ========================================================= */

const KATEGORI_KEY = "kasirku_kategori";
const PRODUK_KEY = "kasirku_produk";
const PELANGGAN_KEY = "kasirku_pelanggan";
const TRANSAKSI_KEY = "kasirku_transaksi";
const PENGELUARAN_KEY = "kasirku_pengeluaran";

let cart = []; // { id, nama, harga, qty }
let currentSession = null;

/* ---------- util ---------- */
function rupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function tglHariIni() {
  return new Date().toISOString().slice(0, 10);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

/* =========================================================
   STORAGE HELPERS — KATEGORI
   ========================================================= */
function getKategori() {
  if (!localStorage.getItem(KATEGORI_KEY)) {
    const seed = [
      { id: "kat-makanan", nama: "Makanan" },
      { id: "kat-minuman", nama: "Minuman" },
      { id: "kat-snack", nama: "Snack" }
    ];
    localStorage.setItem(KATEGORI_KEY, JSON.stringify(seed));
  }
  return JSON.parse(localStorage.getItem(KATEGORI_KEY));
}
function saveKategori(list) {
  localStorage.setItem(KATEGORI_KEY, JSON.stringify(list));
}
function namaKategori(id) {
  const k = getKategori().find((k) => k.id === id);
  return k ? k.nama : "Tanpa Kategori";
}

/* ---------- PRODUK ---------- */
function getProduk() {
  if (!localStorage.getItem(PRODUK_KEY)) {
    const seed = [
      { id: uid(), nama: "Kopi Susu", harga: 12000, stok: 40, kategoriId: "kat-minuman" },
      { id: uid(), nama: "Teh Manis", harga: 6000, stok: 60, kategoriId: "kat-minuman" },
      { id: uid(), nama: "Roti Bakar", harga: 15000, stok: 20, kategoriId: "kat-makanan" },
      { id: uid(), nama: "Nasi Goreng", harga: 20000, stok: 15, kategoriId: "kat-makanan" },
      { id: uid(), nama: "Keripik Singkong", harga: 8000, stok: 30, kategoriId: "kat-snack" }
    ];
    localStorage.setItem(PRODUK_KEY, JSON.stringify(seed));
  }
  return JSON.parse(localStorage.getItem(PRODUK_KEY));
}
function saveProduk(list) {
  localStorage.setItem(PRODUK_KEY, JSON.stringify(list));
}

/* ---------- PELANGGAN ---------- */
function getPelanggan() {
  if (!localStorage.getItem(PELANGGAN_KEY)) {
    localStorage.setItem(PELANGGAN_KEY, JSON.stringify([]));
  }
  return JSON.parse(localStorage.getItem(PELANGGAN_KEY));
}
function savePelanggan(list) {
  localStorage.setItem(PELANGGAN_KEY, JSON.stringify(list));
}
function namaPelanggan(id) {
  if (!id) return "Pelanggan Umum";
  const p = getPelanggan().find((p) => p.id === id);
  return p ? p.nama : "Pelanggan Umum";
}

/* ---------- TRANSAKSI ---------- */
function getTransaksi() {
  return JSON.parse(localStorage.getItem(TRANSAKSI_KEY) || "[]");
}
function saveTransaksi(list) {
  localStorage.setItem(TRANSAKSI_KEY, JSON.stringify(list));
}

/* ---------- PENGELUARAN ---------- */
function getPengeluaran() {
  return JSON.parse(localStorage.getItem(PENGELUARAN_KEY) || "[]");
}
function savePengeluaran(list) {
  localStorage.setItem(PENGELUARAN_KEY, JSON.stringify(list));
}

/* =========================================================
   ROLE-BASED UI
   ========================================================= */
function terapkanRoleUI() {
  const adminOnly = document.querySelectorAll('[data-role="admin"]');
  adminOnly.forEach((el) => {
    el.style.display = currentSession.role === "admin" ? "" : "none";
  });
}

/* =========================================================
   TAB NAVIGATION
   ========================================================= */
function initTabs() {
  const links = document.querySelectorAll(".tab-link");
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (link.dataset.role === "admin" && currentSession.role !== "admin") return;

      links.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      document.querySelectorAll(".dash-tab").forEach((t) => t.classList.remove("active"));
      document.getElementById(link.dataset.tab).classList.add("active");

      if (link.dataset.tab === "tab-produk") renderKategoriList(), renderKategoriSelect(), renderProdukTable();
      if (link.dataset.tab === "tab-kasir") renderPOS();
      if (link.dataset.tab === "tab-pelanggan") renderPelangganTable();
      if (link.dataset.tab === "tab-pengeluaran") renderPengeluaranTable();
      if (link.dataset.tab === "tab-laporan") renderLaporan();
      if (link.dataset.tab === "tab-pengguna") renderPenggunaTable();
      if (link.dataset.tab === "tab-ringkasan") renderRingkasan();
    });
  });
}

/* =========================================================
   RINGKASAN (overview / summary cards)
   ========================================================= */
function renderRingkasan() {
  const produk = getProduk();
  const transaksi = getTransaksi();
  const today = new Date().toDateString();
  const todayTx = transaksi.filter((t) => new Date(t.tanggal).toDateString() === today);
  const totalHariIni = todayTx.reduce((s, t) => s + t.total, 0);
  const totalStok = produk.reduce((s, p) => s + Number(p.stok), 0);

  document.getElementById("ringkasanCards").innerHTML = `
    <div class="stub">
      <div class="label">Penjualan Hari Ini</div>
      <div class="value">${rupiah(totalHariIni)}</div>
    </div>
    <div class="stub">
      <div class="label">Transaksi Hari Ini</div>
      <div class="value">${todayTx.length}</div>
    </div>
    <div class="stub">
      <div class="label">Jumlah Produk</div>
      <div class="value">${produk.length}</div>
    </div>
    <div class="stub">
      <div class="label">Total Stok Barang</div>
      <div class="value">${totalStok}</div>
    </div>
  `;
}

/* =========================================================
   KATEGORI PRODUK
   ========================================================= */
function renderKategoriList() {
  const kategori = getKategori();
  const box = document.getElementById("kategoriList");
  if (kategori.length === 0) {
    box.innerHTML = `<span style="color:var(--ink-soft);font-size:.85rem;">Belum ada kategori.</span>`;
    return;
  }
  box.innerHTML = kategori
    .map(
      (k) => `
    <span style="background:var(--teal-100);color:var(--teal-900);padding:6px 12px;border-radius:999px;font-size:.82rem;display:inline-flex;align-items:center;gap:8px;">
      ${k.nama}
      <button onclick="hapusKategori('${k.id}')" style="border:none;background:none;color:var(--danger);cursor:pointer;font-size:.85rem;">✕</button>
    </span>`
    )
    .join("");
}

function renderKategoriSelect() {
  const kategori = getKategori();
  const select = document.getElementById("produkKategori");
  const posFilter = document.getElementById("posKategoriFilter");

  const options = kategori.map((k) => `<option value="${k.id}">${k.nama}</option>`).join("");
  if (select) select.innerHTML = options;
  if (posFilter) {
    posFilter.innerHTML = `<option value="">Semua Kategori</option>` + options;
  }
}

function initKategoriForm() {
  const form = document.getElementById("kategoriForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const namaInput = document.getElementById("kategoriNama");
    const nama = namaInput.value.trim();
    if (!nama) return;
    const kategori = getKategori();
    kategori.push({ id: uid(), nama });
    saveKategori(kategori);
    namaInput.value = "";
    renderKategoriList();
    renderKategoriSelect();
    showToast("Kategori ditambahkan");
  });
}

function hapusKategori(id) {
  const dipakai = getProduk().some((p) => p.kategoriId === id);
  if (dipakai) {
    showToast("Tidak bisa hapus, masih dipakai produk");
    return;
  }
  if (!confirm("Hapus kategori ini?")) return;
  saveKategori(getKategori().filter((k) => k.id !== id));
  renderKategoriList();
  renderKategoriSelect();
}

/* =========================================================
   MANAJEMEN PRODUK
   ========================================================= */
function renderProdukTable() {
  const keyword = (document.getElementById("produkSearch")?.value || "").toLowerCase().trim();
  const produk = getProduk().filter((p) => p.nama.toLowerCase().includes(keyword));
  const tbody = document.getElementById("produkTableBody");

  if (produk.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">${keyword ? "Produk tidak ditemukan." : "Belum ada produk. Tambahkan produk pertama Anda."}</div></td></tr>`;
    return;
  }

  tbody.innerHTML = produk
    .map(
      (p) => `
    <tr>
      <td>${p.nama}</td>
      <td>${namaKategori(p.kategoriId)}</td>
      <td class="num">${rupiah(p.harga)}</td>
      <td class="num">${p.stok}</td>
      <td class="num">${p.stok <= 5 ? '<span style="color:var(--danger)">Stok menipis</span>' : "Aman"}</td>
      <td class="row-actions">
        <button onclick="editProduk('${p.id}')">Edit</button>
        <button class="del" onclick="hapusProduk('${p.id}')">Hapus</button>
      </td>
    </tr>`
    )
    .join("");
}

function initProdukForm() {
  const form = document.getElementById("produkForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("produkId").value;
    const nama = document.getElementById("produkNama").value.trim();
    const kategoriId = document.getElementById("produkKategori").value;
    const harga = Number(document.getElementById("produkHarga").value);
    const stok = Number(document.getElementById("produkStok").value);

    if (!nama || harga <= 0 || stok < 0) return;

    let produk = getProduk();

    if (id) {
      produk = produk.map((p) => (p.id === id ? { ...p, nama, harga, stok, kategoriId } : p));
      showToast("Produk berhasil diperbarui");
    } else {
      produk.push({ id: uid(), nama, harga, stok, kategoriId });
      showToast("Produk berhasil ditambahkan");
    }

    saveProduk(produk);
    form.reset();
    document.getElementById("produkId").value = "";
    document.getElementById("produkFormTitle").textContent = "Tambah Produk";
    renderProdukTable();
  });
}

function editProduk(id) {
  const produk = getProduk().find((p) => p.id === id);
  if (!produk) return;
  document.getElementById("produkId").value = produk.id;
  document.getElementById("produkNama").value = produk.nama;
  document.getElementById("produkKategori").value = produk.kategoriId || "";
  document.getElementById("produkHarga").value = produk.harga;
  document.getElementById("produkStok").value = produk.stok;
  document.getElementById("produkFormTitle").textContent = "Edit Produk";
  document.getElementById("produkNama").focus();
}

function hapusProduk(id) {
  if (!confirm("Hapus produk ini?")) return;
  const produk = getProduk().filter((p) => p.id !== id);
  saveProduk(produk);
  renderProdukTable();
  showToast("Produk dihapus");
}

/* =========================================================
   MANAJEMEN PELANGGAN
   ========================================================= */
function renderPelangganTable() {
  const pelanggan = getPelanggan();
  const transaksi = getTransaksi();
  const tbody = document.getElementById("pelangganTableBody");

  if (pelanggan.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">Belum ada data pelanggan.</div></td></tr>`;
    return;
  }

  tbody.innerHTML = pelanggan
    .map((p) => {
      const txPelanggan = transaksi.filter((t) => t.pelangganId === p.id);
      const totalBelanja = txPelanggan.reduce((s, t) => s + t.total, 0);
      return `
      <tr>
        <td>${p.nama}</td>
        <td>${p.telepon || "-"}</td>
        <td class="num">${rupiah(totalBelanja)}</td>
        <td class="num">${txPelanggan.length}</td>
        <td class="row-actions">
          <button onclick="editPelanggan('${p.id}')">Edit</button>
          <button class="del" onclick="hapusPelanggan('${p.id}')">Hapus</button>
        </td>
      </tr>`;
    })
    .join("");
}

function initPelangganForm() {
  const form = document.getElementById("pelangganForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("pelangganId").value;
    const nama = document.getElementById("pelangganNama").value.trim();
    const telepon = document.getElementById("pelangganTelepon").value.trim();
    if (!nama) return;

    let pelanggan = getPelanggan();
    if (id) {
      pelanggan = pelanggan.map((p) => (p.id === id ? { ...p, nama, telepon } : p));
      showToast("Data pelanggan diperbarui");
    } else {
      pelanggan.push({ id: uid(), nama, telepon });
      showToast("Pelanggan ditambahkan");
    }
    savePelanggan(pelanggan);
    form.reset();
    document.getElementById("pelangganId").value = "";
    renderPelangganTable();
  });
}

function editPelanggan(id) {
  const p = getPelanggan().find((p) => p.id === id);
  if (!p) return;
  document.getElementById("pelangganId").value = p.id;
  document.getElementById("pelangganNama").value = p.nama;
  document.getElementById("pelangganTelepon").value = p.telepon || "";
}

function hapusPelanggan(id) {
  if (!confirm("Hapus pelanggan ini?")) return;
  savePelanggan(getPelanggan().filter((p) => p.id !== id));
  renderPelangganTable();
  showToast("Pelanggan dihapus");
}

/* =========================================================
   KASIR / POS
   ========================================================= */
function renderPOS() {
  cart = [];
  renderKategoriSelect();
  renderPelangganSelect();
  renderProductGrid();
  renderCart();

  const filter = document.getElementById("posKategoriFilter");
  filter.onchange = renderProductGrid;
}

function renderPelangganSelect() {
  const select = document.getElementById("posPelanggan");
  const pelanggan = getPelanggan();
  select.innerHTML =
    `<option value="">Pelanggan Umum</option>` +
    pelanggan.map((p) => `<option value="${p.id}">${p.nama}</option>`).join("");
}

function renderProductGrid() {
  const kategoriFilter = document.getElementById("posKategoriFilter")?.value || "";
  let produk = getProduk();
  if (kategoriFilter) produk = produk.filter((p) => p.kategoriId === kategoriFilter);

  const grid = document.getElementById("posProductGrid");

  if (produk.length === 0) {
    grid.innerHTML = `<div class="empty-state">Tidak ada produk pada kategori ini.</div>`;
    return;
  }

  grid.innerHTML = produk
    .map(
      (p) => `
    <div class="pos-product-card" onclick="tambahKeKeranjang('${p.id}')">
      <h4>${p.nama}</h4>
      <div class="price">${rupiah(p.harga)}</div>
      <div class="stok">Stok: ${p.stok}</div>
    </div>`
    )
    .join("");
}

function tambahKeKeranjang(id) {
  const produk = getProduk().find((p) => p.id === id);
  if (!produk || produk.stok <= 0) {
    showToast("Stok habis");
    return;
  }
  const existing = cart.find((c) => c.id === id);
  if (existing) {
    if (existing.qty >= produk.stok) {
      showToast("Stok tidak mencukupi");
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: produk.id, nama: produk.nama, harga: produk.harga, qty: 1 });
  }
  renderCart();
}

function ubahQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  const produk = getProduk().find((p) => p.id === id);
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  } else if (produk && item.qty > produk.stok) {
    item.qty = produk.stok;
    showToast("Stok tidak mencukupi");
  }
  renderCart();
}

function renderCart() {
  const cartBox = document.getElementById("cartItems");
  const totalBox = document.getElementById("cartTotal");

  if (cart.length === 0) {
    cartBox.innerHTML = `<div class="empty-state">Keranjang kosong. Klik produk untuk menambahkan.</div>`;
    totalBox.textContent = rupiah(0);
    return;
  }

  cartBox.innerHTML = cart
    .map(
      (c) => `
    <div class="cart-item">
      <div>${c.nama}<br><span class="mono" style="font-size:.8rem;color:var(--ink-soft)">${rupiah(c.harga)} x ${c.qty}</span></div>
      <div class="qty-controls" style="display:flex;align-items:center;gap:6px;">
        <button onclick="ubahQty('${c.id}', -1)">-</button>
        <span>${c.qty}</span>
        <button onclick="ubahQty('${c.id}', 1)">+</button>
      </div>
    </div>`
    )
    .join("");

  const total = cart.reduce((s, c) => s + c.harga * c.qty, 0);
  totalBox.textContent = rupiah(total);
}

function prosesBayar() {
  if (cart.length === 0) {
    showToast("Keranjang masih kosong");
    return;
  }

  let produk = getProduk();
  cart.forEach((c) => {
    produk = produk.map((p) => (p.id === c.id ? { ...p, stok: p.stok - c.qty } : p));
  });
  saveProduk(produk);

  const total = cart.reduce((s, c) => s + c.harga * c.qty, 0);
  const pelangganId = document.getElementById("posPelanggan").value || null;
  const transaksi = getTransaksi();
  transaksi.push({
    id: uid(),
    tanggal: new Date().toISOString(),
    items: cart.map((c) => ({ nama: c.nama, qty: c.qty, harga: c.harga })),
    total,
    pelangganId,
    kasirUsername: currentSession.username,
    kasirNama: currentSession.nama
  });
  saveTransaksi(transaksi);

  showToast("Transaksi berhasil — " + rupiah(total));
  tampilkanStruk(cart, total);
  cart = [];
  renderProductGrid();
  renderCart();
}

/* =========================================================
   PENGELUARAN
   ========================================================= */
function renderPengeluaranTable() {
  const list = getPengeluaran().slice().reverse();
  const tbody = document.getElementById("pengeluaranTableBody");
  const total = getPengeluaran().reduce((s, p) => s + p.jumlah, 0);
  document.getElementById("totalPengeluaran").textContent = rupiah(total);

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">Belum ada pengeluaran tercatat.</div></td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map(
      (p) => `
    <tr>
      <td>${new Date(p.tanggal).toLocaleDateString("id-ID")}</td>
      <td>${p.keterangan}</td>
      <td class="num">${rupiah(p.jumlah)}</td>
      <td class="row-actions"><button class="del" onclick="hapusPengeluaran('${p.id}')">Hapus</button></td>
    </tr>`
    )
    .join("");
}

function initPengeluaranForm() {
  const form = document.getElementById("pengeluaranForm");
  document.getElementById("pengeluaranTanggal").value = tglHariIni();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const tanggal = document.getElementById("pengeluaranTanggal").value;
    const keterangan = document.getElementById("pengeluaranKeterangan").value.trim();
    const jumlah = Number(document.getElementById("pengeluaranJumlah").value);
    if (!keterangan || jumlah <= 0) return;

    const list = getPengeluaran();
    list.push({ id: uid(), tanggal, keterangan, jumlah });
    savePengeluaran(list);
    form.reset();
    document.getElementById("pengeluaranTanggal").value = tglHariIni();
    renderPengeluaranTable();
    showToast("Pengeluaran dicatat");
  });
}

function hapusPengeluaran(id) {
  if (!confirm("Hapus catatan pengeluaran ini?")) return;
  savePengeluaran(getPengeluaran().filter((p) => p.id !== id));
  renderPengeluaranTable();
}

/* =========================================================
   LAPORAN (dengan filter tanggal + grafik)
   ========================================================= */
function resetFilterLaporan() {
  document.getElementById("laporanDari").value = "";
  document.getElementById("laporanSampai").value = "";
  renderLaporan();
}

function renderLaporan() {
  const dari = document.getElementById("laporanDari").value;
  const sampai = document.getElementById("laporanSampai").value;

  let transaksi = getTransaksi();
  if (dari) transaksi = transaksi.filter((t) => t.tanggal.slice(0, 10) >= dari);
  if (sampai) transaksi = transaksi.filter((t) => t.tanggal.slice(0, 10) <= sampai);

  let pengeluaran = getPengeluaran();
  if (dari) pengeluaran = pengeluaran.filter((p) => p.tanggal >= dari);
  if (sampai) pengeluaran = pengeluaran.filter((p) => p.tanggal <= sampai);

  const totalPendapatan = transaksi.reduce((s, t) => s + t.total, 0);
  const totalPengeluaran = pengeluaran.reduce((s, p) => s + p.jumlah, 0);

  document.getElementById("laporanTotal").textContent = rupiah(totalPendapatan);
  document.getElementById("laporanJumlahTx").textContent = transaksi.length;
  document.getElementById("laporanPengeluaran").textContent = rupiah(totalPengeluaran);
  document.getElementById("laporanLaba").textContent = rupiah(totalPendapatan - totalPengeluaran);

  renderLaporanChart(transaksi);

  const tbody = document.getElementById("laporanTableBody");
  const urut = transaksi.slice().reverse();

  if (urut.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">Tidak ada transaksi pada rentang ini.</div></td></tr>`;
    return;
  }

  tbody.innerHTML = urut
    .map((t) => {
      const tgl = new Date(t.tanggal).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      const daftarItem = t.items.map((i) => `${i.nama} x${i.qty}`).join(", ");
      return `
      <tr>
        <td>${tgl}</td>
        <td>${t.kasirNama || "-"}</td>
        <td>${namaPelanggan(t.pelangganId)}</td>
        <td>${daftarItem}</td>
        <td class="num">${t.items.reduce((s, i) => s + i.qty, 0)}</td>
        <td class="num">${rupiah(t.total)}</td>
      </tr>`;
    })
    .join("");
}

// grafik batang sederhana (SVG murni, tanpa library) — penjualan per hari
function renderLaporanChart(transaksi) {
  const container = document.getElementById("laporanChart");
  if (transaksi.length === 0) {
    container.innerHTML = `<div class="empty-state">Belum ada data untuk ditampilkan pada grafik.</div>`;
    return;
  }

  const perHari = {};
  transaksi.forEach((t) => {
    const tgl = t.tanggal.slice(0, 10);
    perHari[tgl] = (perHari[tgl] || 0) + t.total;
  });

  const tanggalUrut = Object.keys(perHari).sort();
  const maxNilai = Math.max(...Object.values(perHari));
  const lebarBar = 56;
  const jarak = 20;
  const tinggiChart = 160;
  const lebarSvg = tanggalUrut.length * (lebarBar + jarak) + jarak;

  const bars = tanggalUrut
    .map((tgl, i) => {
      const nilai = perHari[tgl];
      const tinggiBar = maxNilai > 0 ? Math.max((nilai / maxNilai) * tinggiChart, 4) : 4;
      const x = jarak + i * (lebarBar + jarak);
      const y = tinggiChart - tinggiBar + 20;
      const label = new Date(tgl).toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
      return `
        <rect x="${x}" y="${y}" width="${lebarBar}" height="${tinggiBar}" rx="6" fill="#14876f"/>
        <text x="${x + lebarBar / 2}" y="${y - 8}" text-anchor="middle" font-size="11" fill="#0f6e5d" font-family="IBM Plex Mono, monospace">${rupiah(nilai).replace("Rp", "")}</text>
        <text x="${x + lebarBar / 2}" y="${tinggiChart + 36}" text-anchor="middle" font-size="11" fill="#5b6d68" font-family="Inter, sans-serif">${label}</text>
      `;
    })
    .join("");

  container.innerHTML = `
    <h4 style="margin-bottom:14px;font-size:.9rem;color:var(--ink-soft);">Grafik Penjualan per Hari</h4>
    <svg viewBox="0 0 ${lebarSvg} ${tinggiChart + 50}" width="${lebarSvg}" height="${tinggiChart + 50}" style="min-width:100%;">
      ${bars}
    </svg>
  `;
}

/* =========================================================
   EXPORT LAPORAN KE CSV
   ========================================================= */
function exportLaporanCSV() {
  const transaksi = getTransaksi();
  if (transaksi.length === 0) {
    showToast("Belum ada data untuk diexport");
    return;
  }

  let csv = "Waktu,Kasir,Pelanggan,Item,Qty,Total\n";
  transaksi.forEach((t) => {
    const tgl = new Date(t.tanggal).toLocaleString("id-ID");
    const items = t.items.map((i) => `${i.nama} x${i.qty}`).join(" | ");
    const qty = t.items.reduce((s, i) => s + i.qty, 0);
    csv += `"${tgl}","${t.kasirNama || "-"}","${namaPelanggan(t.pelangganId)}","${items}",${qty},${t.total}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan-penjualan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* =========================================================
   MANAJEMEN PENGGUNA (admin)
   ========================================================= */
function renderPenggunaTable() {
  const users = getUsers();
  const tbody = document.getElementById("penggunaTableBody");
  tbody.innerHTML = users
    .map(
      (u) => `
    <tr>
      <td>${u.username}</td>
      <td>${u.nama}</td>
      <td>${u.role === "admin" ? "Admin" : "Kasir"}</td>
      <td class="row-actions"><button class="del" onclick="hapusPengguna('${u.username}')">Hapus</button></td>
    </tr>`
    )
    .join("");
}

function initPenggunaForm() {
  const form = document.getElementById("penggunaForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("penggunaUsername").value.trim();
    const nama = document.getElementById("penggunaNama").value.trim();
    const password = document.getElementById("penggunaPassword").value;
    const role = document.getElementById("penggunaRole").value;
    if (!username || !nama || !password) return;

    const hasil = tambahUser(username, password, nama, role);
    if (!hasil.ok) {
      showToast(hasil.pesan);
      return;
    }
    form.reset();
    renderPenggunaTable();
    showToast("Pengguna ditambahkan");
  });
}

function hapusPengguna(username) {
  if (!confirm(`Hapus pengguna "${username}"?`)) return;
  const hasil = hapusUser(username);
  if (!hasil.ok) {
    showToast(hasil.pesan);
    return;
  }
  renderPenggunaTable();
  showToast("Pengguna dihapus");
}

/* =========================================================
   CETAK STRUK
   ========================================================= */
function tampilkanStruk(items, total) {
  const tgl = new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const baris = items
    .map(
      (i) => `
    <div style="display:flex;justify-content:space-between;">
      <span>${i.nama} x${i.qty}</span>
      <span>${rupiah(i.harga * i.qty)}</span>
    </div>`
    )
    .join("");

  document.getElementById("receiptBody").innerHTML = `
    <div style="font-size:.7rem;color:var(--ink-soft);margin-bottom:8px;">${tgl} — Kasir: ${currentSession.nama}</div>
    ${baris}
    <div style="display:flex;justify-content:space-between;margin-top:10px;font-weight:600;border-top:1px dashed var(--line);padding-top:8px;">
      <span>TOTAL</span><span>${rupiah(total)}</span>
    </div>
  `;
  document.getElementById("receiptOverlay").style.display = "flex";
}

/* =========================================================
   INIT
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const session = requireAuth();
  if (!session) return;
  currentSession = session;

  document.getElementById("userChip").textContent =
    "Masuk sebagai " + session.nama + " (" + (session.role === "admin" ? "Admin" : "Kasir") + ")";

  terapkanRoleUI();
  initTabs();
  initKategoriForm();
  initProdukForm();
  initPelangganForm();
  initPengeluaranForm();
  initPenggunaForm();

  renderRingkasan();
  renderKategoriList();
  renderKategoriSelect();
  renderProdukTable();

  const produkSearch = document.getElementById("produkSearch");
  if (produkSearch) produkSearch.addEventListener("input", renderProdukTable);
});
