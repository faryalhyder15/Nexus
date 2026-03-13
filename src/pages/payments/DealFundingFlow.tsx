import React, { useState } from 'react';
import { Handshake, CheckCircle, TrendingUp, X } from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { mockDeals, Deal } from '../../data/mockPaymentData';
import { useWallet } from '../../context/WalletContext';

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const DealFundingFlow: React.FC = () => {
  const { balance, addTransaction } = useWallet();
  const [selected, setSelected] = useState<Deal | null>(null);
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState<'browse' | 'confirm' | 'success'>('browse');
  const [error, setError] = useState('');
  const [funded, setFunded] = useState<string[]>([]);

  const handleFund = () => {
    setError('');
    const amt = parseFloat(amount);
    if (!selected) return;
    if (!amt || amt <= 0) { setError('Enter a valid amount.'); return; }
    if (amt > balance) { setError(`Insufficient balance. Available: ${fmt(balance)}`); return; }
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (!selected) return;
    addTransaction({
      type: 'deal_funding',
      amount: parseFloat(amount),
      sender: 'You (Investor)',
      receiver: selected.startup,
      status: 'completed',
      description: `Deal funding – ${selected.startup}`,
    });
    setFunded(prev => [...prev, selected.id]);
    setStep('success');
  };

  const reset = () => {
    setSelected(null);
    setAmount('');
    setStep('browse');
    setError('');
  };

  if (step === 'success' && selected) {
    return (
      <Card>
        <CardBody className="py-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Deal Funded! 🎉</h3>
          <p className="text-gray-500 mt-2 text-sm">
            You invested <strong>{fmt(parseFloat(amount))}</strong> in <strong>{selected.startup}</strong>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Equity acquired: ~{((parseFloat(amount) / selected.askAmount) * selected.equity).toFixed(2)}%
          </p>
          <Button onClick={reset} variant="outline" className="mt-6">Browse More Deals</Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex items-center gap-3">
        <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center">
          <Handshake className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h2 className="text-lg font-medium text-gray-900">Fund a Deal</h2>
          <p className="text-xs text-gray-500">Invest directly into startups seeking capital</p>
        </div>
      </CardHeader>

      <CardBody>
        {step === 'browse' && (
          <div className="space-y-4">
            {mockDeals.map(deal => (
              <div
                key={deal.id}
                onClick={() => { setSelected(deal); setAmount(''); setError(''); }}
                className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                  selected?.id === deal.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-300'
                } ${funded.includes(deal.id) ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{deal.logo}</span>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{deal.startup}</div>
                      <div className="text-xs text-gray-500">{deal.founder} · {deal.sector}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary-700 text-sm">{fmt(deal.askAmount)}</div>
                    <div className="text-xs text-gray-400">ask · {deal.equity}% equity</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">{deal.description}</p>
                {funded.includes(deal.id) && (
                  <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    ✓ Already funded
                  </span>
                )}
              </div>
            ))}

            {selected && (
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-xs text-gray-500">Your balance</span>
                  <span className="font-bold text-gray-900">{fmt(balance)}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Investment Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder={`Up to ${fmt(selected.askAmount)}`}
                      className="w-full border border-gray-200 rounded-lg pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  {amount && parseFloat(amount) > 0 && (
                    <p className="text-xs text-primary-600 mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      ~{((parseFloat(amount) / selected.askAmount) * selected.equity).toFixed(2)}% equity
                    </p>
                  )}
                </div>
                {error && <p className="text-red-500 text-xs">{error}</p>}
                <Button
                  onClick={handleFund}
                  className="w-full"
                >
                  Proceed to Fund {selected.startup}
                </Button>
              </div>
            )}
          </div>
        )}

        {step === 'confirm' && selected && (
          <div className="space-y-5">
            <h3 className="font-semibold text-gray-900">Confirm Investment</h3>
            <div className="bg-gray-50 rounded-xl divide-y divide-gray-100">
              {[
                ['Startup', selected.startup],
                ['Founder', selected.founder],
                ['Sector', selected.sector],
                ['Your Investment', fmt(parseFloat(amount))],
                ['Equity', `~${((parseFloat(amount) / selected.askAmount) * selected.equity).toFixed(2)}%`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between px-4 py-3 text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-semibold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep('browse')} leftIcon={<X className="w-4 h-4" />}>
                Back
              </Button>
              <Button onClick={handleConfirm} className="flex-1">
                Confirm & Invest
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};