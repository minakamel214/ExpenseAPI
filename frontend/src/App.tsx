import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Shell } from './components/Shell';
import { useAuth } from './lib/auth';
import { CategoryPage } from './pages/CategoryPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportsPage } from './pages/ReportsPage';

function RestoreRedirect() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const saved = sessionStorage.getItem('mizan:redirect');
    if (saved && location.pathname === '/') {
      sessionStorage.removeItem('mizan:redirect');
      const target = saved.replace(/^\/ExpenseAPI(?=\/|$)/, '') || '/';
      navigate(target, { replace: true });
    }
  }, [location.pathname, navigate]);
  return null;
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return <Shell>{children}</Shell>;
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <RestoreRedirect />
      <Routes>
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="/" element={<RequireAuth><OverviewPage /></RequireAuth>} />
        <Route path="/expenses" element={<RequireAuth><ExpensesPage /></RequireAuth>} />
        <Route path="/categories" element={<RequireAuth><CategoryPage /></RequireAuth>} />
        <Route path="/reports" element={<RequireAuth><ReportsPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
