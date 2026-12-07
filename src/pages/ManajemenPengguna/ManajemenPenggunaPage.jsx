import { useNavigate, useOutletContext } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../../components/global/PageHeader';
import { useManajemenPengguna } from '../../hooks/manajemen-pengguna/useManajemenPengguna';
import { useLiveClock } from '../../hooks/useLiveClock';
import PenggunaFilters from '../../components/manajemen-pengguna/PenggunaFilters';
import PenggunaTable from '../../components/manajemen-pengguna/PenggunaTable';
import PenggunaAccessDenied from '../../components/manajemen-pengguna/PenggunaAccessDenied';

export default function ManajemenPenggunaPage() {
  const navigate = useNavigate();
  const { currentUser } = useOutletContext() || {};
  const now = useLiveClock();

  const isSuperAdmin =
    currentUser?.role?.toLowerCase() === 'superadmin' ||
    currentUser?.role?.toLowerCase() === 'super admin';
  const canAccess =
    isSuperAdmin ||
    (Array.isArray(currentUser?.permissions) &&
      currentUser.permissions.includes('kelola_pengguna'));

  const {
    penggunaList,
    meta,
    searchQuery,
    setSearchQuery,
    kategoriUser,
    setKategoriUser,
    kategoriBpm,
    setKategoriBpm,
    setCurrentPage,
    hasActiveFilters,
    resetFilters,
    isLoading,
    isRefreshing,
    error,
    refreshAll,
  } = useManajemenPengguna({ enabled: canAccess });

  if (!canAccess) {
    return <PenggunaAccessDenied />;
  }

  const handleSelectPengguna = (pengguna) => {
    navigate(`/manajemen-pengguna/${pengguna.id}`, {
      state: { pengguna },
    });
  };

  return (
    <div className="space-y-5 w-full relative">
      <PageHeader
        title="Manajemen Pengguna"
        description="Pantau profil, kategori disabilitas, dan data detak jantung (BPM) pengguna secara real-time."
        actions={
          <button
            type="button"
            onClick={refreshAll}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 h-10 rounded-xl text-[13px] font-semibold transition-colors disabled:opacity-60 cursor-pointer shadow-2xs"
          >
            <RefreshCw
              size={14}
              className={`text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span>Refresh</span>
          </button>
        }
      />

      <PenggunaFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        kategoriUser={kategoriUser}
        setKategoriUser={setKategoriUser}
        kategoriBpm={kategoriBpm}
        setKategoriBpm={setKategoriBpm}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <PenggunaTable
        penggunaList={penggunaList}
        meta={meta}
        isLoading={isLoading}
        error={error}
        onSelectPengguna={handleSelectPengguna}
        onPageChange={setCurrentPage}
        now={now}
      />
    </div>
  );
}
