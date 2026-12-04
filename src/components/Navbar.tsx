import { GitCompare, Home, MapPin, Moon, Palette, Search, ShieldCheck, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme, type AccentVariant } from '../context/ThemeContext';
import { openCommandPalette } from './CommandPalette';

const ACCENT_OPTIONS: { id: AccentVariant; label: string; color: string }[] = [
  { id: 'default', label: 'Indigo', color: '#4b5bd6' },
  { id: 'blue', label: 'Blue', color: '#2f6cd4' },
  { id: 'violet', label: 'Violet', color: '#7348cc' },
  { id: 'teal', label: 'Teal', color: '#1a7f7a' },
  { id: 'rose', label: 'Rose', color: '#b93d68' },
  { id: 'graphite', label: 'Graphite', color: '#34332f' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const { theme, accent, toggleTheme, setAccent } = useTheme();
  const [accentMenuOpen, setAccentMenuOpen] = useState(false);
  const accentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (accentRef.current && !accentRef.current.contains(e.target as Node)) {
        setAccentMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const navItems = [
    { to: '/', label: 'Beranda', icon: Home },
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

              <button
                type="button"
                onClick={openCommandPalette}
                aria-label="Pencarian cepat (Ctrl+K)"
                title="Pencarian Cepat (Ctrl+K)"
                className="btn btn-secondary btn-sm hidden gap-2 sm:inline-flex"
              >
                <Search className="h-3 w-3 text-[var(--text-3)]" />
                <span className="text-[var(--text-2)]">Cari</span>
                <kbd className="font-mono-data rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--sunken)] px-1 text-[10px] text-[var(--text-3)]">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={openCommandPalette}
                aria-label="Pencarian cepat"
                className="btn btn-ghost btn-sm w-[28px] px-0 sm:hidden"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <div className="relative" ref={accentRef}>
            <button
              type="button"
              onClick={() => setAccentMenuOpen((o) => !o)}
              aria-label="Pilih warna aksen"
              title="Warna Aksen"
              className="btn btn-ghost btn-sm w-[28px] px-0"
            >
              <Palette className="h-3.5 w-3.5" />
            </button>

            {accentMenuOpen && (
              <div className="animate-modal-in absolute right-0 top-9 z-[1100] w-40 rounded-[var(--r)] border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-pop)]">
                <div className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                  Aksen Warna
                </div>
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAccent(opt.id);
                      setAccentMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[var(--r-sm)] px-2 py-1.5 text-[12px] transition-colors ${
                      accent === opt.id
                        ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                        : 'text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-[var(--r-full)] border border-black/10"
                      style={{ backgroundColor: opt.color }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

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
