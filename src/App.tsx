import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { ToastProvider } from './components/Toast';
import AppShell from './components/AppShell';
import { Spinner } from './components/ui';
import LoginPage from './pages/LoginPage';
import ClosetPage from './pages/ClosetPage';

// صفحات ثانویه lazy بارگذاری می‌شن تا اولین بار (کمد) سریع باز بشه
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const ItemDetailPage = lazy(() => import('./pages/ItemDetailPage'));
const ImportPage = lazy(() => import('./pages/ImportPage'));
const OutfitsPage = lazy(() => import('./pages/OutfitsPage'));
const OutfitBuilderPage = lazy(() => import('./pages/OutfitBuilderPage'));
const OutfitDetailPage = lazy(() => import('./pages/OutfitDetailPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  // کاربر تازه‌ثبت‌نام‌شده هنوز اسم ندارد
  if (!user?.name && location.pathname !== '/welcome') return <Navigate to="/welcome" replace />;
  return <>{children}</>;
}

const Fallback = <div className="flex min-h-dvh items-center justify-center"><Spinner className="h-8 w-8" /></div>;

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={Fallback}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/welcome" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
                <Route element={<RequireAuth><AppShell /></RequireAuth>}>
                  <Route index element={<Navigate to="/closet" replace />} />
                  <Route path="/closet" element={<ClosetPage />} />
                  <Route path="/closet/import" element={<ImportPage />} />
                  <Route path="/closet/:id" element={<ItemDetailPage />} />
                  <Route path="/outfits" element={<OutfitsPage />} />
                  <Route path="/outfits/new" element={<OutfitBuilderPage />} />
                  <Route path="/outfits/:id" element={<OutfitDetailPage />} />
                  <Route path="/outfits/:id/edit" element={<OutfitBuilderPage />} />
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/stats" element={<StatsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
                <Route path="*" element={<Navigate to="/closet" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
