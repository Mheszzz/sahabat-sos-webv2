import { useEffect, useState } from 'react';

/**
 * Mengembalikan timestamp "sekarang" yang diperbarui berkala.
 * Dipakai agar badge Live otomatis hilang saat data sudah melewati batas waktu.
 *
 * @param {number} intervalMs
 * @returns {number}
 */
export function useLiveClock(intervalMs = 15000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
