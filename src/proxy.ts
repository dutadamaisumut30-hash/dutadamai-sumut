import { NextResponse, type NextRequest } from 'next/server';
import { alamatMasukManusia, alamatUmpan } from '@/lib/umpan-pola';

// Alamat umpan (wp-admin, .env, phpmyadmin, dst.) dialihkan diam-diam ke halaman jebakan.
// Alamat lain lewat seperti biasa.
export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (alamatMasukManusia(path)) return NextResponse.redirect(new URL('/masuk', req.url));
  if (!alamatUmpan(path)) return NextResponse.next();
  const tujuan = req.nextUrl.clone();
  tujuan.pathname = '/api/jebakan';
  tujuan.search = `?j=${encodeURIComponent(path.slice(0, 120))}`;
  return NextResponse.rewrite(tujuan);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logo/|api/).*)'],
};
