import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/lib/axios';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ArrowLeft, ArrowUpRight, Smartphone, Users, Megaphone, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Customer } from '@/types';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: typeof Building2;
  color: string;
  bgColor: string;
}

function StatCard({ label, value, icon: Icon, color, bgColor }: StatCardProps) {
  return (
    <Card>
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

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const switchCustomer = useAuthStore((s) => s.switchCustomer);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/partner-portal/customers/${id}`)
      .then(({ data }) => setCustomer(data.customer || data))
      .catch(() => toast.error('Failed to load customer details'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Customer not found.</p>
      </div>
    );
  }

  const whatsappAccounts = customer.whatsappAccounts || [];
  const recentCampaigns = customer.recentCampaigns || [];
  const teamMembers = customer.users || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/customers')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{customer.name}</h1>
              <Badge variant={customer.status === 'active' ? 'success' : 'destructive'}>
                {customer.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{customer.email} {customer.phone ? `| ${customer.phone}` : ''}</p>
          </div>
        </div>
        <Button onClick={() => { switchCustomer(customer._id, customer.name); navigate('/'); }}>
          Switch To Customer
          <ArrowUpRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="WhatsApp Accounts" value={customer.accountCount ?? whatsappAccounts.length} icon={Smartphone} color="text-emerald-600" bgColor="bg-emerald-50" />
        <StatCard label="Contacts" value={customer.contactCount ?? 0} icon={Users} color="text-sky-600" bgColor="bg-sky-50" />
        <StatCard label="Campaigns" value={customer.campaignCount ?? 0} icon={Megaphone} color="text-amber-600" bgColor="bg-amber-50" />
      </div>

      {/* WhatsApp Accounts */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">WhatsApp Accounts</h2>
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Phone</th>
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Name</th>
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-5 py-3 text-center font-medium text-muted-foreground">Health Score</th>
                </tr>
              </thead>
              <tbody>
                {whatsappAccounts.map((acc: any) => (
                  <tr key={acc._id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="px-5 py-3 font-medium">{acc.phone || '--'}</td>
                    <td className="px-5 py-3 text-muted-foreground">{acc.name || '--'}</td>
                    <td className="px-5 py-3">
                      <Badge variant={acc.status === 'connected' ? 'success' : acc.blocked ? 'destructive' : 'secondary'}>
                        {acc.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-center tabular-nums font-medium">
                      {acc.healthScore != null ? `${acc.healthScore}%` : '--'}
                    </td>
                  </tr>
                ))}
                {whatsappAccounts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted-foreground">
                      No WhatsApp accounts connected.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Recent Campaigns */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Recent Campaigns</h2>
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Name</th>
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-5 py-3 text-center font-medium text-muted-foreground">Sent</th>
                  <th className="px-5 py-3 text-center font-medium text-muted-foreground">Delivered</th>
                  <th className="px-5 py-3 text-center font-medium text-muted-foreground">Failed</th>
                </tr>
              </thead>
              <tbody>
                {recentCampaigns.map((campaign: any) => (
                  <tr key={campaign._id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="px-5 py-3 font-medium">{campaign.name}</td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={
                          campaign.status === 'completed' ? 'success' :
                          campaign.status === 'running' ? 'info' :
                          campaign.status === 'failed' ? 'destructive' :
                          'secondary'
                        }
                      >
                        {campaign.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-center tabular-nums">{campaign.sentCount ?? 0}</td>
                    <td className="px-5 py-3 text-center tabular-nums">{campaign.deliveredCount ?? 0}</td>
                    <td className="px-5 py-3 text-center tabular-nums">{campaign.failedCount ?? 0}</td>
                  </tr>
                ))}
                {recentCampaigns.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                      No campaigns yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Team Members */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Team Members</h2>
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Name</th>
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Email</th>
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Role</th>
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((member: any) => (
                  <tr key={member._id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="px-5 py-3 font-medium">{member.name}</td>
                    <td className="px-5 py-3 text-muted-foreground">{member.email}</td>
                    <td className="px-5 py-3">
                      <Badge variant={member.role === 'customer_admin' ? 'warning' : 'secondary'}>
                        {member.role === 'customer_admin' ? 'Admin' : 'Member'}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {teamMembers.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-muted-foreground">
                      No team members.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
