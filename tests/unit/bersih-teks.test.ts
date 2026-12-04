import { describe, expect, it } from 'vitest';
import { buangTag } from '@/lib/bersih-teks';
import { skemaKomentar } from '@/fitur/komentar/layanan';

describe('buang tag HTML dari kiriman', () => {
  it('membuang tag dan isi skrip, tapi tanda < biasa tetap', () => {
    expect(buangTag('Pasar Pagi <b>Medan</b>')).toBe('Pasar Pagi Medan');
    expect(buangTag('Halo <script>alert(1)</script>dunia')).toBe('Halo dunia');
    expect(buangTag('<img src=x onerror=alert(1)>Foto')).toBe('Foto');
    expect(buangTag('Nilai 3 < 5 dan 7 > 2')).toBe('Nilai 3 < 5 dan 7 > 2');
  });

  it('dipakai di skema komentar', () => {
    const h = skemaKomentar.safeParse({ nama: 'Budi <i>keren</i>', isi: 'Bagus <svg onload=x></svg> sekali' });
    expect(h.success && h.data).toEqual({ nama: 'Budi keren', isi: 'Bagus sekali' });
  });
});
