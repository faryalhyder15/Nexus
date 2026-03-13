// ─── Types ────────────────────────────────────────────────────────────────────

export type TransactionType = 'deposit' | 'withdraw' | 'transfer' | 'deal_funding';
export type TransactionStatus = 'completed' | 'pending' | 'failed';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  sender: string;
  receiver: string;
  status: TransactionStatus;
  date: string;
  description: string;
}

// ─── Mock Transactions ────────────────────────────────────────────────────────

export const mockTransactions: Transaction[] = [
  {
    id: 'TXN-001',
    type: 'deposit',
    amount: 50000,
    sender: 'Bank Account (****4821)',
    receiver: 'Nexus Wallet',
    status: 'completed',
    date: '2026-03-12',
    description: 'Initial funding deposit',
  },
  {
    id: 'TXN-002',
    type: 'deal_funding',
    amount: 25000,
    sender: 'Sarah Chen',
    receiver: 'GreenTech Startup',
    status: 'completed',
    date: '2026-03-11',
    description: 'Series A investment – GreenTech Startup',
  },
  {
    id: 'TXN-003',
    type: 'transfer',
    amount: 10000,
    sender: 'Nexus Wallet',
    receiver: 'Alex Johnson',
    status: 'pending',
    date: '2026-03-11',
    description: 'Co-investor transfer',
  },
  {
    id: 'TXN-004',
    type: 'withdraw',
    amount: 5000,
    sender: 'Nexus Wallet',
    receiver: 'Bank Account (****4821)',
    status: 'completed',
    date: '2026-03-10',
    description: 'Withdrawal to bank',
  },
  {
    id: 'TXN-005',
    type: 'deal_funding',
    amount: 15000,
    sender: 'Marcus Williams',
    receiver: 'AI Analytics Co.',
    status: 'completed',
    date: '2026-03-09',
    description: 'Seed round – AI Analytics Co.',
  },
  {
    id: 'TXN-006',
    type: 'deposit',
    amount: 30000,
    sender: 'Wire Transfer',
    receiver: 'Nexus Wallet',
    status: 'completed',
    date: '2026-03-08',
    description: 'Wire deposit',
  },
  {
    id: 'TXN-007',
    type: 'transfer',
    amount: 2500,
    sender: 'Nexus Wallet',
    receiver: 'Jordan Blake',
    status: 'failed',
    date: '2026-03-07',
    description: 'Transfer – insufficient verification',
  },
];

export const initialWalletBalance = 90000;

// ─── Mock Deals ───────────────────────────────────────────────────────────────

export interface Deal {
  id: string;
  startup: string;
  founder: string;
  sector: string;
  askAmount: number;
  equity: number;
  description: string;
  logo: string;
}

export const mockDeals: Deal[] = [
  {
    id: 'DEAL-001',
    startup: 'GreenTech Startup',
    founder: 'Priya Sharma',
    sector: 'CleanTech',
    askAmount: 100000,
    equity: 10,
    description: 'Solar-powered IoT devices for smart farming.',
    logo: '🌱',
  },
  {
    id: 'DEAL-002',
    startup: 'AI Analytics Co.',
    founder: 'David Park',
    sector: 'AI / SaaS',
    askAmount: 250000,
    equity: 8,
    description: 'Predictive analytics platform for retail.',
    logo: '🤖',
  },
  {
    id: 'DEAL-003',
    startup: 'HealthFirst App',
    founder: 'Amina Osei',
    sector: 'HealthTech',
    askAmount: 75000,
    equity: 12,
    description: 'Personalized health tracking using wearables.',
    logo: '❤️',
  },
];