import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { CommandPalette } from './components/CommandPalette';
import { Navbar } from './components/Navbar';
import { DataProvider } from './context/DataContext';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function PageFallback() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 text-[13.5px] text-[var(--text-3)] sm:px-6">
      Memuat halaman...
    </div>
  );
}

function NotFoundPage() {
  return (
    <main className="animate-fade-in-up mx-auto flex max-w-[640px] flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="card w-full p-8">
        <span className="font-mono-data rounded-[var(--r-xs)] border border-[var(--border)] bg-[var(--sunken)] px-2.5 py-0.5 text-[11.5px] text-[var(--text-3)]">
          404
        </span>
        <h1 className="mt-3 text-[22px] font-semibold tracking-[-0.02em] text-[var(--text)]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-[13.5px] text-[var(--text-2)]">
          Tautan yang Anda buka tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link to="/" className="btn btn-secondary btn-md">
            Beranda
          </Link>
          <Link to="/peta" className="btn btn-primary btn-md">
            Buka Peta Infrastruktur
          </Link>
        </div>
      </div>
    </main>
  );
}

export function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
          <Navbar />
          <CommandPalette />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/peta" element={<DashboardPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/project/:id" element={<ProjectDetailPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
