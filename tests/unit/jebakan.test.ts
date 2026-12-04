import { describe, expect, it } from 'vitest';
import { alamatMasukManusia } from '@/lib/umpan-pola';
import { alamatUmpan, harusDibuang, penyusup, tandaiPenyusup, umpanTerisi } from '@/lib/jebakan';

describe('jebakan bot', () => {
  it('mengenali alamat umpan tanpa mengganggu halaman asli', () => {
    for (const p of ['/wp-admin', '/wp-login.php', '/.env', '/.env.local', '/.git/config', '/phpmyadmin/index.php', '/backup.sql']) {
      expect(alamatUmpan(p)).toBe(true);
    }
    for (const p of ['/', '/redaksi/admin', '/masuk', '/berita/admin-baru', '/karya', '/kirim-karya', '/administrasi-sekolah', '/admin', '/login']) {
      expect(alamatUmpan(p)).toBe(false);
    }
  });

  it('alamat yang sering diketik manusia diarahkan ke halaman masuk', () => {
    expect(alamatMasukManusia('/admin')).toBe(true);
    expect(alamatMasukManusia('/login/')).toBe(true);
    expect(alamatMasukManusia('/redaksi/admin')).toBe(false);
  });

  it('kolom umpan yang terisi membuat kiriman dibuang dan IP ditandai', () => {
    expect(umpanTerisi({ situs: '' })).toBe(false);
    expect(umpanTerisi({ situs: 'http://spam' })).toBe(true);
    expect(harusDibuang('10.0.0.9', { situs: 'spam' })).toBe(true);
    expect(harusDibuang('10.0.0.9', { situs: '' })).toBe(true); // masih ditandai
    expect(harusDibuang('10.0.0.10', { situs: '' })).toBe(false);
  });

  it('tanda penyusup kedaluwarsa setelah 30 menit dan IP tak dikenal tidak pernah ditandai', () => {
    const t = Date.now();
    tandaiPenyusup('10.0.0.11', t);
    expect(penyusup('10.0.0.11', t + 29 * 60_000)).toBe(true);
    expect(penyusup('10.0.0.11', t + 31 * 60_000)).toBe(false);
    tandaiPenyusup('tidak-diketahui', t);
    expect(penyusup('tidak-diketahui', t)).toBe(false);
  });
});
