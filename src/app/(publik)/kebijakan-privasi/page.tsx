import { muatKontenSitus } from '@/fitur/situs/publik';

export const metadata = { title: 'Kebijakan privasi' };

export default async function HalamanPrivasi() {
  const { kebijakan_privasi: h } = await muatKontenSitus();
  return (
    <section className="narrow">
      <h1>{h.judul}</h1>
      {h.peringatan && <div className="warn">{h.peringatan}</div>}
      {h.paragraf.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </section>
  );
}
