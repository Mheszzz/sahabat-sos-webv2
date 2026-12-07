import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';

/**
 * Tampilan 403 untuk halaman Kelola Pengguna.
 * Dipakai ketika admin tidak memiliki izin kelola_pengguna.
 */
export default function PenggunaAccessDenied() {
  return (
    <div className="p-8 lg:p-16 max-w-[700px] mx-auto text-center space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-xs">
        <Lock size={30} />
      </div>
      <div>
        <h1 className="text-[24px] font-black text-slate-900">
          403: Akses Ditolak
        </h1>
        <p className="text-[13px] text-slate-500 mt-2 leading-relaxed">
          Anda memerlukan izin <span className="font-semibold text-slate-700">kelola_pengguna</span>{' '}
          atau hak akses Super Admin untuk membuka halaman Kelola Pengguna.
        </p>
      </div>
      <Link
        to="/"
        className="btn-base btn-primary text-[13px] h-10 px-5 inline-flex shadow-xs"
      >
        <ArrowLeft size={14} />
        <span>Kembali ke Dashboard Utama</span>
      </Link>
    </div>
  );
}
