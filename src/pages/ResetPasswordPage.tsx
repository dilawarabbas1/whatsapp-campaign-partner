import { useState, type FormEvent } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Lock, CheckCircle, AlertTriangle, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-6">
        <div className="max-w-md text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Invalid Reset Link</h1>
          <p className="text-muted-foreground mb-6">
            This password reset link is invalid or missing. Please request a new one.
          </p>
          <Link to="/forgot-password">
            <Button variant="brand">Request New Link</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 auth-gradient relative overflow-hidden items-center justify-center">
        <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-white/5 animate-float" />
        <div className="absolute bottom-32 right-16 h-48 w-48 rounded-full bg-white/5 animate-float" style={{ animationDelay: '3s' }} />
        <div className="relative z-10 max-w-md text-center px-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm mb-6">
            <Shield className="h-8 w-8 text-brand-300" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Set Admin Password</h2>
          <p className="text-slate-300 text-lg leading-relaxed">
            Choose a strong, unique password to secure your admin account.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-brand-700">Msgify Admin</span>
          </div>

          {done ? (
            <div className="text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-brand-600" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">Password reset!</h1>
              <p className="text-muted-foreground mb-6">
                Your password has been updated successfully. Redirecting you to login…
              </p>
              <Link to="/login">
                <Button variant="brand" className="w-full h-11">Go to Login</Button>
              </Link>
            </div>
          ) : (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-foreground">Set new password</h1>
                <p className="text-muted-foreground mt-1">Enter and confirm your new password below</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground">New password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="pl-10"
                      required
                      minLength={8}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block text-foreground">Confirm new password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Repeat your new password"
                      className="pl-10"
                      required
                    />
                  </div>
                  {confirm && password !== confirm && (
                    <p className="text-xs text-destructive mt-1.5">Passwords do not match</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full h-11"
                  variant="brand"
                  disabled={loading || !password || !confirm}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Resetting password…
                    </span>
                  ) : (
                    'Reset Password'
                  )}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
