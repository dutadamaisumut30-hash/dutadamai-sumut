import type { ReactNode } from 'react';
import Script from 'next/script';
import { Header } from '@/components/publik/Header';
import { Footer } from '@/components/publik/Footer';
import { BilahProgres } from '@/components/publik/BilahProgres';
import { TransisiKeluar } from '@/components/publik/TransisiKeluar';
import { EfekScroll } from '@/components/publik/EfekScroll';
import { muatKontenSitus } from '@/fitur/situs/publik';
import '@/components/publik/efek.css';

// Konten situs (menu, footer, teks halaman) bisa diubah Admin, jadi halaman publik dibaca saat diminta.
export const dynamic = 'force-dynamic';

export default async function LayoutPublik({ children }: { children: ReactNode }) {
  const konten = await muatKontenSitus();
  return (
    <>
      {process.env.NEXT_PUBLIC_UMAMI_URL && process.env.NEXT_PUBLIC_UMAMI_ID && (
        <Script defer src={`${process.env.NEXT_PUBLIC_UMAMI_URL}/script.js`} data-website-id={process.env.NEXT_PUBLIC_UMAMI_ID} strategy="afterInteractive" />
      )}
      <a href="#isi" className="sr-only">Lewati ke isi</a>
      <BilahProgres />
      <EfekScroll />
      <TransisiKeluar />
      <Header menu={konten.menu_utama} />
      <main id="isi" className="wrap" style={{ paddingTop: 24, paddingBottom: 48 }}>
        {children}
      </main>
      <Footer footer={konten.footer} />
    </>
  );
}
