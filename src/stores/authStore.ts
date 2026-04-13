import { create } from 'zustand';
import api from '../lib/axios';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  partnerId: string | null;
  partnerName: string | null;
  activeCustomerId: string | null;
  activeCustomerName: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  switchCustomer: (customerId: string, customerName: string) => void;
  exitCustomerContext: () => void;
  isPartnerAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  partnerId: null,
  partnerName: null,
  activeCustomerId: localStorage.getItem('activeCustomerId'),
  activeCustomerName: localStorage.getItem('activeCustomerName'),

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.user.role !== 'partner_admin' && data.user.role !== 'partner_user') {
      throw new Error('Access denied. This portal is for partners only.');
    }
    localStorage.setItem('token', data.token);
    set({
      token: data.token,
      user: data.user,
      isAuthenticated: true,
      partnerId: data.user.partnerId || null,
      partnerName: data.user.partnerName || null,
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('activeCustomerId');
    localStorage.removeItem('activeCustomerName');
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      partnerId: null,
      partnerName: null,
      activeCustomerId: null,
      activeCustomerName: null,
    });
  },

  loadUser: async () => {
    try {
      const currentUser = get().user;
      if (!currentUser) set({ isLoading: true });
      const { data } = await api.get('/auth/me');
      if (data.user.role !== 'partner_admin' && data.user.role !== 'partner_user') {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
        return;
      }
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        partnerId: data.user.partnerId || null,
        partnerName: data.user.partnerName || null,
      });
    } catch {
      localStorage.removeItem('token');
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },

  switchCustomer: (customerId, customerName) => {
    localStorage.setItem('activeCustomerId', customerId);
    localStorage.setItem('activeCustomerName', customerName);
    set({ activeCustomerId: customerId, activeCustomerName: customerName });
  },

  exitCustomerContext: () => {
    localStorage.removeItem('activeCustomerId');
    localStorage.removeItem('activeCustomerName');
    set({ activeCustomerId: null, activeCustomerName: null });
  },

  isPartnerAdmin: () => get().user?.role === 'partner_admin',
}));
