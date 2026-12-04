import type { ElementType } from 'react';

// Judul muncul kata demi kata (CSS murni, dirender di server, jadi aman untuk hidrasi).
// Teks asli tetap utuh untuk pembaca layar lewat aria-label.
export function JudulKata({ teks, tag: Tag = 'h1' }: { teks: string; tag?: ElementType }) {
  const kata = teks.split(/\s+/).filter(Boolean);
  return (
    <Tag className="judul-kata" aria-label={teks}>
      {kata.map((k, i) => (
        <span key={i} aria-hidden="true">
          <span className="jk">
            <span className="jk-isi" style={{ ['--i' as string]: i }}>{k}</span>
          </span>
          {i < kata.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}
