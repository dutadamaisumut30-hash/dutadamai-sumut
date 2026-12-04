import { afterEach, describe, expect, it, vi } from 'vitest';
import { asalTepercaya } from '@/lib/auth/konfigurasi';

describe('asal login yang dipercaya', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('mode uji tim: alamat tunnel, localhost, dan IP lokal diizinkan', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_MODE_UJI', '1');
    vi.stubEnv('BETTER_AUTH_TRUSTED_ORIGINS', 'https://contoh.trycloudflare.com');
    vi.stubEnv('ALLOWED_DEV_ORIGINS', '192.168.56.1');
    const a = asalTepercaya();
    expect(a).toContain('https://contoh.trycloudflare.com');
    expect(a).toContain('http://localhost:3000');
    expect(a).toContain('http://192.168.56.1:3000');
  });

  it('produksi asli: hanya alamat dari env, localhost tidak ikut', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_MODE_UJI', '');
    vi.stubEnv('BETTER_AUTH_TRUSTED_ORIGINS', 'https://dutadamaisumut.id');
    expect(asalTepercaya()).toEqual(['https://dutadamaisumut.id']);
  });
});
