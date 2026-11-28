import { GitCompare, MapPin, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export function Navbar() {
  const { pathname } = useLocation();

  const navItems = [
    { to: '/', label: 'Peta Infrastruktur', icon: MapPin },
    { to: '/compare', label: 'Komparasi Wilayah', icon: GitCompare },
    { to: '/admin', label: 'Panel Admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-[1000] border-b border-[#e2e3ed]/12 bg-[#171721]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ededf3]/20 bg-[#1e1e2a]">
            <div className="h-4 w-4 rounded-full border-2 border-[#5266eb]" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-medium tracking-[0.01em] text-[#ededf3]">
              RuangPantau
            </span>
            <span className="hidden text-[11px] text-[#c3c3cc] sm:block">
              Akuntabilitas Spasial Infrastruktur Publik
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? pathname === '/' || pathname.startsWith('/project/')
                : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex items-center gap-2 rounded-[40px] px-3.5 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-[#5266eb] text-white'
                    : 'text-[#ededf3] hover:bg-[#272735]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
