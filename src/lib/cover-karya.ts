/** Pilih salah satu dari 6 warna cover secara tetap berdasarkan id, supaya karya yang sama selalu berwarna sama. */
export function kelasCover(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return `kover-${h % 6}`;
}
