/* =========================================================
   KasirKu UMKM — Script umum (halaman publik)
   ========================================================= */

// Tandai link navbar yang aktif sesuai halaman saat ini
document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar ul li a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path) a.classList.add("active");
  });
});

/* ---------- demo.html: simulasi kalkulasi transaksi ---------- */
function hitungTotal() {
  const produk = document.getElementById("produk")?.value.trim();
  const harga = Number(document.getElementById("harga")?.value);
  const jumlah = Number(document.getElementById("jumlah")?.value);
  const hasil = document.getElementById("hasil");
  if (!hasil) return;

  if (!produk || !harga || !jumlah || harga <= 0 || jumlah <= 0) {
    hasil.textContent = "Lengkapi semua data dengan angka yang valid.";
    hasil.style.color = "#c1503f";
    return;
  }

  const total = harga * jumlah;
  hasil.style.color = "";
  hasil.textContent = `Total untuk ${jumlah} ${produk}: Rp${total.toLocaleString("id-ID")}`;
}

/* ---------- index.html: AI chat rule-based (lebih pintar) ----------
   Cara kerja:
   1. Teks pengguna dinormalisasi (huruf kecil, tanda baca dibuang)
   2. Dicocokkan ke banyak kata kunci per topik (skor tertinggi menang)
   3. Beberapa topik sekaligus disebut dalam satu kalimat -> tetap kebaca
   4. Sapaan, ucapan terima kasih, dan pesan tak dikenal ditangani khusus
   Ini BUKAN AI generatif — murni pencocokan kata kunci, tapi dibuat
   agar terasa lebih natural menjawab kalimat bebas.
------------------------------------------------------------------- */

const AI_TOPICS = [
  {
    topik: "sapaan",
    kata: ["halo", "hai", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum", "permisi"],
    jawab: "Halo! Saya asisten KasirKu. Ada yang bisa saya bantu soal fitur kasir, harga paket, atau cara pakainya?"
  },
  {
    topik: "terima_kasih",
    kata: ["makasih", "terima kasih", "thanks", "thank you", "oke sip", "sip mantap"],
    jawab: "Sama-sama! Kalau ada pertanyaan lain seputar KasirKu, tanya saja ya."
  },
  {
    topik: "stok",
    kata: ["stok", "inventori", "inventory", "barang habis", "kehabisan", "gudang"],
    jawab: "KasirKu memantau stok barang secara otomatis — setiap ada transaksi, stok langsung berkurang, dan sistem menandai produk yang stoknya menipis di menu Produk."
  },
  {
    topik: "laporan",
    kata: ["laporan", "report", "rekap", "omzet", "pendapatan", "penjualan harian", "penjualan bulanan"],
    jawab: "Laporan penjualan (harian maupun keseluruhan) otomatis tercatat di menu Laporan pada dashboard, lengkap dengan opsi export ke CSV."
  },
  {
    topik: "harga",
    kata: ["harga", "paket", "biaya", "bayar", "berlangganan", "langganan", "murah", "gratis coba"],
    jawab: "Kami punya 3 paket: Basic Rp49.000, Pro Rp99.000, dan Premium Rp199.000 per bulan. Detail lengkap ada di bagian Paket Layanan di halaman ini."
  },
  {
    topik: "qris",
    kata: ["qris", "pembayaran digital", "cashless", "non tunai", "transfer", "e-wallet", "ewallet"],
    jawab: "Paket Pro dan Premium sudah mendukung pembayaran QRIS, jadi pelanggan bisa bayar non-tunai langsung dari kasir."
  },
  {
    topik: "login",
    kata: ["login", "masuk", "akun", "daftar", "sign up", "register", "lupa password"],
    jawab: "Untuk mulai pakai, klik menu Login di navbar lalu masuk dengan akun Anda untuk membuka dashboard kasir (kelola produk, transaksi, dan laporan)."
  },
  {
    topik: "kasir_pos",
    kata: ["kasir", "pos", "transaksi", "jual", "checkout", "struk", "cetak struk", "keranjang"],
    jawab: "Menu Kasir di dashboard dipakai untuk transaksi harian: pilih produk, atur jumlah, lalu bayar — struk otomatis muncul dan bisa langsung dicetak."
  },
  {
    topik: "produk",
    kata: ["produk", "tambah barang", "edit barang", "hapus barang", "menu makanan", "daftar barang"],
    jawab: "Di menu Produk pada dashboard, Anda bisa menambah, mengedit, atau menghapus produk beserta harga dan stoknya kapan saja."
  },
  {
    topik: "keamanan",
    kata: ["aman", "keamanan", "data hilang", "privasi", "backup", "server"],
    jawab: "Untuk versi demo ini, data disimpan aman di perangkat/browser Anda sendiri. Untuk kebutuhan bisnis nyata dengan banyak perangkat, kami sarankan paket dengan penyimpanan cloud."
  },
  {
    topik: "demo",
    kata: ["demo", "coba dulu", "simulasi", "trial", "cara pakai", "tutorial", "panduan"],
    jawab: "Anda bisa coba simulasi hitung transaksi tanpa perlu login di halaman Demo, atau langsung eksplorasi dashboard penuh setelah Login."
  },
  {
    topik: "kontak",
    kata: ["kontak", "hubungi", "cs", "customer service", "email", "telepon", "wa", "whatsapp"],
    jawab: "Untuk pertanyaan lebih lanjut atau butuh bantuan langsung, silakan isi form di halaman Contact — tim kami akan segera merespons."
  },
  {
    topik: "tentang",
    kata: ["tentang", "siapa", "perusahaan", "misi", "umkm itu apa", "kasirku itu apa"],
    jawab: "KasirKu UMKM adalah aplikasi kasir digital untuk membantu pelaku usaha mikro, kecil, dan menengah mengelola transaksi, stok, dan laporan dengan lebih mudah. Info lengkap ada di halaman About."
  }
];

const FALLBACK_RESPONSES = [
  "Hmm, saya belum menangkap maksudnya. Coba tanyakan soal fitur, harga paket, cara login, atau cara pakai kasir ya.",
  "Belum ada jawaban pasti untuk itu. Anda bisa tanya soal stok, laporan, transaksi, atau paket harga — atau hubungi kami lewat halaman Contact.",
  "Saya masih fokus jawab seputar fitur KasirKu (kasir, produk, laporan, paket). Coba tanyakan itu, atau isi form di Contact untuk bantuan lebih detail."
];

function normalisasiTeks(str) {
  return str
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cariJawabanAI(pesanMentah) {
  const pesan = normalisasiTeks(pesanMentah);

  let terbaik = null;
  let skorTerbaik = 0;

  AI_TOPICS.forEach((topikItem) => {
    let skor = 0;
    topikItem.kata.forEach((k) => {
      if (pesan.includes(k)) skor += k.split(" ").length; // frasa lebih panjang = lebih relevan
    });
    if (skor > skorTerbaik) {
      skorTerbaik = skor;
      terbaik = topikItem;
    }
  });

  if (terbaik) return terbaik.jawab;

  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
}

function kirimChip(teks) {
  const input = document.getElementById("userInput");
  if (!input) return;
  input.value = teks;
  kirimPesan();
}

function kirimPesan() {
  const input = document.getElementById("userInput");
  const chatBox = document.getElementById("chatBox");
  if (!input || !chatBox || !input.value.trim()) return;

  const pesan = input.value.trim();
  chatBox.insertAdjacentHTML(
    "beforeend",
    `<div class="user-message">${escapeHtml(pesan)}</div>`
  );

  const balasan = cariJawabanAI(pesan);

  setTimeout(() => {
    chatBox.insertAdjacentHTML(
      "beforeend",
      `<div class="ai-message">${escapeHtml(balasan)}</div>`
    );
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 300);

  input.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- contact.html: form kontak (simulasi kirim) ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".contact form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.innerHTML = `<p style="color:var(--teal-700);font-weight:600;">Terima kasih! Pesan Anda sudah terkirim, tim kami akan segera menghubungi Anda.</p>`;
    });
  }
});
