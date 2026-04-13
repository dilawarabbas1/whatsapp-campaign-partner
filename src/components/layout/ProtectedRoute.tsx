import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useEffect } from 'react';

export function ProtectedRoute() {
  const { user, token, isLoading, loadUser } = useAuthStore();

  useEffect(() => {
    if (token && !user) {
      loadUser();
    }
  }, [token, user, loadUser]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Only partner roles allowed on partner portal
  if (user.role !== 'partner_admin' && user.role !== 'partner_user') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
