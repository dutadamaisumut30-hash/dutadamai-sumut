import type { ReactNode } from 'react';
import '@/components/redaksi/gerak.css';
import { Kabar } from '@/components/redaksi/Kabar';

// template.tsx dibuat ulang tiap pindah halaman, jadi isi halaman redaksi naik dari bawah di setiap navigasi.
export default function TemplateRedaksi({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="rd-halaman">{children}</div>
      <Kabar />
    </>
  );
}
