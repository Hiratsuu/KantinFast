import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Phone,
  ShieldCheck,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CUSTOMER_ACCOUNT,
  DEMO_ACCOUNT,
  MIN_PASSWORD_LENGTH,
  ensureSeedAccounts,
  normalizeNim,
} from '@/lib/auth';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useApp } from '@/store-context';

type Mode = 'login' | 'register';

interface RegisterSuccess {
  name: string;
  nim: string;
}

export function AuthPage() {
  const { login, register, showToast } = useApp();
  const [mode, setMode] = useState<Mode>('login');

  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [wa, setWa] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<RegisterSuccess | null>(null);
  const [focusPassword, setFocusPassword] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  useFocusTrap(successRef, Boolean(success));

  useEffect(() => {
    ensureSeedAccounts();
  }, []);

  // Setelah pop-up ditutup, kursor langsung ke kolom password di halaman login.
  useEffect(() => {
    if (mode === 'login' && focusPassword) {
      document.getElementById('auth-password')?.focus();
      setFocusPassword(false);
    }
  }, [mode, focusPassword]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
    setPassword('');
    setConfirm('');
    setShowPassword(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (mode === 'login') {
      const result = login(nim, password);
      if (!result.ok) {
        setError(result.error ?? 'Gagal masuk. Coba lagi.');
        return;
      }
      showToast('Berhasil masuk. Selamat datang!', 'success');
      return;
    }

    if (password !== confirm) {
      setError('Konfirmasi password belum sama. Coba cek lagi.');
      return;
    }

    const result = register({ name, nim, wa, password });
    if (!result.ok) {
      setError(result.error ?? 'Gagal mendaftar. Coba lagi.');
      return;
    }

    // Jangan langsung masuk: tampilkan pop-up sukses, lalu arahkan ke login.
    setSuccess({ name: name.trim(), nim: normalizeNim(nim) });
    setPassword('');
    setConfirm('');
    setShowPassword(false);
  };

  const goToLogin = () => {
    if (!success) return;
    const registeredNim = success.nim;
    setSuccess(null);
    setName('');
    setWa('');
    switchMode('login');
    setNim(registeredNim);
    setFocusPassword(true);
  };

  const fillAccount = (account: typeof DEMO_ACCOUNT | typeof CUSTOMER_ACCOUNT) => {
    setMode('login');
    setNim(account.nim);
    setPassword(account.password);
    setError('');
  };

  // Saat pop-up tampil: kunci scroll latar & izinkan tombol Escape.
  useEffect(() => {
    if (!success) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') goToLogin();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  return (
    <div className="min-h-dvh bg-stone-50 md:grid md:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 px-5 pb-6 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] text-white md:flex md:flex-col md:justify-between md:px-12 md:py-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 md:h-80 md:w-80" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-primary-900/20 md:h-72 md:w-72" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
              <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight">KantinFast</p>
              <p className="mt-1 text-xs text-white/90">Pesan dulu, ambil pas datang!</p>
            </div>
          </div>

          <h1 className="mt-4 max-w-md text-xl font-extrabold leading-tight tracking-tight sm:text-2xl md:mt-10 md:text-4xl">
            <span className="md:hidden">Pesan dulu, ambil pas datang.</span>
            <span className="hidden md:inline">
              Lewati antrean kantin, bukan waktu belajarmu.
            </span>
          </h1>
          <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-white/90 md:mt-4 md:block md:text-base">
            Masuk dengan NIM kampusmu, pesan dari stan favorit, lalu ambil saat pesanan siap.
          </p>

          <ul className="mt-9 hidden space-y-3 text-sm md:block">
            <FeatureItem
              icon={ShieldCheck}
              title="Identitas otomatis terisi"
              description="Profil dan form pesanan langsung terisi dari akunmu."
            />
            <FeatureItem
              icon={UtensilsCrossed}
              title="Pesan lintas stan"
              description="Ayam geprek, soto, atau kopi — semua dalam satu aplikasi."
            />
            <FeatureItem
              icon={ArrowRight}
              title="Pantau status real-time"
              description="Lihat kapan pesanan mulai dimasak dan siap diambil."
            />
          </ul>
        </div>

        <p className="relative mt-7 hidden text-xs text-white/80 md:block">
          Proyek demo IMK · data akun tersimpan di perangkat ini
        </p>
      </section>

      {/* Form panel */}
      <main className="flex items-center justify-center px-4 py-6 sm:px-5 md:px-10 md:py-12">
        <div className="w-full max-w-md">
          <div className="rounded-3xl bg-white p-5 shadow-xl shadow-stone-200/60 ring-1 ring-stone-200/60 sm:p-8">
            <div className="mb-5 sm:mb-6">
              <h2 className="text-lg font-extrabold text-stone-800 sm:text-xl">
                {mode === 'login' ? 'Masuk ke KantinFast' : 'Buat Akun Baru'}
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                {mode === 'login'
                  ? 'Gunakan NIM dan password akunmu.'
                  : 'Isi data diri, nanti profilmu terisi otomatis.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-4">
                {mode === 'register' && (
                  <Field
                    id="auth-name"
                    label="Nama Lengkap"
                    icon={User}
                    value={name}
                    onChange={setName}
                    placeholder="Contoh: Budi Santoso"
                    autoComplete="name"
                    required
                  />
                )}

                <Field
                  id="auth-nim"
                  label="NIM"
                  icon={GraduationCap}
                  value={nim}
                  onChange={setNim}
                  placeholder="Contoh: 2310512001"
                  autoComplete="username"
                  inputMode="numeric"
                  type="tel"
                  required
                />

                {mode === 'register' && (
                  <Field
                    id="auth-wa"
                    label="No. WhatsApp"
                    hint="(opsional)"
                    icon={Phone}
                    value={wa}
                    onChange={setWa}
                    placeholder="Contoh: 081234567890"
                    autoComplete="tel"
                    inputMode="tel"
                    type="tel"
                  />
                )}

                <Field
                  id="auth-password"
                  label="Password"
                  icon={Lock}
                  value={password}
                  onChange={setPassword}
                  placeholder={
                    mode === 'login' ? 'Masukkan password' : `Minimal ${MIN_PASSWORD_LENGTH} karakter`
                  }
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  type={showPassword ? 'text' : 'password'}
                  required
                  action={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="btn-press flex h-10 w-10 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                />

                {mode === 'register' && (
                  <Field
                    id="auth-confirm"
                    label="Konfirmasi Password"
                    icon={Lock}
                    value={confirm}
                    onChange={setConfirm}
                    placeholder="Ulangi password"
                    autoComplete="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                  />
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl bg-error-50 px-4 py-3 text-sm font-medium text-error-700"
                >
                  <span aria-hidden="true">⚠</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn-press mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
              >
                {mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-stone-200" />
              <span className="text-xs font-medium text-stone-500">atau</span>
              <div className="h-px flex-1 bg-stone-200" />
            </div>

            {mode === 'login' ? (
              <div className="mt-5 text-center">
                <p className="text-sm text-stone-600">Belum punya akun?</p>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="btn-press mt-2 min-h-11 w-full rounded-2xl bg-white py-3 text-sm font-bold text-primary-700 ring-1 ring-primary-200 hover:bg-primary-50"
                >
                  Daftar
                </button>
              </div>
            ) : (
              <div className="mt-5 text-center">
                <p className="text-sm text-stone-600">Sudah punya akun?</p>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="btn-press mt-2 min-h-11 w-full rounded-2xl bg-white py-3 text-sm font-bold text-primary-700 ring-1 ring-primary-200 hover:bg-primary-50"
                >
                  Masuk
                </button>
              </div>
            )}
          </div>

          {mode === 'login' && (
            <div className="mt-4 rounded-2xl bg-white/70 p-4 ring-1 ring-stone-200/60">
              <p className="text-xs font-semibold text-stone-600">Akun siap pakai untuk audit</p>
              <p className="mt-1 text-xs text-stone-500">Pilih akun untuk mengisi form otomatis.</p>

              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => fillAccount(DEMO_ACCOUNT)}
                  className="btn-press flex min-h-14 w-full items-center gap-3 rounded-xl bg-primary-50 px-3 py-2 text-left ring-1 ring-primary-100 hover:bg-primary-100"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-stone-700">Akun Demo</span>
                    <span className="block truncate text-[11px] text-stone-500">
                      {DEMO_ACCOUNT.nim} · {DEMO_ACCOUNT.password}
                    </span>
                    <span className="block text-[10px] font-semibold text-primary-700">
                      Bisa simulasi status pesanan
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => fillAccount(CUSTOMER_ACCOUNT)}
                  className="btn-press flex min-h-14 w-full items-center gap-3 rounded-xl bg-white px-3 py-2 text-left ring-1 ring-stone-200/70 hover:bg-stone-50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-stone-700">Akun Pelanggan</span>
                    <span className="block truncate text-[11px] text-stone-500">
                      {CUSTOMER_ACCOUNT.nim} · {CUSTOMER_ACCOUNT.password}
                    </span>
                    <span className="block text-[10px] font-semibold text-stone-500">
                      Tanpa tombol simulasi, menunggu waktu nyata
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
                Akun demo dapat mempercepat status lewat tombol di halaman tiket. Akun pelanggan
                mengikuti waktu ambil seperti pengguna biasa.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Pop-up pendaftaran berhasil */}
      {success && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
          <div
            className="animate-fade-in absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
            onClick={goToLogin}
          />
          <div
            ref={successRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-success-title"
            tabIndex={-1}
            className="animate-scale-in relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl focus:outline-none"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50">
              <CheckCircle2 className="h-7 w-7 text-success-700" aria-hidden="true" />
            </div>
            <h2 id="register-success-title" className="mt-4 text-lg font-bold text-stone-800">
              Pendaftaran berhasil!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Akun <span className="font-bold text-stone-800">{success.nim}</span> sudah dibuat.
              Sekarang masuk dengan NIM dan password yang kamu daftarkan.
            </p>
            <button
              type="button"
              autoFocus
              onClick={goToLogin}
              className="btn-press mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
            >
              Masuk ke Halaman Login
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FeatureItem({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span>
        <span className="block font-semibold leading-snug">{title}</span>
        <span className="block text-xs leading-relaxed text-white/85">{description}</span>
      </span>
    </li>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  icon: typeof User;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'password' | 'tel';
  inputMode?: 'text' | 'numeric' | 'tel';
  autoComplete?: string;
  required?: boolean;
  action?: ReactNode;
}

function Field({
  id,
  label,
  hint,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  autoComplete,
  required,
  action,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-stone-700">
        {label}
        {hint && <span className="ml-1 font-normal text-stone-500">{hint}</span>}
        {required && <span className="ml-0.5 text-error-500">*</span>}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
          aria-hidden="true"
        />
        <input
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          className={`min-h-12 w-full rounded-2xl border border-stone-200 bg-white py-3 pl-11 text-base text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 sm:text-sm ${
            action ? 'pr-14' : 'pr-4'
          }`}
        />
        {action && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{action}</div>}
      </div>
    </div>
  );
}
