import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#050816]">
        <div className="lab-card flex items-center gap-3 rounded-xl px-5 py-3.5 text-sm text-[#64748B] dark:text-slate-300">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#2563EB] dark:border-slate-700 dark:border-t-cyan-400"
            aria-hidden="true"
          />
          Verifying admin session…
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
