'use client';

import { useLayoutEffect, useRef } from 'react';

// Angka naik dari 0 ke nilai akhir saat tampil (easing keluar yang melambat).
// HTML server sudah berisi nilai akhir, jadi tanpa JavaScript atau dengan "kurangi gerakan" angkanya tetap benar.
export function AngkaHitung({ nilai, durasi = 1100 }: { nilai: number; durasi?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node || nilai <= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const mulai = performance.now();
    node.textContent = '0';
    const langkah = (t: number) => {
      const p = Math.min(1, (t - mulai) / durasi);
      node.textContent = String(Math.round(nilai * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(langkah);
    };
    raf = requestAnimationFrame(langkah);
    return () => {
      cancelAnimationFrame(raf);
      node.textContent = String(nilai);
    };
  }, [nilai, durasi]);
  return <span ref={el}>{nilai}</span>;
}
