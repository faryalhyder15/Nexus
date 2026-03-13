import React, { useState } from 'react';
import { Search, Filter, ArrowDownLeft, ArrowUpRight, RefreshCw, Handshake } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Transaction, TransactionType, TransactionStatus } from '../../data/mockPaymentData';
import { useWallet } from '../../context/WalletContext';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const typeIcon = (type: TransactionType) => {
  const base = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0';
  switch (type) {
    case 'deposit':      return <div className={`${base} bg-green-100`}><ArrowDownLeft className="w-4 h-4 text-green-700" /></div>;
    case 'withdraw':     return <div className={`${base} bg-red-100`}><ArrowUpRight className="w-4 h-4 text-red-500" /></div>;
    case 'transfer':     return <div className={`${base} bg-primary-50`}><RefreshCw className="w-4 h-4 text-primary-600" /></div>;
    case 'deal_funding': return <div className={`${base} bg-purple-100`}><Handshake className="w-4 h-4 text-purple-600" /></div>;
  }
};

// Status badge using plain Tailwind — avoids any missing Badge variant issues
const statusChip = (status: TransactionStatus) => {
  const map: Record<TransactionStatus, string> = {
    completed: 'bg-green-100 text-green-700',
    pending:   'bg-yellow-100 text-yellow-700',
    failed:    'bg-red-100 text-red-600',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${map[status]}`}>
      {status}
    </span>
  );
};

export const TransactionHistory: React.FC = () => {
  const { transactions } = useWallet();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>('all');

  const filtered = transactions.filter(tx => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      tx.description.toLowerCase().includes(q) ||
      tx.sender.toLowerCase().includes(q) ||
      tx.receiver.toLowerCase().includes(q) ||
      tx.id.toLowerCase().includes(q);
    return (
      matchSearch &&
      (typeFilter === 'all' || tx.type === typeFilter) &&
      (statusFilter === 'all' || tx.status === statusFilter)
    );
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-lg font-medium text-gray-900 flex-1">Transaction History</h2>
          <div className="flex flex-wrap gap-2 items-center">
            <Filter size={15} className="text-gray-400" />
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as TransactionType | 'all')}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposit</option>
              <option value="withdraw">Withdraw</option>
              <option value="transfer">Transfer</option>
              <option value="deal_funding">Deal Funding</option>
            </select>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as TransactionStatus | 'all')}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
        <div className="mt-3">
          <Input
            placeholder="Search by description, sender, receiver or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            fullWidth
            startAdornment={<Search size={16} />}
          />
        </div>
      </CardHeader>

      <CardBody className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Transaction</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">From</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">To</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="text-center px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400 text-sm">
                    No transactions found
                  </td>
                </tr>
              ) : filtered.map(tx => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {typeIcon(tx.type)}
                      <div>
                        <div className="font-medium text-gray-900 text-sm">{tx.description}</div>
                        <div className="text-xs text-gray-400">{tx.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs hidden md:table-cell max-w-[120px] truncate">{tx.sender}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs hidden md:table-cell max-w-[120px] truncate">{tx.receiver}</td>
                  <td className={`px-6 py-4 text-right font-semibold text-sm ${
                    tx.type === 'deposit' ? 'text-green-700' : 'text-gray-900'
                  }`}>
                    {tx.type === 'deposit' ? '+' : '-'}{fmt(tx.amount)}
                  </td>
                  <td className="px-6 py-4 text-center">{statusChip(tx.status)}</td>
                  <td className="px-6 py-4 text-gray-400 text-xs hidden lg:table-cell">{tx.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 border-t border-gray-50 text-xs text-gray-400">
          Showing {filtered.length} of {transactions.length} transactions
        </div>
      </CardBody>
    </Card>
  );
};