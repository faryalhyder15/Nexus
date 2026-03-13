import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, HelpCircle } from 'lucide-react';

const STEPS = [
  { emoji: '👋', title: 'Welcome to Business Nexus!', content: 'This quick tour walks you through all key features. Exit anytime or relaunch from the ? button.' },
  { emoji: '📊', title: 'Your Dashboard', content: 'See your portfolio, wallet balance, meetings, and connections at a glance — all updated in real time.' },
  { emoji: '💳', title: 'Payments & Wallet', content: 'Deposit, withdraw, or transfer funds. Investors can also use "Fund a Deal" to invest in startups directly.' },
  { emoji: '📋', title: 'Transaction History', content: 'Every transaction is logged with status, sender, receiver, amount, and date. Filter and search instantly.' },
  { emoji: '🎭', title: 'Role-Based Views', content: 'Investors see deal flows and portfolio stats. Entrepreneurs see their funding pipeline and investor interest.' },
  { emoji: '🔐', title: 'Two-Factor Auth', content: 'Try the secure login at /secure-login — 3-step login with password strength meter and 6-digit OTP.' },
  { emoji: '📅', title: 'Calendar & Meetings', content: 'Schedule and manage meetings from the Calendar. Confirmed meetings appear on your dashboard.' },
  { emoji: '🚀', title: "You're all set!", content: "Explore every feature of Nexus. Hit the '?' button anytime to restart this tour." },
];

interface GuidedTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);
  if (!isOpen) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-in">
        <div className="flex items-start justify-between p-6 pb-3">
          <span className="text-4xl">{current.emoji}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 mt-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">{current.title}</h3>
          <p className="text-gray-500 text-sm leading-relaxed">{current.content}</p>

          {/* Progress dots */}
          <div className="flex gap-1.5 mt-5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'bg-primary-600 w-6' : 'bg-gray-200 w-1.5'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-3 mt-5">
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}
            <button
              onClick={() => isLast ? onClose() : setStep(s => s + 1)}
              className="flex-1 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              {isLast ? 'Get Started 🚀' : <><span>Next</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>

          {step > 0 && (
            <button
              onClick={onClose}
              className="w-full text-center text-xs text-gray-400 hover:text-gray-600 mt-3"
            >
              Skip tour
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const TourTriggerButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fixed bottom-6 right-6 w-12 h-12 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40"
    title="Guided tour"
  >
    <HelpCircle className="w-5 h-5" />
  </button>
);