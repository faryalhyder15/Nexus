import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const WalletBalanceWidget: React.FC = () => {
  const { balance, transactions } = useWallet();

  const totalDeposited = transactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  const totalDeployed = transactions
    .filter(t => t.type !== 'deposit' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  const recent = transactions.slice(0, 3);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Gradient header */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-900 p-5 text-white">
        <div className="flex items-center gap-2 text-primary-300 text-xs mb-1">
          <Wallet className="w-3.5 h-3.5" />
          <span>Nexus Wallet</span>
        </div>
        <div className="text-3xl font-bold">{fmt(balance)}</div>
        <div className="text-primary-300 text-xs mt-0.5">Available Balance</div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-1 text-green-300 text-xs mb-0.5">
              <TrendingUp className="w-3 h-3" /> Deposited
            </div>
            <div className="font-semibold text-sm">{fmt(totalDeposited)}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-1 text-red-300 text-xs mb-0.5">
              <TrendingDown className="w-3 h-3" /> Deployed
            </div>
            <div className="font-semibold text-sm">{fmt(totalDeployed)}</div>
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">Recent Activity</span>
          <Link to="/payments" className="text-xs text-primary-600 hover:text-primary-500 flex items-center gap-0.5">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {recent.map(tx => (
          <div key={tx.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
            <span className="text-xs text-gray-600 truncate max-w-[160px]">{tx.description}</span>
            <span className={`text-xs font-semibold flex-shrink-0 ml-2 ${
              tx.type === 'deposit' ? 'text-green-600' : 'text-gray-700'
            }`}>
              {tx.type === 'deposit' ? '+' : '-'}{fmt(tx.amount)}
            </span>
          </div>
        ))}

        <Link
          to="/payments"
          className="flex items-center justify-center gap-2 w-full mt-2 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          Manage Payments <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};