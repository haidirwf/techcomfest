import { ArrowRight, GitCompare, Home, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { formatRupiah } from '../lib/anomaly';
import { StatusBadge } from './StatusBadge';

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent('ruangpantau:open-palette'));
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { projects, regions } = useData();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('ruangpantau:open-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('ruangpantau:open-palette', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const routes = useMemo(
    () => [
      { label: 'Beranda', path: '/', icon: Home },
      { label: 'Peta Infrastruktur GIS', path: '/peta', icon: MapPin },
      { label: 'Komparasi Wilayah', path: '/compare', icon: GitCompare },
      { label: 'Panel Admin', path: '/admin', icon: ShieldCheck },
    ],
    []
  );

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return routes;
    return routes.filter((r) => r.label.toLowerCase().includes(q));
  }, [query, routes]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? projects.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.region_name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.contractor.toLowerCase().includes(q)
        )
      : projects;
    return list.slice(0, 6);
  }, [query, projects]);

  const filteredRegions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return regions.filter((r) => r.name.toLowerCase().includes(q)).slice(0, 4);
  }, [query, regions]);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[1200] flex items-start justify-center p-4 pt-[12vh] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--overlay)' }}
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-modal-in w-full max-w-xl overflow-hidden rounded-[var(--r-lg)] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-pop)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--divider)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-3)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari proyek, ID, kecamatan, atau halaman..."
            className="w-full bg-transparent text-[13.5px] text-[var(--text)] placeholder-[var(--text-4)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup pencarian"
            className="btn btn-ghost btn-xs w-[22px] px-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredRoutes.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Navigasi
              </div>
              {filteredRoutes.map((route) => {
                const Icon = route.icon;
                return (
                  <button
                    key={route.path}
                    type="button"
                    onClick={() => go(route.path)}
                    className="flex w-full items-center justify-between rounded-[var(--r-sm)] px-2.5 py-2 text-left text-[13px] text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-[var(--text-3)]" />
                      <span>{route.label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-4)]" />
                  </button>
                );
              })}
            </div>
          )}

          {filteredRegions.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Bandingkan Kecamatan
              </div>
              {filteredRegions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => go(`/compare?a=${reg.id}`)}
                  className="flex w-full items-center justify-between rounded-[var(--r-sm)] px-2.5 py-2 text-left text-[13px] text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                >
                  <span className="flex items-center gap-2.5">
                    <GitCompare className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Komparasi Kec. {reg.name}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--text-4)]" />
                </button>
              ))}
            </div>
          )}

          {filteredProjects.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
                Proyek Infrastruktur
              </div>
              {filteredProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => go(`/project/${p.id}`)}
                  className="flex w-full items-center justify-between gap-3 rounded-[var(--r-sm)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-2)]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-[var(--text)]">
                      {p.title}
                    </div>
                    <div className="font-mono-data text-[11.5px] text-[var(--text-3)]">
                      {p.id} • Kec. {p.region_name} • {formatRupiah(p.budget_rp, true)}
                    </div>
                  </div>
                  <StatusBadge status={p.computed_status} />
                </button>
              ))}
            </div>
          )}

          {filteredRoutes.length === 0 &&
            filteredRegions.length === 0 &&
            filteredProjects.length === 0 && (
              <div className="px-4 py-8 text-center text-[12.5px] text-[var(--text-3)]">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </div>
            )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--divider)] bg-[var(--sunken)] px-4 py-2 text-[11px] text-[var(--text-3)]">
          <span>Tekan Esc untuk menutup</span>
          <span className="font-mono-data">Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
