'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Building2, Clock, Gauge, Home, Images, LayoutGrid, ListChecks, LogOut, Menu, ShieldCheck, Tags, X } from 'lucide-react';
import { logout } from '@/app/login/actions';

const NAV = [
  { href: '/', label: 'Přehled', icon: Gauge },
  { href: '/sluzby', label: 'Služby a ceník', icon: ListChecks },
  { href: '/kategorie', label: 'Kategorie', icon: Tags },
  { href: '/galerie', label: 'Galerie', icon: Images },
  { href: '/uvod', label: 'Úvodní stránka', icon: Home },
  { href: '/firma', label: 'Firma a kontakty', icon: Building2 },
  { href: '/oteviraci-doba', label: 'Otevírací doba', icon: Clock },
  { href: '/cisla', label: 'Čísla', icon: LayoutGrid },
  { href: '/jistoty', label: 'Tři jistoty', icon: ShieldCheck },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <button
        type="button"
        className="icon-btn fixed top-2.5 left-3 z-40 h-10 w-10 md:hidden"
        aria-label={open ? 'Zavřít menu' : 'Otevřít menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && <div className="fixed inset-0 z-30 bg-navy/40 md:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 shrink-0 flex-col bg-navy text-cream transition-transform md:sticky md:top-0 md:h-dvh md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="border-b border-white/10 px-5 py-5 pl-16 md:pl-5">
          <div className="font-serif text-lg font-bold">It&apos;s Time</div>
          <div className="text-sm text-gold-light">Správa webu</div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? 'page' : undefined}
              className={`mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 font-semibold no-underline transition-colors ${active(href) ? 'bg-gold-light text-navy' : 'text-cream hover:bg-white/10'}`}
            >
              <Icon size={18} aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="border-t border-white/10 p-3">
          <button className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 font-semibold text-cream hover:bg-white/10">
            <LogOut size={18} aria-hidden /> Odhlásit se
          </button>
        </form>
      </aside>
    </>
  );
}
