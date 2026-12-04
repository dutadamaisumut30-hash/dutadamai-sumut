import type { MenuItem } from '@/fitur/situs/konten';
import { NavUtama } from './NavUtama';
import './brand-logo.css';
import './nav.css';

export function Header({ menu }: { menu: MenuItem[] }) {
  return <NavUtama menu={menu} />;
}
