'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Transisi keluar: isi halaman naik sedikit sambil memudar, baru pindah halaman.
// Hanya untuk klik biasa pada tautan internal. Dilewati untuk Ctrl/Cmd/Shift-klik, target baru,
// unduhan, tautan # satu halaman, dan saat pengunjung memilih "kurangi gerakan".
export function TransisiKeluar() {
  const router = useRouter();
  useEffect(() => {
    const kurang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (kurang) return;
    let sibuk = false;
    function klik(e: MouseEvent) {
      if (sibuk || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      if (u.pathname.startsWith('/redaksi') || u.pathname.startsWith('/api') || u.pathname.startsWith('/akun') || u.pathname.startsWith('/masuk')) return;
      const isi = document.querySelector('.halaman-masuk');
      if (!isi) return;
      e.preventDefault();
      sibuk = true;
      isi.classList.add('halaman-keluar');
      window.setTimeout(() => {
        router.push(u.pathname + u.search + u.hash);
        sibuk = false;
      }, 260);
    }
    document.addEventListener('click', klik);
    return () => document.removeEventListener('click', klik);
  }, [router]);
  return null;
}
