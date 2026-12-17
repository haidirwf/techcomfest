import { GitCompare, MapPin, Menu, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export function Navbar() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = [
    { to: '/peta', label: 'Peta Infrastruktur', icon: MapPin },
    { to: '/compare', label: 'Komparasi Wilayah', icon: GitCompare },
    { to: '/admin', label: 'Panel Admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-[1000] border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-[var(--r-sm)] border border-[var(--border-strong)] bg-[var(--surface-2)]">
            <div className="h-3 w-3 rounded-[var(--r-full)] border-2 border-[var(--accent)]" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--text)]">
              RuangPantau
            </span>
            <span className="hidden text-[11.5px] text-[var(--text-3)] lg:inline">
              Akuntabilitas Spasial Infrastruktur Publik
            </span>
          </div>
        </Link>

        {!isLanding && (
          <>
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active =
                  item.to === '/'
                    ? pathname === '/'
                    : item.to === '/peta'
                      ? pathname === '/peta' || pathname.startsWith('/project/')
                      : pathname.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex h-[30px] items-center gap-1.5 rounded-[var(--r-sm)] px-2.5 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--r-sm)] text-[var(--text-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </>
        )}
      </div>

      {!isLanding && (
        <nav
          aria-hidden={!mobileOpen}
          className={`absolute left-0 right-0 top-full border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-2.5 shadow-[var(--shadow-pop)] backdrop-blur-md transition-all duration-150 ease-out md:hidden ${
            mobileOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-1.5 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : item.to === '/peta'
                    ? pathname === '/peta' || pathname.startsWith('/project/')
                    : pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-9 items-center gap-2.5 rounded-[var(--r-sm)] px-3 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
