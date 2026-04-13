import { NavLink } from 'react-router-dom';
import { BarChart3, Building2, Users, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

interface NavItem {
  to: string;
  icon: typeof BarChart3;
  label: string;
}

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const isPartnerAdmin = useAuthStore((s) => s.isPartnerAdmin);

  const navItems: NavItem[] = [
    { to: '/', icon: BarChart3, label: 'Dashboard' },
    { to: '/customers', icon: Building2, label: 'Customers' },
    ...(isPartnerAdmin() ? [{ to: '/users', icon: Users, label: 'Users' }] : []),
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar flex flex-col z-40 shadow-xl">
      {/* -- Brand header -- */}
      <div className="p-5 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600/20 backdrop-blur-sm">
            <MessageCircle className="h-5 w-5 text-brand-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Msgify</h1>
            <p className="text-[10px] font-medium text-brand-400/70 uppercase tracking-widest">Partner Portal</p>
          </div>
        </div>
      </div>

      <div className="mx-4 h-px bg-white/10" />

      {/* -- Navigation -- */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto sidebar-scroll">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-brand-600/20 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )
            }
          >
            {({ isActive }: { isActive: boolean }) => (
              <>
                <Icon className={cn('h-[18px] w-[18px] transition-colors', isActive ? 'text-brand-400' : 'group-hover:text-brand-400')} />
                <span>{label}</span>
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* -- Bottom user card -- */}
      {user && (
        <>
          <div className="mx-4 h-px bg-white/10" />
          <div className="p-4">
            <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold uppercase">
                {user.name?.charAt(0) || 'P'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user.partnerName || 'Partner'}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
