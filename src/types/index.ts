export type UserRole = 'partner_admin' | 'partner_user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  partnerId: string;
  partnerName: string;
}

export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  subscriptionStatus: string;
  subscribedQuantity: number;
  trialEndsAt: string | null;
  userCount?: number;
  accountCount?: number;
  contactCount?: number;
  campaignCount?: number;
  whatsappAccounts?: any[];
  users?: any[];
  recentCampaigns?: any[];
}

export interface PartnerOverview {
  totalCustomers: number;
  totalUsers: number;
  totalAccounts: number;
  totalContacts: number;
  totalCampaigns: number;
  customerStats: Array<{
    _id: string;
    name: string;
    email: string;
    status: string;
    accountCount: number;
    contactCount: number;
    campaignCount: number;
    activeCampaigns: number;
  }>;
}
