import React, { createContext, useState, useContext } from 'react';
import { Transaction, mockTransactions, initialWalletBalance } from '../data/mockPaymentData';

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [balance, setBalance] = useState(initialWalletBalance);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);

  const addTransaction = (tx: Omit<Transaction, 'id' | 'date'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `TXN-${String(transactions.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions(prev => [newTx, ...prev]);

    if (tx.type === 'deposit' && tx.status === 'completed') {
      setBalance(prev => prev + tx.amount);
    } else if (
      (tx.type === 'withdraw' || tx.type === 'transfer' || tx.type === 'deal_funding') &&
      tx.status === 'completed'
    ) {
      setBalance(prev => prev - tx.amount);
    }
  };

  return (
    <WalletContext.Provider value={{ balance, transactions, addTransaction }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};