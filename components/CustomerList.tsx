

import React, { useState } from 'react';
import type { Customer } from '../types';
import Modal from './Modal';
import { AddIcon, UserIcon, SearchIcon } from './icons';

interface CustomerListProps {
  customers: Customer[];
  onAddCustomer: (name: string, contact?: string) => void;
  selectedCustomerId: string | null;
  onSelectCustomer: (id: string) => void;
  customerDebts: { [key: string]: number };
  totalAllDebts: number;
  totalMonthlyWeight: number;
  currentMonth: Date;
}

const formatCurrencyAZN = (amount: number) => {
    return new Intl.NumberFormat('az-AZ', { style: 'currency', currency: 'AZN' }).format(amount);
};

const CustomerList: React.FC<CustomerListProps> = ({ customers, onAddCustomer, selectedCustomerId, onSelectCustomer, customerDebts, totalAllDebts, totalMonthlyWeight, currentMonth }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddCustomer(name.trim(), contact.trim());
      setName('');
      setContact('');
      setIsModalOpen(false);
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentMonthName = currentMonth.toLocaleString('az-AZ', { month: 'long' });

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Müştərilər</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-500 text-white p-2 rounded-full hover:bg-indigo-600 transition-colors shadow"
          aria-label="Yeni Müştəri Əlavə Et"
        >
          <AddIcon className="w-5 h-5" />
        </button>
      </div>
      
      <div className="mb-4 relative">
        <input
          type="text"
          placeholder="Müştəri axtar..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon className="w-5 h-5 text-slate-400 dark:text-slate-500" />
        </div>
      </div>

      <div className="mb-4 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-600">
        <div className="text-center px-2">
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">Ümumi Yekun Borc</p>
            <p className={`text-lg font-bold ${totalAllDebts > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>
                {formatCurrencyAZN(totalAllDebts)}
            </p>
        </div>
        <div className="text-center px-2">
             <p className="text-sm text-slate-500 dark:text-slate-400 truncate" title={`${currentMonthName} ayı üçün ümumi çəki`}>
                Ümumi satılan çəki
             </p>
             <p className="text-lg font-bold text-slate-900 dark:text-white">
                {totalMonthlyWeight.toFixed(3)} qr
            </p>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto">
        {customers.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 mt-4 text-center">Müştəri yoxdur. Yeni birini əlavə edin.</p>
        ) : filteredCustomers.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 mt-4 text-center">Axtarışa uyğun müştəri tapılmadı.</p>
        ) : (
          <ul className="space-y-2">
            {filteredCustomers.map((customer) => {
                const debt = customerDebts[customer.id] || 0;
                return (
                  <li key={customer.id}>
                    <button
                      onClick={() => onSelectCustomer(customer.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between gap-3 ${
                        selectedCustomerId === customer.id
                          ? 'bg-indigo-500 text-white shadow'
                          : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <UserIcon className="w-5 h-5 flex-shrink-0" />
                        <span className="font-medium truncate">{customer.name}</span>
                      </div>
                       {debt > 0.01 && (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                                selectedCustomerId === customer.id ? 'bg-white/20 text-white' : 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400'
                            }`}>
                                {formatCurrencyAZN(debt)}
                            </span>
                        )}
                    </button>
                  </li>
                );
            })}
          </ul>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Yeni Müştəri Əlavə Et">
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Ad Soyad
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="contact" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Əlaqə (İstəyə bağlı)
              </label>
              <input
                type="text"
                id="contact"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Yadda saxla
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomerList;