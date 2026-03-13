import React, { useState } from 'react';
import { Wallet, ArrowDownLeft, ArrowUpRight, RefreshCw, TrendingUp } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useWallet } from '../../context/WalletContext';
import { useAuth } from '../../context/AuthContext';
import { PaymentModal } from '../../pages/payments/PaymentModal';
import { TransactionHistory } from '../../pages/payments/TransactionHistory';
import { DealFundingFlow } from '../../pages/payments/DealFundingFlow';

type ActionType = 'deposit' | 'withdraw' | 'transfer';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const PaymentsPage: React.FC = () => {
  const { balance, transactions } = useWallet();
  const { user } = useAuth();
  const [modal, setModal] = useState<ActionType | null>(null);
  const [tab, setTab] = useState<'history' | 'deals'>('history');

  const pendingCount   = transactions.filter(t => t.status === 'pending').length;
  const completedCount = transactions.filter(t => t.status === 'completed').length;
  const dealCount      = transactions.filter(t => t.type === 'deal_funding').length;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
          <p className="text-gray-600">Manage your funds, transactions, and investments</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowDownLeft size={16} />}
            onClick={() => setModal('deposit')}
          >
            Deposit
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowUpRight size={16} />}
            onClick={() => setModal('withdraw')}
          >
            Withdraw
          </Button>
          <Button
            size="sm"
            leftIcon={<RefreshCw size={16} />}
            onClick={() => setModal('transfer')}
          >
            Transfer
          </Button>
        </div>
      </div>

      {/* Balance Banner */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-900 rounded-2xl p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-primary-300 text-sm mb-1">
              <Wallet className="w-4 h-4" />
              <span>Nexus Wallet Balance</span>
            </div>
            <div className="text-4xl font-bold">{fmt(balance)}</div>
            <div className="text-primary-300 text-sm mt-1">Available for deployment</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Completed', value: completedCount },
              { label: 'Pending',   value: pendingCount },
              { label: 'Deals',     value: dealCount },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl px-4 py-3 text-center">
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-primary-300 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'history'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Transaction History
        </button>

        {/* Only investors see "Fund a Deal" tab */}
        {user?.role === 'investor' && (
          <button
            onClick={() => setTab('deals')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === 'deals'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <TrendingUp size={15} />
            Fund a Deal
            <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full">
              New
            </span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'history' && <TransactionHistory />}
      {tab === 'deals' && user?.role === 'investor' && <DealFundingFlow />}

      {/* Modal */}
      {modal && <PaymentModal action={modal} onClose={() => setModal(null)} />}
    </div>
  );
};

export default PaymentsPage;