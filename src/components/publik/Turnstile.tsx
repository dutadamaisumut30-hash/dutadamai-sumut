'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

type ApiTurnstile = {
  render: (el: HTMLElement, opsi: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
const ambilApi = () => (window as unknown as { turnstile?: ApiTurnstile }).turnstile;

// Widget Cloudflare Turnstile. Dirender secara eksplisit di setiap kemunculan komponen (termasuk saat pengunjung
// kembali ke langkah formulir), supaya tidak bergantung pada pemindaian otomatis yang hanya berjalan sekali.
// Token diberikan lewat onToken, dan dikosongkan saat kedaluwarsa atau galat.
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const wadah = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  const [diblokir, setDiblokir] = useState(false);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) return;
    let widgetId: string | null = null;
    let selesai = false;
    const mulai = Date.now();

    const cek = setInterval(() => {
      const api = ambilApi();
      const el = wadah.current;
      if (api && el && widgetId === null) {
        clearInterval(cek);
        try {
          widgetId = api.render(el, {
            sitekey: siteKey,
            callback: (t: string) => {
              setGalat('');
              onTokenRef.current(t);
            },
            'expired-callback': () => onTokenRef.current(''),
            'error-callback': (kode?: string) => {
              onTokenRef.current('');
              setGalat(String(kode ?? 'tidak-diketahui'));
              return true;
            },
          });
        } catch (err) {
          setGalat(err instanceof Error ? err.message : 'gagal-render');
        }
        return;
      }
      // Skrip Cloudflare tidak termuat dalam 6 detik (pemblokir iklan, Brave Shields, jaringan).
      if (!selesai && Date.now() - mulai > 6000) {
        selesai = true;
        clearInterval(cek);
        setDiblokir(true);
        // Kunci uji Cloudflare (1x0000...) menerima token apa pun. Hanya untuk pengembangan lokal, tidak berlaku dengan kunci asli.
        if (siteKey.startsWith('1x00000000')) onTokenRef.current('lewati-mode-uji');
      }
    }, 200);

    return () => {
      clearInterval(cek);
      const api = ambilApi();
      if (api && widgetId !== null) {
        try {
          api.remove(widgetId);
        } catch {
          /* widget sudah hilang */
        }
      }
    };
  }, [siteKey]);

  if (!siteKey) {
    return <div className="warn">Verifikasi keamanan belum dikonfigurasi, jadi formulir belum bisa dikirim.</div>;
  }

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" />
      <div ref={wadah} />
      {diblokir && (
        <div className="warn" role="status">
          {siteKey.startsWith('1x00000000')
            ? 'Mode uji: pemblokir (mis. Brave Shields) menahan widget Cloudflare, jadi verifikasi dilewati otomatis. Dengan kunci asli hal ini tidak berlaku.'
            : 'Verifikasi keamanan tidak termuat. Matikan pemblokir iklan atau Brave Shields untuk situs ini, lalu muat ulang halaman.'}
        </div>
      )}
      {galat && (
        <div className="warn" role="status">
          Verifikasi keamanan gagal (kode {galat}). Muat ulang halaman. Kalau tetap gagal, hubungi tim IT dan sebutkan kode ini.
        </div>
      )}
    </>
  );
}

/** Keterangan di dekat tombol kirim: menjelaskan kenapa tombol belum aktif. */
export function KeteranganVerifikasi({ token, sibuk }: { token: string; sibuk?: boolean }) {
  if (sibuk) return <p className="muted ver-ket" role="status">Mengirim…</p>;
  if (token) return <p className="ver-ket ver-ok" role="status">✓ Verifikasi keamanan selesai</p>;
  return <p className="muted ver-ket" role="status">Menunggu verifikasi keamanan… tombol kirim aktif setelah selesai.</p>;
}
