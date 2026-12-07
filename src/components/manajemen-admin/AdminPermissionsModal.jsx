import { useState, useEffect } from 'react';
import { X, Shield, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { adminService } from '../../api/services/adminService';

// Sesuai backend: available_permissions dari GET /superadmin/admins
const AVAILABLE_PERMISSIONS = [
  {
    key: 'verifikasi_relawan',
    label: 'Verifikasi Relawan',
    description: 'Izin melihat daftar relawan pending dan memverifikasi atau menolak pendaftaran.',
  },
  {
    key: 'kelola_laporan',
    label: 'Kelola Laporan Darurat',
    description: 'Izin memantau seluruh laporan kasus SOS dan mengubah status penanganan laporan.',
  },
  {
    key: 'pantau_peta',
    label: 'Pantau Peta Kasus',
    description: 'Izin mengakses peta pemantauan sebaran kejadian kasus darurat dan lokasi relawan.',
  },
  {
    key: 'kelola_relawan',
    label: 'Kelola Data Relawan',
    description: 'Izin melihat direktori relawan dan mengaktifkan / menonaktifkan status relawan.',
  },
  {
    key: 'broadcast_sirene',
    label: 'Broadcast Sirene Posko',
    description: 'Izin memicu sirene alarm darurat di seluruh titik posko siaga.',
  },
  {
    key: 'kelola_pengguna',
    label: 'Kelola Pengguna',
    description: 'Izin mengakses halaman Kelola Pengguna dan memantau BPM pengguna. Kontak pengguna tetap disamarkan.',
  },
  {
    key: 'kelola_admin',
    label: 'Kelola Administrator',
    description: 'Izin membuat akun admin baru serta mengonfigurasi hak akses administrator.',
  },
];

export default function AdminPermissionsModal({ admin, onClose, onSave }) {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sinkronisasi state saat admin berubah
  useEffect(() => {
    if (admin) {
      const perms = Array.isArray(admin.permissions) ? admin.permissions : [];
      setSelected(perms);
      setError('');
    }
  }, [admin]);

  if (!admin) return null;

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      await adminService.updateAdminPermissions(admin.id, selected);
      onSave(selected);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Gagal memperbarui hak akses. Coba lagi.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-permissions-title"
        className="flex w-full max-h-[calc(100dvh-0.5rem)] flex-col overflow-hidden rounded-t-2xl border border-[#eaedf1] bg-white shadow-2xl sm:max-w-3xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:items-center sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Shield size={16} />
            </div>
            <div className="min-w-0">
              <h2 id="admin-permissions-title" className="text-[17px] font-bold text-slate-900">
                Kelola Hak Akses
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {admin.name || admin.nama}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kelola hak akses"
            className="w-8 h-8 flex-shrink-0 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex shrink-0 items-start gap-2 border-b border-red-100 bg-red-50 px-5 py-2.5 text-[12px] font-semibold text-red-700 sm:px-6"
          >
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Permission List */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Hak Akses Tersedia
            </p>
            <span className="flex-shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-bold text-slate-500">
              {selected.length}/{AVAILABLE_PERMISSIONS.length} dipilih
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-2">
            {AVAILABLE_PERMISSIONS.map((p, index) => {
              const isChecked = selected.includes(p.key);
              const isLast = index === AVAILABLE_PERMISSIONS.length - 1;
              return (
                <label
                  key={p.key}
                  className={`flex items-start gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors ${
                    isLast ? 'md:col-span-2' : ''
                  } ${
                    isChecked
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(p.key)}
                    className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0 cursor-pointer"
                    disabled={loading}
                  />
                  <div className="min-w-0">
                    <p className={`text-[13px] font-semibold ${isChecked ? 'text-emerald-800' : 'text-slate-700'}`}>
                      {p.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {p.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Footer: note + actions */}
        <div className="shrink-0 border-t border-slate-100 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 text-[11px] leading-relaxed text-amber-700">
            Hak akses yang diberikan berlaku segera setelah disimpan. Admin yang hak aksesnya dikosongkan hanya dapat mengakses Beranda.
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-11 w-full rounded-xl bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50 cursor-pointer sm:h-10 sm:w-auto"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 cursor-pointer sm:h-10 sm:w-auto"
            >
              {loading ? (
                <><Loader2 size={14} className="animate-spin" /><span>Menyimpan...</span></>
              ) : (
                <><CheckCircle2 size={14} /><span>Simpan Perubahan</span></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
