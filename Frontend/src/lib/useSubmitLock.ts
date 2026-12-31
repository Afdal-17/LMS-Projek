"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Kunci anti submit ganda.
 *
 * Dipakai untuk mencegah user spam klik saat proses masih berjalan
 * sehingga data yang sama terkirim dua kali atau lebih:
 *
 * - `locked` → true selama handler berjalan, untuk men-disable tombol.
 * - `run`    → bungkus handler; klik kedua diabaikan sampai yang pertama
 *              selesai. Ref dicek sinkron sehingga double-click pada tick
 *              yang sama pun tetap aman.
 */
export function useSubmitLock() {
  const [locked, setLocked] = useState(false);
  const lockRef = useRef(false);

  const run = useCallback(async (fn: () => void | Promise<void>) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setLocked(true);
    try {
      await fn();
    } finally {
      lockRef.current = false;
      setLocked(false);
    }
  }, []);

  return { locked, run };
}
