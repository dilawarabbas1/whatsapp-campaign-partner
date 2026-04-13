import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { CustomerSwitcher } from './CustomerSwitcher';
import { useAuthStore } from '@/stores/authStore';
import { LogOut, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AppLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white/80 backdrop-blur-md px-6">
          {/* Left — customer context switcher */}
          <div className="flex items-center gap-3">
            <CustomerSwitcher />
          </div>

          {/* Right — user actions */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700">
              <Shield className="h-3 w-3" />
              Partner
            </div>
            <div className="mx-2 h-6 w-px bg-border" />
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-sm font-bold uppercase">
                {user?.name?.charAt(0) || 'P'}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{user?.partnerName || 'Partner'}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Logout"
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </Button>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
