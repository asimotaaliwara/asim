

import React, { useState, useMemo } from 'react';
import type { Customer, Sale, CustomerPayment, Discount } from '../types';
import Modal from './Modal';
import { AddIcon, ReceiptIcon, CashIcon, UserIcon, DiscountIcon, ChevronLeftIcon, ChevronRightIcon, ScaleIcon } from './icons';

interface CustomerDetailsProps {
  customer?: Customer;
  sales: Sale[];
  payments: CustomerPayment[];
  discounts: Discount[];
  customerDebt: number;
  onAddSale: (customerId: string, quantityInGrams: number, pricePerGramInUSD: number) => void;
  onAddPayment: (customerId: string, amount: number) => void;
  onAddDiscount: (customerId: string, amount: number, reason?: string) => void;
  currentMonth: Date;
  onSetCurrentMonth: (date: Date) => void;
}

const formatCurrencyAZN = (amount: number) => {
    return new Intl.NumberFormat('az-AZ', { style: 'currency', currency: 'AZN' }).format(amount);
};

const formatCurrencyUSD = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    let month = date.toLocaleString('az-AZ', { month: 'short' }).replace(/\./g, '');
    month = month.charAt(0).toUpperCase() + month.slice(1);
    const year = date.getFullYear();
    return `${day} ${month}. ${year}`;
};

const SaleRow: React.FC<{ sale: Sale }> = ({ sale }) => {
    return (
        <tr className="border-b border-slate-200 dark:border-slate-700 text-sm">
            <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{formatDate(sale.date)}</td>
            <td className="py-2 px-3 text-slate-800 dark:text-slate-200">{sale.quantityInGrams.toFixed(3)} qr</td>
            <td className="py-2 px-3 text-slate-800 dark:text-slate-200">{formatCurrencyUSD(sale.pricePerGramInUSD)}</td>
            <td className="py-2 px-3 text-slate-800 dark:text-slate-200 font-medium">{formatCurrencyAZN(sale.totalAmount)}</td>
        </tr>
    );
};

const PaymentAndDiscountRow: React.FC<{ item: (CustomerPayment & { type: 'payment' }) | (Discount & { type: 'discount' }) }> = ({ item }) => {
    const isPayment = item.type === 'payment';
    return (
        <tr className="border-b border-slate-200 dark:border-slate-700 text-sm">
            <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{formatDate(item.date)}</td>
            <td className="py-2 px-3">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${isPayment ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300'}`}>
                    {isPayment ? 'Ödəmə' : 'Endirim'}
                </span>
            </td>
            <td className={`py-2 px-3 font-medium ${isPayment ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                {formatCurrencyAZN(item.amount)}
            </td>
            <td className="py-2 px-3 text-slate-500 dark:text-slate-400 text-xs">
                {!isPayment ? item.reason : ''}
            </td>
        </tr>
    );
};

const MonthNavigator: React.FC<{ currentMonth: Date; onSetCurrentMonth: (date: Date) => void; }> = ({ currentMonth, onSetCurrentMonth }) => {
    const changeMonth = (delta: number) => {
        const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1);
        onSetCurrentMonth(newDate);
    };

    return (
        <div className="flex items-center justify-center gap-4 mb-6">
            <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" aria-label="Əvvəlki Ay">
                <ChevronLeftIcon className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-semibold text-center w-48 text-slate-700 dark:text-slate-300">
                {currentMonth.toLocaleString('az-AZ', { month: 'long', year: 'numeric' })}
            </h3>
            <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" aria-label="Növbəti Ay">
                <ChevronRightIcon className="w-6 h-6" />
            </button>
        </div>
    );
};


const CustomerDetails: React.FC<CustomerDetailsProps> = ({ customer, sales, payments, discounts, customerDebt, onAddSale, onAddPayment, onAddDiscount, currentMonth, onSetCurrentMonth }) => {
  const [isSaleModalOpen, setSaleModalOpen] = useState(false);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isDiscountModalOpen, setDiscountModalOpen] = useState(false);
  
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');
  const [discountReason, setDiscountReason] = useState('');

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    const prc = parseFloat(price);
    if (customer && !isNaN(qty) && qty > 0 && !isNaN(prc) && prc > 0) {
      onAddSale(customer.id, qty, prc);
      setQuantity('');
      setPrice('');
      setSaleModalOpen(false);
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount);
    if (customer && !isNaN(amount) && amount > 0) {
        onAddPayment(customer.id, amount);
        setPaymentAmount('');
        setPaymentModalOpen(false);
    }
  };

  const handleDiscountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(discountAmount);
    if (customer && !isNaN(amount) && amount > 0) {
        onAddDiscount(customer.id, amount, discountReason.trim());
        setDiscountAmount('');
        setDiscountReason('');
        setDiscountModalOpen(false);
    }
  };

  const monthlyStats = useMemo(() => {
    const totalGrams = sales.reduce((sum, sale) => sum + sale.quantityInGrams, 0);
    const totalPayments = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    return { totalGrams, totalPayments, totalSalesAmount };
  }, [sales, payments]);

  if (!customer) {
    return (
      <div className="h-full flex flex-col justify-center items-center text-center text-slate-500 dark:text-slate-400">
        <UserIcon className="w-16 h-16 mb-4 text-slate-400 dark:text-slate-500"/>
        <h2 className="text-2xl font-semibold">Müştəri seçin</h2>
        <p className="mt-2">Müştərinin məlumatlarını görmək üçün soldakı siyahıdan birini seçin.</p>
      </div>
    );
  }

  const credits = useMemo(() => {
      const combined = [
          ...payments.map(p => ({ ...p, type: 'payment' as const })),
          ...discounts.map(d => ({ ...d, type: 'discount' as const }))
      ];
      return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments, discounts]);

  const noTransactionsThisMonth = sales.length === 0 && credits.length === 0;

  return (
    <div>
      <MonthNavigator currentMonth={currentMonth} onSetCurrentMonth={onSetCurrentMonth} />

      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md mb-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{customer.name}</h2>
                {customer.contact && <p className="text-slate-600 dark:text-slate-400 mt-1">{customer.contact}</p>}
            </div>
            <div className="text-left sm:text-right">
                <p className="text-sm text-slate-500 dark:text-slate-400">Ümumi Borc</p>
                <p className={`text-2xl font-bold ${customerDebt > 0.01 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>{formatCurrencyAZN(customerDebt)}</p>
            </div>
        </div>
      </div>
      
      <div className="flex justify-between items-center mb-4 flex-wrap gap-y-2">
        <h3 className="text-xl font-semibold">Əməliyyat Tarixçəsi</h3>
        <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setSaleModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-500 text-white py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors shadow"
            >
              <AddIcon className="w-5 h-5" />
              <span>Yeni Satış</span>
            </button>
            <button
              onClick={() => setPaymentModalOpen(true)}
              className="flex items-center gap-2 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors shadow"
            >
                <CashIcon className="w-5 h-5" />
                <span>Ödəmə al</span>
            </button>
            <button
              onClick={() => setDiscountModalOpen(true)}
              className="flex items-center gap-2 bg-orange-500 text-white py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors shadow"
            >
                <DiscountIcon className="w-5 h-5" />
                <span>Endirim</span>
            </button>
        </div>
      </div>
        
        {noTransactionsThisMonth ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                <p>{currentMonth.toLocaleString('az-AZ', { month: 'long' })} ayında heç bir əməliyyat qeyd olunmayıb.</p>
            </div>
        ) : (
            <>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                        <h4 className="text-lg font-semibold mb-3 flex items-center gap-2 text-slate-700 dark:text-slate-200">
                            <ReceiptIcon className="w-5 h-5" />
                            Satışlar
                        </h4>
                        <div className="max-h-96 overflow-y-auto">
                            {sales.length > 0 ? (
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-xs text-slate-500 dark:text-slate-400 uppercase border-b-2 border-slate-200 dark:border-slate-700">
                                            <th className="py-2 px-3 font-semibold">Tarix</th>
                                            <th className="py-2 px-3 font-semibold">Miqdar</th>
                                            <th className="py-2 px-3 font-semibold">Qiymət ($)</th>
                                            <th className="py-2 px-3 font-semibold">Cəmi (AZN)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sales.map(sale => <SaleRow key={sale.id} sale={sale} />)}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-center py-8 text-slate-500 dark:text-slate-400">Bu ay satış olmayıb.</p>
                            )}
                        </div>
                    </div>
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                        <h4 className="text-lg font-semibold mb-3 flex items-center gap-2 text-slate-700 dark:text-slate-200">
                            <CashIcon className="w-5 h-5" />
                            Ödəmələr & Endirimlər
                        </h4>
                        <div className="max-h-96 overflow-y-auto">
                            {credits.length > 0 ? (
                                <table className="w-full text-left">
                                <thead>
                                        <tr className="text-xs text-slate-500 dark:text-slate-400 uppercase border-b-2 border-slate-200 dark:border-slate-700">
                                            <th className="py-2 px-3 font-semibold">Tarix</th>
                                            <th className="py-2 px-3 font-semibold">Növ</th>
                                            <th className="py-2 px-3 font-semibold">Məbləğ</th>
                                            <th className="py-2 px-3 font-semibold">Qeyd</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {credits.map(item => <PaymentAndDiscountRow key={item.id} item={item} />)}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-center py-8 text-slate-500 dark:text-slate-400">Bu ay ödəmə və ya endirim olmayıb.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-6 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                    <h4 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-200">
                        {currentMonth.toLocaleString('az-AZ', { month: 'long' })} Ayının Xülasəsi
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex flex-col items-center justify-center text-center">
                            <ScaleIcon className="w-8 h-8 text-indigo-500 mb-2" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Aylıq Alış (qr)</p>
                            <p className="text-xl font-bold text-slate-900 dark:text-white">{monthlyStats.totalGrams.toFixed(3)} qr</p>
                        </div>
                        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex flex-col items-center justify-center text-center">
                            <ReceiptIcon className="w-8 h-8 text-blue-500 mb-2" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Aylıq Satış Məbləği</p>
                            <p className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrencyAZN(monthlyStats.totalSalesAmount)}</p>
                        </div>
                        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex flex-col items-center justify-center text-center">
                            <CashIcon className="w-8 h-8 text-green-500 mb-2" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Aylıq Ödəmə</p>
                            <p className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrencyAZN(monthlyStats.totalPayments)}</p>
                        </div>
                    </div>
                </div>
            </>
        )}

      <Modal isOpen={isSaleModalOpen} onClose={() => setSaleModalOpen(false)} title="Yeni Satış Əlavə Et">
        <form onSubmit={handleSaleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Miqdar (qram)
              </label>
              <input type="number" id="quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required step="any" min="0.001" />
            </div>
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                1 qram üçün qiymət ($)
              </label>
              <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required step="any" min="0.01" />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Satışı Yadda Saxla
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isPaymentModalOpen} onClose={() => setPaymentModalOpen(false)} title="Yeni Ödəmə">
        <form onSubmit={handlePaymentSubmit}>
            <div>
                <label htmlFor="paymentAmount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Məbləğ (AZN)
                </label>
                <input type="number" id="paymentAmount" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required step="0.01" min="0.01" />
            </div>
            <div className="mt-6 flex justify-end">
                <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                    Ödənişi Təsdiqlə
                </button>
            </div>
        </form>
    </Modal>
    
    <Modal isOpen={isDiscountModalOpen} onClose={() => setDiscountModalOpen(false)} title="Endirim Əlavə Et">
        <form onSubmit={handleDiscountSubmit}>
            <div className="space-y-4">
                <div>
                    <label htmlFor="discountAmount" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Endirim Məbləği (AZN)
                    </label>
                    <input type="number" id="discountAmount" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm" required step="0.01" min="0.01" />
                </div>
                <div>
                    <label htmlFor="discountReason" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Səbəb (İstəyə bağlı)
                    </label>
                    <input type="text" id="discountReason" value={discountReason} onChange={(e) => setDiscountReason(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm" />
                </div>
            </div>
            <div className="mt-6 flex justify-end">
                <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500">
                    Endirimi Təsdiqlə
                </button>
            </div>
        </form>
    </Modal>
    </div>
  );
};

export default CustomerDetails;