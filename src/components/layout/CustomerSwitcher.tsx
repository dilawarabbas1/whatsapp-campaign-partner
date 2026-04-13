import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/axios';
import { useAuthStore } from '@/stores/authStore';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { X, Building2 } from 'lucide-react';
import type { Customer } from '@/types';

export function CustomerSwitcher() {
  const navigate = useNavigate();
  const {
    activeCustomerId,
    activeCustomerName,
    switchCustomer,
    exitCustomerContext,
  } = useAuthStore();

  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    api.get('/partner-portal/customers').then(({ data }) => {
      setCustomers(data.customers || []);
    }).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    const customer = customers.find((c) => c._id === id);
    if (customer) {
      switchCustomer(customer._id, customer.name);
    }
  };

  const handleExit = () => {
    exitCustomerContext();
    navigate('/');
  };

  if (activeCustomerId && activeCustomerName) {
    return (
      <div className="flex items-center gap-2">
        <Building2 className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">Viewing as:</span>
        <Badge variant="warning" className="flex items-center gap-1.5 py-1">
          {activeCustomerName}
          <button
            onClick={handleExit}
            className="ml-0.5 rounded-full hover:bg-black/10 p-0.5 transition-colors"
            title="Exit customer view"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Building2 className="h-4 w-4 text-muted-foreground" />
      <Select
        value=""
        onChange={handleChange}
        className="w-48 h-8 text-xs"
      >
        <option value="">Switch to customer...</option>
        {customers.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
