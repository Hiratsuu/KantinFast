import { useState } from 'react';
import { AlertCircle, BadgeCheck, GraduationCap, Phone, RotateCcw, User, X } from 'lucide-react';
import { useApp } from '@/store';

export function ProfilePage() {
  const { profile, setProfile, goHome, showToast } = useApp();
  const [editing, setEditing] = useState(!profile);
  const [name, setName] = useState(profile?.name ?? '');
  const [nim, setNim] = useState(profile?.nim ?? '');
  const [wa, setWa] = useState(profile?.wa ?? '');

  const handleSave = () => {
    if (!name.trim() || !nim.trim()) return;
    setProfile({ name: name.trim(), nim: nim.trim(), wa: wa.trim() });
    setEditing(false);
    showToast('Profil berhasil disimpan!', 'success');
  };

  const handleGantiAkun = () => {
    setProfile(null);
    setName('');
    setNim('');
    setWa('');
    setEditing(true);
    showToast('Silakan masukkan identitas baru', 'info');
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
              <User className="h-4.5 w-4.5 text-primary-600" />
            </div>
            <h1 className="text-lg font-bold text-stone-800 md:text-xl">Profil Mahasiswa</h1>
          </div>
          <p className="mt-0.5 text-xs text-stone-400">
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
                  <BadgeCheck className="h-4 w-4 text-success-500" />
                  <span className="text-sm font-medium text-stone-500">Mahasiswa Aktif</span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <InfoRow icon={GraduationCap} label="NIM" value={profile.nim} />
                {profile.wa && <InfoRow icon={Phone} label="WhatsApp" value={profile.wa} />}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <button
                onClick={() => setEditing(true)}
                className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-700"
              >
                <User className="h-4 w-4" />
                Edit Profil
              </button>
              <button
                onClick={handleGantiAkun}
                className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-bold text-stone-600 shadow-sm ring-1 ring-stone-200/60 hover:bg-stone-50"
              >
                <RotateCcw className="h-4 w-4" />
                Ganti Akun
              </button>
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
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Nama Lengkap / Panggilan <span className="text-error-500">*</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  NIM Mahasiswa <span className="text-error-500">*</span>
                </label>
                <input
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="Contoh: 2310512001"
                  inputMode="numeric"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  No. WhatsApp <span className="text-stone-400 font-normal">(Opsional)</span>
                </label>
                <input
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  inputMode="tel"
                  className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={!name.trim() || !nim.trim()}
              className="btn-press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/30 hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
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
        <Icon className="h-4.5 w-4.5 text-primary-600" />
      </div>
      <div>
        <p className="text-xs font-medium text-stone-400">{label}</p>
        <p className="text-sm font-bold text-stone-700">{value}</p>
      </div>
    </div>
  );
}
