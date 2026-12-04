export function formatDate(value: string | null | undefined, withTime = false) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function timeAgo(value: string | null | undefined) {
  if (!value) return "-";
  const diff = Date.now() - new Date(value).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} hari lalu`;
  return formatDate(value);
}

export function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join("") || "U"
  );
}

/** Ubah ISO ke nilai input datetime-local (waktu lokal). */
export function toLocalInput(value: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Email atau password-nya salah nih. Coba cek lagi ya.";
  if (m.includes("email not confirmed")) return "Email kamu belum diverifikasi. Cek inbox dan klik link verifikasinya dulu ya.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Email ini udah terdaftar. Langsung login aja.";
  if (m.includes("password should be")) return "Password-nya minimal 8 karakter ya.";
  if (m.includes("rate limit") || m.includes("security purposes")) return "Kebanyakan percobaan nih. Tunggu sebentar, terus coba lagi ya.";
  if (m.includes("same password") || m.includes("different from the old")) return "Password baru harus beda dari yang lama ya.";
  if (m.includes("failed to fetch")) return "Nggak bisa nyambung ke server. Coba cek koneksi internetmu ya.";
  return message;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
