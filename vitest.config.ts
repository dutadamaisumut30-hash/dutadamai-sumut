import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Tiap suite database memulai PGlite dan menjalankan migrasi. Saat beberapa suite jalan bersamaan, 10 detik bawaan bisa terlewati.
    // Batasi suite paralel: banyak PGlite sekaligus membuat mesin kehabisan waktu (28 suite lebih lambat dari 23).
    maxWorkers: 4,
    minWorkers: 1,
    hookTimeout: 180_000,
    testTimeout: 60_000,
  },
});
