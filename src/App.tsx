import { useEffect, useState } from 'react';
import { PublicDashboard } from '@/pages/PublicDashboard';
import { LoginPage } from '@/pages/LoginPage';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { useAuth } from '@/hooks/useAuth';

type Route = 'public' | 'login' | 'admin';

function getRouteFromHash(): Route {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash === '/login') return 'login';
  if (hash.startsWith('/admin')) return 'admin';
  return 'public';
}

export default function App() {
  const [route, setRoute] = useState<Route>(getRouteFromHash());
  const { user, loading } = useAuth();

  useEffect(() => {
    const onHashChange = () => setRoute(getRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Redirect to login if not authenticated and trying to access admin
  useEffect(() => {
    if (!loading && route === 'admin' && !user) {
      window.location.hash = '/login';
      setRoute('login');
    }
  }, [route, user, loading]);

  // Redirect to admin if already authenticated and on login page
  useEffect(() => {
    if (!loading && route === 'login' && user) {
      window.location.hash = '/admin';
      setRoute('admin');
    }
  }, [route, user, loading]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
          <p className="mt-3 text-sm text-slate-500">Memuat...</p>
        </div>
      </div>
    );
  }

  if (route === 'login') return <LoginPage />;
  if (route === 'admin') return user ? <AdminDashboard /> : <LoginPage />;
  return <PublicDashboard />;
}
