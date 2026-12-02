import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, XCircle } from 'lucide-react';
import PageHeader from '../../components/global/PageHeader';
import { usePenggunaDashboard } from '../../hooks/manajemen-pengguna/usePenggunaDashboard';
import PenggunaProfileCard from '../../components/manajemen-pengguna/PenggunaProfileCard';
import PenggunaBpmSummaryCards from '../../components/manajemen-pengguna/PenggunaBpmSummaryCards';
import PenggunaBpmChart from '../../components/manajemen-pengguna/PenggunaBpmChart';
import PenggunaBpmHistoryTable from '../../components/manajemen-pengguna/PenggunaBpmHistoryTable';
import { formatDateTime } from '../../utils/dateHelper';

export default function PenggunaDashboardPage() {
  const { userId } = useParams();
  const location = useLocation();
  const initialPengguna = location.state?.pengguna || null;

  const {
    pengguna,
    latest,
    summary,
    chartRecords,
    historyRecords,
    periodMode,
    days,
    selectedDate,
    historyOrder,
    setHistoryOrder,
    handleSelectDays,
    handleSelectDate,
    isLoading,
    isRefreshing,
    error,
    lastFetchedAt,
    refresh,
  } = usePenggunaDashboard(userId, initialPengguna);

  const periodLabel =
    periodMode === 'date' && selectedDate
      ? `Tanggal ${selectedDate}`
      : days === 1
      ? '24 jam terakhir'
      : `${days} hari terakhir`;

  return (
    <div className="space-y-5 w-full relative">
      <PageHeader
        title={pengguna?.name ? `Dashboard Pengguna · ${pengguna.name}` : 'Dashboard Pengguna'}
        description="Pemantauan profil pengguna, ringkasan detak jantung (BPM), grafik tren, dan riwayat pengukuran."
        actions={
          <>
            <Link
              to="/manajemen-pengguna"
              className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 h-10 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors shadow-2xs"
            >
              <ArrowLeft size={14} />
              <span>Daftar Pengguna</span>
            </Link>
            <button
              type="button"
              onClick={refresh}
              disabled={isRefreshing || isLoading}
              className="flex items-center gap-2 bg-[#0b6f61] hover:bg-[#085d52] text-white px-4 h-10 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? 'animate-spin' : ''}
              />
              <span>Muat Ulang</span>
            </button>
          </>
        }
      />

      {lastFetchedAt && !error && (
        <p className="text-[11.5px] text-slate-400 -mt-3">
          Data terakhir disinkronkan: {formatDateTime(lastFetchedAt)}
        </p>
      )}

      {error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-10 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
            <XCircle size={24} />
          </div>
          <p className="text-[14px] font-bold text-red-700">{error}</p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Link
              to="/manajemen-pengguna"
              className="px-4 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ArrowLeft size={13} />
              <span>Kembali ke Daftar Pengguna</span>
            </Link>
            <button
              type="button"
              onClick={refresh}
              className="px-4 h-9 rounded-xl bg-[#0b6f61] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#085d52] cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Coba Lagi</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 1. User Profile */}
          <PenggunaProfileCard
            pengguna={pengguna}
            latest={latest}
            isLoading={isLoading}
          />

          {/* 2. Ringkasan BPM */}
          <PenggunaBpmSummaryCards
            latest={latest}
            summary={summary}
            periodLabel={periodLabel}
            isLoading={isLoading}
          />

          {/* 3. Grafik Riwayat BPM */}
          <PenggunaBpmChart
            records={chartRecords}
            periodMode={periodMode}
            days={days}
            selectedDate={selectedDate}
            onSelectDays={handleSelectDays}
            onSelectDate={handleSelectDate}
            isLoading={isLoading}
          />

          {/* 4. Riwayat Pengukuran BPM */}
          <PenggunaBpmHistoryTable
            records={historyRecords}
            historyOrder={historyOrder}
            onToggleOrder={setHistoryOrder}
            isLoading={isLoading}
          />
        </>
      )}
    </div>
  );
}
