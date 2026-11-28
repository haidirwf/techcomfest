import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DataProvider } from './context/DataContext';
import { AdminPage } from './pages/AdminPage';
import { ComparePage } from './pages/ComparePage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

export function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#171721] text-[#ededf3]">
          <Navbar />
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/project/:id" element={<ProjectDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
