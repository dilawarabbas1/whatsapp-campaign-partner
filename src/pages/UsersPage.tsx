import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader2, Trash2, UserPlus, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

interface UserItem {
  _id: string;
  email: string;
  name: string;
  role: 'partner_admin' | 'partner_user';
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = useAuthStore((s) => s.user);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', email: '', password: '', role: 'partner_user' });
  const [creating, setCreating] = useState(false);

  // Delete dialog
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; user: UserItem | null }>({
    open: false,
    user: null,
  });

  // Reset password dialog
  const [resetModal, setResetModal] = useState<{ open: boolean; user: UserItem | null }>({
    open: false,
    user: null,
  });
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const { data } = await api.get('/partner-portal/users');
      setUsers(data.users || []);
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error('Partner admin access required');
      } else {
        toast.error('Failed to load users');
      }
    } finally {
      setLoading(false);
    }
  }

  function getRoleLabel(role: string): string {
    switch (role) {
      case 'partner_admin': return 'Partner Admin';
      case 'partner_user': return 'Partner User';
      default: return role;
    }
  }

  function getRoleBadgeVariant(role: string) {
    switch (role) {
      case 'partner_admin': return 'warning' as const;
      case 'partner_user': return 'secondary' as const;
      default: return 'outline' as const;
    }
  }

  async function handleCreate() {
    if (!createForm.name.trim()) { toast.error('Name is required'); return; }
    if (!createForm.email.trim()) { toast.error('Email is required'); return; }
    if (!createForm.password || createForm.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }

    setCreating(true);
    try {
      await api.post('/partner-portal/users', createForm);
      toast.success('User created');
      setCreateForm({ name: '', email: '', password: '', role: 'partner_user' });
      setCreateOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete() {
    if (!deleteConfirm.user) return;
    try {
      await api.delete(`/partner-portal/users/${deleteConfirm.user._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteConfirm.user!._id));
      toast.success('User deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete user');
    } finally {
      setDeleteConfirm({ open: false, user: null });
    }
  }

  async function handleResetPassword() {
    if (!resetModal.user || !newPassword) return;
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setResetLoading(true);
    try {
      await api.put(`/partner-portal/users/${resetModal.user._id}/reset-password`, { password: newPassword });
      toast.success(`Password reset for ${resetModal.user.name}`);
      setResetModal({ open: false, user: null });
      setNewPassword('');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setResetLoading(false);
    }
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Partner Users</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage partner team members</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{users.length} {users.length === 1 ? 'user' : 'users'}</Badge>
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Role</th>
                <th className="px-4 py-3 text-left font-medium">Created At</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isCurrentUser = user._id === currentUser?.id;
                return (
                  <tr key={user._id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{user.name}</span>
                        {isCurrentUser && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {!isCurrentUser && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setResetModal({ open: true, user });
                              setNewPassword('');
                            }}
                            title="Reset password"
                          >
                            <KeyRound className="h-4 w-4 text-blue-500" />
                          </Button>
                        )}
                        {!isCurrentUser && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteConfirm({ open: true, user })}
                            title="Delete user"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    No partner users yet. Add your first team member to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)}>
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
        </DialogHeader>
        <DialogContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Name</label>
            <Input
              value={createForm.name}
              onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <Input
              type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="user@company.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Password</label>
            <Input
              type="password"
              value={createForm.password}
              onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Min 8 characters"
              minLength={8}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Role</label>
            <Select
              value={createForm.role}
              onChange={(e) => setCreateForm((f) => ({ ...f, role: e.target.value }))}
            >
              <option value="partner_admin">Partner Admin</option>
              <option value="partner_user">Partner User</option>
            </Select>
          </div>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={creating}>
            {creating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : 'Add User'}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, user: null })}
      >
        <DialogHeader>
          <DialogTitle>Delete User</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <strong>{deleteConfirm.user?.name}</strong> ({deleteConfirm.user?.email})?
            This action cannot be undone.
          </p>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteConfirm({ open: false, user: null })}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete User
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Reset password dialog */}
      <Dialog
        open={resetModal.open}
        onClose={() => { setResetModal({ open: false, user: null }); setNewPassword(''); }}
      >
        <DialogHeader>
          <DialogTitle>Reset Password</DialogTitle>
        </DialogHeader>
        <DialogContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Set a new password for <strong>{resetModal.user?.name}</strong> ({resetModal.user?.email})
          </p>
          <div>
            <label className="text-sm font-medium mb-1.5 block">New Password</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
              minLength={8}
            />
          </div>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setResetModal({ open: false, user: null }); setNewPassword(''); }}>
            Cancel
          </Button>
          <Button onClick={handleResetPassword} disabled={resetLoading || newPassword.length < 8}>
            {resetLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Resetting...</> : 'Reset Password'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
