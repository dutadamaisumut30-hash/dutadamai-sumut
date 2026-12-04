// Bagian jebakan yang murni (tanpa kode server), aman dipakai di komponen browser dan proxy.
export const NAMA_UMPAN = 'situs_web';

const POLA_UMPAN = /^\/(wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|wordpress|phpmyadmin|pma|myadmin|admin\.php|cpanel|webmail|\.env|\.env\.[a-z]+|\.git|\.svn|\.htaccess|\.aws|config\.php|configuration\.php|shell\.php|cmd\.php|c99\.php|r57\.php|upload\.php|server-status|backup|backup\.zip|backup\.sql|db\.sql|dump\.sql|database\.sql|vendor\/phpunit|cgi-bin|boaform|actuator|console|solr|telescope)(\/|$)/i;

export function alamatUmpan(path: string): boolean {
  return POLA_UMPAN.test(path);
}

// Alamat yang sering diketik manusia (bukan bot). Diarahkan ke halaman masuk tim, tanpa ditandai penyusup.
export function alamatMasukManusia(path: string): boolean {
  return /^\/(admin|administrator|login|signin|dashboard)\/?$/i.test(path);
}
