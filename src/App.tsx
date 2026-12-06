import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from '@/components/common/toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { useThemeSync } from '@/hooks/useTheme';
import { seedStarterData } from '@/services/seedService';
import { LandingPage } from '@/pages/LandingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { BuilderPage } from '@/pages/BuilderPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { ImprovePage } from '@/pages/ImprovePage';
import { PlaygroundPage } from '@/pages/PlaygroundPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

export default function App() {
  useThemeSync();

  useEffect(() => {
    seedStarterData();
  }, []);

  return (
    <BrowserRouter>
      <ToastProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/builder" element={<BuilderPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/improve" element={<ImprovePage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
