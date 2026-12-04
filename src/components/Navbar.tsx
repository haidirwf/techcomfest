import { GitCompare, Home, MapPin, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export function Navbar() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const isFullWidth = pathname === '/peta';
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/peta', label: 'Peta Infrastruktur', icon: MapPin },
    { to: '/compare', label: 'Komparasi Wilayah', icon: GitCompare },
    { to: '/admin', label: 'Panel Admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-[1000] border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div
        className={`flex h-12 items-center justify-between px-4 sm:px-6 ${
          isFullWidth ? 'w-full' : 'mx-auto max-w-[1440px]'
        }`}
      >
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

        <div className="flex items-center gap-1.5">
          {!isLanding && (
            <>
              <nav className="flex items-center gap-1">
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
                      <span className="hidden md:inline">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mx-1 h-4 w-px bg-[var(--border)]" />
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
            className="btn btn-ghost btn-sm w-[28px] px-0"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
