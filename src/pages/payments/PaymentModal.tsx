import React, { useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, RefreshCw, CheckCircle } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { TransactionType } from '../../data/mockPaymentData';

type ActionType = 'deposit' | 'withdraw' | 'transfer';

interface Props {
  action: ActionType;
  onClose: () => void;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const CONFIG = {
  deposit: {
    title: 'Deposit Funds',
    icon: <ArrowDownLeft className="w-5 h-5 text-green-700" />,
    iconBg: 'bg-green-100',
    btn: 'bg-green-600 hover:bg-green-700',
    senderOptions: ['Bank Account (****4821)', 'Wire Transfer', 'Credit Card (****9012)'],
    receiverFixed: 'Nexus Wallet',
  },
  withdraw: {
    title: 'Withdraw Funds',
    icon: <ArrowUpRight className="w-5 h-5 text-red-500" />,
    iconBg: 'bg-red-100',
    btn: 'bg-red-600 hover:bg-red-700',
    senderFixed: 'Nexus Wallet',
    receiverOptions: ['Bank Account (****4821)', 'PayPal (me@email.com)', 'Wire Transfer'],
  },
  transfer: {
    title: 'Transfer Funds',
    icon: <RefreshCw className="w-5 h-5 text-primary-600" />,
    iconBg: 'bg-primary-50',
    btn: 'bg-primary-600 hover:bg-primary-700',
    senderFixed: 'Nexus Wallet',
    receiverOptions: ['Alex Johnson', 'Jordan Blake', 'Marcus Williams', 'Sarah Chen'],
  },
};

export const PaymentModal: React.FC<Props> = ({ action, onClose }) => {
  const { balance, addTransaction } = useWallet();
  const config = CONFIG[action];

  const [amount, setAmount] = useState('');
  const [sender, setSender] = useState(
    (config as any).senderOptions?.[0] ?? (config as any).senderFixed ?? ''
  );
  const [receiver, setReceiver] = useState(
    (config as any).receiverOptions?.[0] ?? (config as any).receiverFixed ?? ''
  );
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    setError('');
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Please enter a valid amount.'); return; }
    if (action !== 'deposit' && amt > balance) {
      setError(`Insufficient balance. Available: ${fmt(balance)}`);
      return;
    }
    addTransaction({
      type: action as TransactionType,
      amount: amt,
      sender,
      receiver,
      status: 'completed',
      description: description || config.title,
    });
    setSuccess(true);
    setTimeout(onClose, 2000);
  };

  const quickAmounts = [500, 1000, 5000, 10000];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${config.iconBg} rounded-xl flex items-center justify-center`}>
              {config.icon}
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{config.title}</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="p-10 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Success!</h3>
            <p className="text-gray-500 mt-1 text-sm">
              {config.title} of {fmt(parseFloat(amount))} completed.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-4">

            {/* Balance */}
            <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-gray-500">Current Balance</span>
              <span className="text-lg font-bold text-gray-900">{fmt(balance)}</span>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full border border-gray-200 rounded-lg pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              {/* Quick amount buttons */}
              <div className="flex gap-2 mt-2">
                {quickAmounts.map(q => (
                  <button
                    key={q}
                    onClick={() => setAmount(String(q))}
                    className="flex-1 text-xs border border-gray-200 rounded-lg py-1.5 hover:bg-primary-50 hover:border-primary-300 transition-colors text-gray-600"
                  >
                    ${q >= 1000 ? `${q / 1000}k` : q}
                  </button>
                ))}
              </div>
            </div>

            {/* Sender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {action === 'transfer' ? 'From' : 'Source'}
              </label>
              {(config as any).senderFixed ? (
                <div className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-gray-50 text-gray-400">
                  {(config as any).senderFixed}
                </div>
              ) : (
                <select
                  value={sender}
                  onChange={e => setSender(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {(config as any).senderOptions.map((o: string) => <option key={o}>{o}</option>)}
                </select>
              )}
            </div>

            {/* Receiver */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {action === 'transfer' ? 'To' : 'Destination'}
              </label>
              {(config as any).receiverFixed ? (
                <div className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-gray-50 text-gray-400">
                  {(config as any).receiverFixed}
                </div>
              ) : (
                <select
                  value={receiver}
                  onChange={e => setReceiver(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {(config as any).receiverOptions.map((o: string) => <option key={o}>{o}</option>)}
                </select>
              )}
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
              <input
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add a description..."
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button
              onClick={handleSubmit}
              className={`w-full text-white font-semibold py-2.5 rounded-lg transition-colors ${config.btn}`}
            >
              Confirm {config.title}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};