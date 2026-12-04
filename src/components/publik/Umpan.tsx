import { NAMA_UMPAN } from '@/lib/umpan-pola';

// Kolom umpan untuk bot. Tidak terlihat dan tidak bisa difokus oleh pengunjung manusia (termasuk pembaca layar).
export function Umpan() {
  return (
    <div className="umpan" aria-hidden="true">
      <label>
        Situs web (kosongkan)
        <input type="text" name={NAMA_UMPAN} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** Membaca isi kolom umpan di halaman. Kosong untuk manusia. */
export function bacaUmpan(): string {
  if (typeof document === 'undefined') return '';
  return Array.from(document.querySelectorAll<HTMLInputElement>(`input[name="${NAMA_UMPAN}"]`))
    .map((i) => i.value)
    .join('')
    .slice(0, 200);
}
