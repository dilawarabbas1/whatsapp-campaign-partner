import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/axios';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader2, Plus, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Customer } from '@/types';

export default function CustomersPage() {
  const navigate = useNavigate();
  const { switchCustomer, isPartnerAdmin } = useAuthStore();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', email: '', phone: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      const { data } = await api.get('/partner-portal/customers');
      setCustomers(data.customers || []);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!createForm.name.trim()) { toast.error('Name is required'); return; }
    if (!createForm.email.trim()) { toast.error('Email is required'); return; }

    setCreating(true);
    try {
      await api.post('/partner-portal/customers', createForm);
      toast.success('Customer created');
      setCreateForm({ name: '', email: '', phone: '' });
      setCreateOpen(false);
      fetchCustomers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create customer');
    } finally {
      setCreating(false);
    }
  }

  function handleSwitchTo(customer: Customer) {
    switchCustomer(customer._id, customer.name);
    navigate('/');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{customers.length} customers</Badge>
          {isPartnerAdmin() && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Customer
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Name</th>
                <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Email</th>
                <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-center font-medium whitespace-nowrap">Accounts</th>
                <th className="px-4 py-3 text-center font-medium whitespace-nowrap">Contacts</th>
                <th className="px-4 py-3 text-center font-medium whitespace-nowrap">Campaigns</th>
                <th className="px-4 py-3 text-right font-medium whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer._id} className="border-b hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">
                    <button
                      className="text-left hover:underline text-primary"
                      onClick={() => navigate(`/customers/${customer._id}`)}
                    >
                      {customer.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{customer.email}</td>
                  <td className="px-4 py-3">
                    <Badge variant={customer.status === 'active' ? 'success' : 'destructive'}>
                      {customer.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-center tabular-nums">{customer.accountCount ?? 0}</td>
                  <td className="px-4 py-3 text-center tabular-nums">{(customer.contactCount ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center tabular-nums">{customer.campaignCount ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSwitchTo(customer)}
                      className="text-xs"
                    >
                      Switch To
                      <ArrowUpRight className="ml-1 h-3 w-3" />
                    </Button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    No customers found. Create your first customer to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create Customer Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)}>
        <DialogHeader>
          <DialogTitle>Create Customer</DialogTitle>
        </DialogHeader>
        <DialogContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Company Name</label>
            <Input
              value={createForm.name}
              onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Company name"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <Input
              type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="contact@company.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Phone</label>
            <Input
              value={createForm.phone}
              onChange={(e) => setCreateForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+1234567890"
            />
          </div>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={creating}>
            {creating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : 'Create Customer'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
