/* =========================================================
   KasirKu UMKM — Autentikasi & Manajemen Pengguna (sisi klien)
   Catatan: Ini demo untuk tugas kuliah. Data disimpan di
   localStorage browser, BUKAN di server, jadi jangan dipakai
   untuk data akun sungguhan / produksi.
   Role: "admin" (akses penuh) atau "kasir" (akses terbatas)
   ========================================================= */

const AUTH_USERS_KEY = "kasirku_users";
const AUTH_SESSION_KEY = "kasirku_session";

// Seed akun default kalau belum ada data user sama sekali
function seedUsers() {
  if (!localStorage.getItem(AUTH_USERS_KEY)) {
    const defaultUsers = [
      { username: "admin", password: "admin123", nama: "Admin KasirKu", role: "admin" },
      { username: "kasir1", password: "kasir123", nama: "Kasir Toko", role: "kasir" }
    ];
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(defaultUsers));
  }
}

function getUsers() {
  seedUsers();
  return JSON.parse(localStorage.getItem(AUTH_USERS_KEY));
}

function saveUsers(list) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(list));
}

function getSession() {
  const raw = localStorage.getItem(AUTH_SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

function isAdmin() {
  const s = getSession();
  return !!s && s.role === "admin";
}

function login(username, password) {
  const users = getUsers();
  const found = users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
  );
  if (!found) return false;
  localStorage.setItem(
    AUTH_SESSION_KEY,
    JSON.stringify({ username: found.username, nama: found.nama, role: found.role, loginAt: Date.now() })
  );
  return true;
}

function logout() {
  localStorage.removeItem(AUTH_SESSION_KEY);
  window.location.href = "login.html";
}

// Panggil di halaman yang wajib login (dashboard)
function requireAuth() {
  seedUsers();
  const session = getSession();
  if (!session) {
    window.location.href = "login.html";
  }
  return session;
}

// Kalau sudah login lalu buka login.html lagi, langsung lempar ke dashboard
function redirectIfLoggedIn() {
  if (getSession()) {
    window.location.href = "dashboard.html";
  }
}

/* ---------- Manajemen Pengguna (khusus admin) ---------- */
function tambahUser(username, password, nama, role) {
  const users = getUsers();
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, pesan: "Username sudah dipakai." };
  }
  users.push({ username, password, nama, role });
  saveUsers(users);
  return { ok: true };
}

function hapusUser(username) {
  const users = getUsers();
  const target = users.find((u) => u.username === username);
  if (!target) return { ok: false, pesan: "Pengguna tidak ditemukan." };

  const jumlahAdmin = users.filter((u) => u.role === "admin").length;
  if (target.role === "admin" && jumlahAdmin <= 1) {
    return { ok: false, pesan: "Tidak bisa menghapus satu-satunya akun admin." };
  }
  const session = getSession();
  if (session && session.username === username) {
    return { ok: false, pesan: "Tidak bisa menghapus akun yang sedang login." };
  }

  saveUsers(users.filter((u) => u.username !== username));
  return { ok: true };
}

document.addEventListener("DOMContentLoaded", () => {
  seedUsers();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    redirectIfLoggedIn();
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;
      const errorBox = document.getElementById("authError");

      if (login(username, password)) {
        window.location.href = "dashboard.html";
      } else {
        errorBox.textContent = "Username atau password salah. Coba lagi.";
        errorBox.style.display = "block";
      }
    });
  }
});
