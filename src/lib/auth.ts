import type { AccountRole, StudentProfile } from '@/lib/types';

/**
 * Autentikasi demo berbasis localStorage — TANPA server/database.
 *
 * Catatan keamanan: data akun bisa dibaca dari devtools dan hash di bawah ini
 * bukan pengaman produksi. Ini cukup untuk keperluan demo kelas.
 */
export interface Account extends StudentProfile {
  passwordHash: string;
  role: AccountRole;
  createdAt: string;
}

export type AuthResult =
  | { ok: true; account: Account }
  | { ok: false; error: string };

const ACCOUNTS_KEY = 'kantinfast_accounts';
const SESSION_KEY = 'kantinfast_session';
const SEED_KEY = 'kantinfast_demo_seed_v3';
const HASH_SALT = 'kantinfast-demo-v1';

/**
 * Akun demo: boleh memakai tombol simulasi status agar auditor tidak perlu
 * menunggu timer berjalan.
 */
export const DEMO_ACCOUNT = {
  name: 'Budi Santoso',
  nim: '2310512001',
  wa: '081234567890',
  password: 'kantin123',
  role: 'demo',
} as const;

/**
 * Akun pelanggan bawaan dari versi sebelumnya. Tidak dibuat lagi; data ini
 * hanya dipakai untuk membersihkan seed lama saat pengguna membuka aplikasi.
 */
const RETIRED_CUSTOMER_SEED = {
  name: 'Siti Aminah',
  nim: '2310512002',
  wa: '081298765432',
  password: 'pelanggan123',
} as const;

export const MIN_PASSWORD_LENGTH = 6;

/**
 * Hash sederhana (FNV-1a + campuran) untuk menyamarkan password di localStorage.
 * Bukan pengganti algoritma seperti bcrypt — hanya untuk demo.
 */
function hashPassword(password: string): string {
  const input = `${HASH_SALT}:${password}`;
  let a = 0x811c9dc5;
  let b = 0x1000193;

  for (let round = 0; round < 3; round += 1) {
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i) + round;
      a = Math.imul(a ^ code, 0x01000193) >>> 0;
      b = Math.imul((b + code) | 0, 0x85ebca6b) >>> 0;
    }
    a = (a ^ (b >>> 13)) >>> 0;
    b = (b ^ (a << 7)) >>> 0;
  }

  return `${a.toString(16).padStart(8, '0')}${b.toString(16).padStart(8, '0')}`;
}

export function normalizeNim(value: string): string {
  return value.replace(/\D/g, '').slice(0, 15);
}

/** Akun lama belum punya role; akun demo dikenali dari NIM-nya. */
function normalizeStoredAccount(account: Account): Account {
  const role: AccountRole =
    account.role === 'demo' || account.role === 'customer'
      ? account.role
      : account.nim === DEMO_ACCOUNT.nim
        ? 'demo'
        : 'customer';

  return role === account.role ? account : { ...account, role };
}

function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as Account[]).map(normalizeStoredAccount)
      : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: Account[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    /* ignore storage quota / privacy-mode errors */
  }
}

export function findAccount(nim: string): Account | null {
  const wanted = normalizeNim(nim);
  if (!wanted) return null;
  return readAccounts().find((account) => account.nim === wanted) ?? null;
}

export function registerAccount(input: {
  name: string;
  nim: string;
  wa: string;
  password: string;
}): AuthResult {
  const name = input.name.trim();
  const nim = normalizeNim(input.nim);
  const wa = input.wa.trim();

  if (name.length < 2) {
    return { ok: false, error: 'Nama minimal 2 karakter.' };
  }
  if (nim.length < 6) {
    return { ok: false, error: 'NIM minimal 6 digit angka.' };
  }
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `Password minimal ${MIN_PASSWORD_LENGTH} karakter.` };
  }
  if (findAccount(nim)) {
    return { ok: false, error: 'NIM ini sudah terdaftar. Silakan masuk dengan akun tersebut.' };
  }

  const account: Account = {
    name,
    nim,
    wa,
    passwordHash: hashPassword(input.password),
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  writeAccounts([account, ...readAccounts()]);
  return { ok: true, account };
}

export function loginAccount(nimInput: string, password: string): AuthResult {
  const nim = normalizeNim(nimInput);

  if (!nim) return { ok: false, error: 'NIM wajib diisi.' };
  if (!password) return { ok: false, error: 'Password wajib diisi.' };

  const account = findAccount(nim);
  if (!account) {
    return { ok: false, error: 'NIM belum terdaftar. Klik “Daftar” untuk membuat akun.' };
  }
  if (account.passwordHash !== hashPassword(password)) {
    return { ok: false, error: 'Password salah. Coba lagi.' };
  }

  return { ok: true, account };
}

export function startSession(nim: string) {
  try {
    localStorage.setItem(SESSION_KEY, normalizeNim(nim));
  } catch {
    /* ignore */
  }
}

export function endSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

export function getSessionAccount(): Account | null {
  try {
    const nim = localStorage.getItem(SESSION_KEY);
    if (!nim) return null;
    return findAccount(nim);
  } catch {
    return null;
  }
}

export function updateAccountProfile(
  nim: string,
  patch: { name: string; wa: string },
): Account | null {
  const wanted = normalizeNim(nim);
  let updated: Account | null = null;

  const accounts = readAccounts().map((account) => {
    if (account.nim !== wanted) return account;
    updated = { ...account, name: patch.name.trim(), wa: patch.wa.trim() };
    return updated;
  });

  if (updated) writeAccounts(accounts);
  return updated;
}

/**
 * Menyiapkan satu akun bawaan: akun demo dengan tombol simulasi status.
 *
 * Akun pelanggan tidak dibuat otomatis. Pengguna (atau auditor) membuatnya
 * sendiri lewat tombol “Daftar”. Akun yang sudah ada tidak ditimpa.
 */
export function ensureSeedAccounts() {
  try {
    // Bersihkan penanda seed versi lama agar tidak membingungkan audit.
    localStorage.removeItem('kantinfast_seed_accounts_v2');
    localStorage.removeItem('kantinfast_demo_seed_v1');

    if (localStorage.getItem(SEED_KEY)) return;
    localStorage.setItem(SEED_KEY, '1');

    const accounts = readAccounts();

    // Versi lama sempat membuat akun pelanggan bawaan. Hapus hanya jika
    // akun itu masih persis seperti seed lama, agar akun buatan pengguna
    // dengan NIM yang sama tidak ikut terhapus.
    const cleaned = accounts.filter(
      (account) =>
        !(
          account.nim === RETIRED_CUSTOMER_SEED.nim &&
          account.name === RETIRED_CUSTOMER_SEED.name &&
          account.passwordHash === hashPassword(RETIRED_CUSTOMER_SEED.password)
        ),
    );
    const existingNims = new Set(cleaned.map((account) => account.nim));
    const createdAt = new Date().toISOString();
    const seeds: Account[] = [];

    if (!existingNims.has(DEMO_ACCOUNT.nim)) {
      seeds.push({
        name: DEMO_ACCOUNT.name,
        nim: DEMO_ACCOUNT.nim,
        wa: DEMO_ACCOUNT.wa,
        passwordHash: hashPassword(DEMO_ACCOUNT.password),
        role: DEMO_ACCOUNT.role,
        createdAt,
      });
    }

    if (seeds.length > 0 || cleaned.length !== accounts.length) {
      writeAccounts([...seeds, ...cleaned]);
    }
  } catch {
    /* ignore */
  }
}
