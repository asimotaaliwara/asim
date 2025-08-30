

import React, { useState, useMemo } from 'react';
import type { Customer, Sale, CustomerPayment, Discount } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import CustomerList from './components/CustomerList';
import CustomerDetails from './components/CustomerDetails';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [customers, setCustomers] = useLocalStorage<Customer[]>('customers', []);
  const [sales, setSales] = useLocalStorage<Sale[]>('sales', []);
  const [payments, setPayments] = useLocalStorage<CustomerPayment[]>('payments', []);
  const [discounts, setDiscounts] = useLocalStorage<Discount[]>('discounts', []);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handleAddCustomer = (name: string, contact?: string) => {
    const newCustomer: Customer = { id: `cust_${Date.now()}`, name, contact };
    setCustomers([...customers, newCustomer]);
  };

  const handleAddSale = (customerId: string, quantityInGrams: number, pricePerGramInUSD: number) => {
    if (!customerId) return;
    const totalAmountInUSD = quantityInGrams * pricePerGramInUSD;
    const totalAmountInAZN = totalAmountInUSD * 1.7; // Conversion rate

    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      customerId,
      quantityInGrams,
      pricePerGramInUSD,
      totalAmountInUSD,
      totalAmount: totalAmountInAZN,
      date: new Date().toISOString(),
    };
    setSales([...sales, newSale]);
  };
  
  const handleAddPayment = (customerId: string, amount: number) => {
    if (!customerId || isNaN(amount) || amount <= 0) return;
    const newPayment: CustomerPayment = {
        id: `pay_${Date.now()}`,
        customerId,
        amount,
        date: new Date().toISOString(),
    };
    setPayments([...payments, newPayment]);
  };

  const handleAddDiscount = (customerId: string, amount: number, reason?: string) => {
    if (!customerId || isNaN(amount) || amount <= 0) return;
    const newDiscount: Discount = {
      id: `disc_${Date.now()}`,
      customerId,
      amount,
      reason,
      date: new Date().toISOString(),
    };
    setDiscounts([...discounts, newDiscount]);
  };

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId),
    [customers, selectedCustomerId]
  );

  const customerDebts = useMemo(() => {
    const debts: { [key: string]: number } = {};
    customers.forEach(customer => {
        const totalSales = sales
            .filter(s => s.customerId === customer.id)
            .reduce((sum, sale) => sum + sale.totalAmount, 0);
        const totalPaid = payments
            .filter(p => p.customerId === customer.id)
            .reduce((sum, payment) => sum + payment.amount, 0);
        const totalDiscounts = discounts
            .filter(d => d.customerId === customer.id)
            .reduce((sum, discount) => sum + discount.amount, 0);
        debts[customer.id] = totalSales - totalPaid - totalDiscounts;
    });
    return debts;
  }, [customers, sales, payments, discounts]);

  const totalAllDebts = useMemo(() => {
    return Object.values(customerDebts).reduce((sum: number, debt: number) => {
        if (debt > 0) {
            return sum + debt;
        }
        return sum;
    }, 0);
  }, [customerDebts]);

  const totalMonthlyWeight = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    return sales
      .filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate.getFullYear() === year && saleDate.getMonth() === month;
      })
      .reduce((sum, sale) => sum + sale.quantityInGrams, 0);
  }, [sales, currentMonth]);

  const monthlyTransactions = useMemo(() => {
    if (!selectedCustomerId) return { sales: [], payments: [], discounts: [] };
    
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const filterByMonth = (item: { date: string }) => {
      const itemDate = new Date(item.date);
      return itemDate.getFullYear() === year && itemDate.getMonth() === month;
    };

    const customerSales = sales
      .filter(s => s.customerId === selectedCustomerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const customerPayments = payments
      .filter(p => p.customerId === selectedCustomerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const customerDiscounts = discounts
      .filter(d => d.customerId === selectedCustomerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      sales: customerSales.filter(filterByMonth),
      payments: customerPayments.filter(filterByMonth),
      discounts: customerDiscounts.filter(filterByMonth),
    };
  }, [sales, payments, discounts, selectedCustomerId, currentMonth]);

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200">
      <header className="bg-white dark:bg-slate-800 shadow-md p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LogoIcon className="h-8 w-8 text-indigo-500" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Müştəri İdarəetmə Paneli</h1>
        </div>
      </header>
      
      <main className="flex flex-col md:flex-row h-[calc(100vh-68px)]">
        <div className="w-full md:w-1/3 lg:w-1/4 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-y-auto">
          <CustomerList
            customers={customers}
            onAddCustomer={handleAddCustomer}
            selectedCustomerId={selectedCustomerId}
            onSelectCustomer={setSelectedCustomerId}
            customerDebts={customerDebts}
            totalAllDebts={totalAllDebts}
            totalMonthlyWeight={totalMonthlyWeight}
            currentMonth={currentMonth}
          />
        </div>
        
        <div className="w-full md:w-2/3 lg:w-3/4 overflow-y-auto p-4 sm:p-6 md:p-8">
          <CustomerDetails
            key={selectedCustomerId || 'no-customer-selected'}
            customer={selectedCustomer}
            sales={monthlyTransactions.sales}
            payments={monthlyTransactions.payments}
            discounts={monthlyTransactions.discounts}
            customerDebt={selectedCustomerId ? customerDebts[selectedCustomerId] : 0}
            onAddSale={handleAddSale}
            onAddPayment={handleAddPayment}
            onAddDiscount={handleAddDiscount}
            currentMonth={currentMonth}
            onSetCurrentMonth={setCurrentMonth}
          />
        </div>
      </main>
    </div>
  );
};

export default App;