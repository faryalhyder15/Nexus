import React from 'react';

interface Props {
  password: string;
}

function analyze(password: string) {
  const checks = [
    { label: 'At least 8 characters', passed: password.length >= 8 },
    { label: 'Uppercase letter', passed: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', passed: /[a-z]/.test(password) },
    { label: 'Number', passed: /[0-9]/.test(password) },
    { label: 'Special character', passed: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.passed).length;
  const levels = [
    { label: 'Too Weak', color: 'text-red-500', bg: 'bg-red-500' },
    { label: 'Weak',     color: 'text-orange-500', bg: 'bg-orange-500' },
    { label: 'Fair',     color: 'text-yellow-500', bg: 'bg-yellow-500' },
    { label: 'Good',     color: 'text-blue-500',   bg: 'bg-blue-500' },
    { label: 'Strong',   color: 'text-green-500',  bg: 'bg-green-500' },
  ];
  return { score, ...levels[Math.min(score, 4)], checks };
}

export const PasswordStrengthMeter: React.FC<Props> = ({ password }) => {
  if (!password) return null;
  const { score, label, color, bg, checks } = analyze(password);
  const bars = score === 0 ? 1 : score;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= bars ? bg : 'bg-gray-200'}`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${color}`}>{label}</p>
      <div className="grid grid-cols-2 gap-1">
        {checks.map(c => (
          <div key={c.label} className="flex items-center gap-1.5">
            <span className={`text-xs ${c.passed ? 'text-green-500' : 'text-gray-400'}`}>
              {c.passed ? '✓' : '○'}
            </span>
            <span className={`text-xs ${c.passed ? 'text-gray-700' : 'text-gray-400'}`}>
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};