import { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  GraduationCap,
  LogOut,
  Phone,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useApp } from '@/store-context';

export function ProfilePage() {
  const { session, profile, setProfile, goHome, showToast, logout, resetDemoData } = useApp();
  const isDemoAccount = session?.role === 'demo';
  const [editing, setEditing] = useState(!profile);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [name, setName] = useState(profile?.name ?? '');
  const [nim, setNim] = useState(profile?.nim ?? '');
  const [wa, setWa] = useState(profile?.wa ?? '');

  const handleSave = () => {
    if (!name.trim() || !nim.trim()) return;
    setProfile({ name: name.trim(), nim: nim.trim(), wa: wa.trim() });
    setEditing(false);
    showToast('Profil berhasil disimpan!', 'success');
  };

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
    showToast('Kamu sudah keluar dari akun', 'info');
  };

  const handleReset = () => {
    setConfirmReset(false);
    resetDemoData();
    showToast('Data demo berhasil direset. Akun demo sudah dibuat ulang.', 'info');
  };

  const handleCancelEdit = () => {
    if (profile) {
      setEditing(false);
      setName(profile.name);
      setNim(profile.nim);
      setWa(profile.wa);
    } else {
      goHome();
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white pb-3 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)] shadow-sm md:top-16 md:pb-4 md:pt-4">
        <div className="mx-auto w-full max-w-3xl px-5 md:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50">
              <User className="h-[18px] w-[18px] text-primary-700" />
            </div>
            <h1 className="text-lg font-bold text-stone-800 md:text-xl">Profil Mahasiswa</h1>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            Data tersimpan di perangkat ini
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 pb-28 pt-4 md:px-8 md:pb-16">
        {profile && !editing ? (
          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr] md:items-start">
            {/* Profile card */}
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/60">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-2xl font-extrabold text-white shadow-lg shadow-primary-600/20">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="mt-3 text-xl font-bold text-stone-800">{profile.name}</h2>
                <div className="mt-1 flex items-center gap-1.5">
                  <BadgeCheck className={`h-4 w-4 ${isDemoAccount ? 'text-primary-600' : 'text-success-500'}`} />
                  <span className="text-sm font-medium text-stone-500">
                    {isDemoAccount ? 'Akun Demo' : 'Mahasiswa Aktif'}
                  </span>
                </div>
                {isDemoAccount && (
                  <p className="mt-1 text-xs text-stone-500">
                    Bisa mensimulasikan status pesanan
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-3">
                <InfoRow icon={GraduationCap} label="NIM" value={profile.nim} />
                {profile.wa && <InfoRow icon={Phone} label="WhatsApp" value={profile.wa} />}
              </div>

              <div
                className={`mt-4 rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  isDemoAccount
                    ? 'bg-primary-50 text-primary-700'
                    : 'bg-stone-50 text-stone-600'
                }`}
              >
                {isDemoAccount
                  ? 'Akun ini memiliki tombol “Simulasikan Status Berubah” di halaman tiket agar demo tidak perlu menunggu lama.'
                  : 'Pesananmu diproses sesuai waktu ambil yang dipilih.'}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <button
                onClick={() => setEditing(true)}
                className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800"
              >
                <User className="h-4 w-4" />
                Edit Profil
              </button>

              {confirmLogout ? (
                <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-stone-200/60">
                  <p className="text-center text-xs font-semibold text-stone-600">
                    Yakin ingin keluar dari akun ini?
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => setConfirmLogout(false)}
                      className="btn-press flex-1 rounded-xl bg-stone-100 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleLogout}
                      className="btn-press flex-1 rounded-xl bg-error-600 py-2.5 text-sm font-bold text-white hover:bg-error-700"
                    >
                      Ya, Keluar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmLogout(true)}
                  className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-bold text-stone-600 shadow-sm ring-1 ring-stone-200/60 hover:bg-stone-50"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </button>
              )}

              {isDemoAccount && (
                <>
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-bold text-stone-600 shadow-sm ring-1 ring-stone-200/60 hover:bg-stone-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Data Demo
                  </button>
                  <p className="px-2 text-center text-[11px] leading-relaxed text-stone-500">
                    Menghapus semua akun, riwayat, dan pesanan di perangkat ini.
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          /* Edit form */
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/60 md:mx-auto md:max-w-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-800">
                {profile ? 'Edit Profil' : 'Lengkapi Identitas'}
              </h2>
              <button
                onClick={handleCancelEdit}
                aria-label="Tutup form profil"
                className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!profile && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-warning-50 px-4 py-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-warning-600" />
                <p className="text-xs font-medium text-warning-700">
                  Identitas ini akan otomatis terisi saat memesan. Lengkapi dulu ya!
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  Nama Lengkap / Panggilan <span className="text-error-500">*</span>
                </label>
                <input
                  id="profile-name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-nim"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  NIM Mahasiswa <span className="font-normal text-stone-500">(dipakai untuk login)</span>
                </label>
                <input
                  id="profile-nim"
                  name="nim"
                  autoComplete="off"
                  value={nim}
                  readOnly
                  inputMode="numeric"
                  className="w-full cursor-not-allowed rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-500 focus:outline-none"
                />
                <p className="mt-1 text-xs text-stone-500">
                  NIM tidak bisa diubah karena menjadi identitas akunmu.
                </p>
              </div>
              <div>
                <label
                  htmlFor="profile-wa"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  No. WhatsApp <span className="text-stone-500 font-normal">(Opsional)</span>
                </label>
                <input
                  id="profile-wa"
                  name="wa"
                  type="tel"
                  autoComplete="tel"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  inputMode="tel"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={!name.trim() || !nim.trim()}
              className="btn-press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Simpan Profil
            </button>
            <button
              onClick={handleCancelEdit}
              className="btn-press mt-2 w-full rounded-2xl bg-stone-100 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200"
            >
              Batal
            </button>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmReset}
        title="Reset semua data demo?"
        description={
          <>
            Semua akun, riwayat pesanan, dan data pesanan di perangkat ini akan dihapus.
            Akun demo akan dibuat ulang otomatis setelah halaman login terbuka.
          </>
        }
        confirmLabel="Ya, reset data"
        cancelLabel="Batal"
        tone="danger"
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-100">
        <Icon className="h-[18px] w-[18px] text-primary-700" />
      </div>
      <div>
        <p className="text-xs font-medium text-stone-500">{label}</p>
        <p className="text-sm font-bold text-stone-700">{value}</p>
      </div>
    </div>
  );
}
