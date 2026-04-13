import { useEffect, useState } from 'react';
import { Building2, Users, Smartphone, Megaphone, ArrowUpRight } from 'lucide-react';
import api from '@/lib/axios';
import toast from 'react-hot-toast';
import type { PartnerOverview } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/authStore';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: typeof Building2;
  color: string;
  bgColor: string;
}

function StatCard({ label, value, icon: Icon, color, bgColor }: StatCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bgColor}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-bold tabular-nums mt-0.5">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<PartnerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const switchCustomer = useAuthStore((s) => s.switchCustomer);

  useEffect(() => {
    api.get('/partner-portal/overview')
      .then(({ data }) => setOverview(data))
      .catch(() => toast.error('Failed to load partner overview'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />
          <p>Loading partner overview...</p>
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Failed to load partner overview.</p>
      </div>
    );
  }

  const customerStats = overview.customerStats ?? [];

  const summaryCards = [
    { label: 'Total Customers', value: overview.totalCustomers ?? 0, icon: Building2, color: 'text-teal-600', bgColor: 'bg-teal-50' },
    { label: 'Total Users', value: overview.totalUsers ?? 0, icon: Users, color: 'text-violet-600', bgColor: 'bg-violet-50' },
    { label: 'WhatsApp Numbers', value: overview.totalAccounts ?? 0, icon: Smartphone, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    { label: 'Total Contacts', value: overview.totalContacts ?? 0, icon: Users, color: 'text-sky-600', bgColor: 'bg-sky-50' },
    { label: 'Total Campaigns', value: overview.totalCampaigns ?? 0, icon: Megaphone, color: 'text-amber-600', bgColor: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Partner Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your customers and platform metrics</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Customer Breakdown</h2>
          <Badge variant="secondary" className="font-normal">{customerStats.length} customers</Badge>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Customer</th>
                    <th className="px-5 py-3.5 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-5 py-3.5 text-center font-medium text-muted-foreground">Numbers</th>
                    <th className="px-5 py-3.5 text-center font-medium text-muted-foreground">Contacts</th>
                    <th className="px-5 py-3.5 text-center font-medium text-muted-foreground">Campaigns</th>
                    <th className="px-5 py-3.5 text-center font-medium text-muted-foreground">Active</th>
                    <th className="px-5 py-3.5 text-right font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customerStats.map((c) => (
                    <tr key={c._id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 font-bold text-sm uppercase">
                            {c.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="font-medium">{c.name}</p>
                            <p className="text-xs text-muted-foreground">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={c.status === 'active' ? 'success' : 'destructive'}>
                          {c.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-center tabular-nums font-medium">{c.accountCount}</td>
                      <td className="px-5 py-4 text-center tabular-nums font-medium">{(c.contactCount ?? 0).toLocaleString()}</td>
                      <td className="px-5 py-4 text-center tabular-nums font-medium">{c.campaignCount}</td>
                      <td className="px-5 py-4 text-center">
                        {c.activeCampaigns > 0 ? (
                          <Badge variant="success">{c.activeCampaigns}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => switchCustomer(c._id, c.name)}
                          className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-semibold transition-colors"
                        >
                          Switch To
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {customerStats.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                        No customers yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
