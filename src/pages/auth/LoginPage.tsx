import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, CircleDollarSign, Building2, LogIn, AlertCircle, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PasswordStrengthMeter } from '../../components/security/PasswordStrengthMeter';
import { UserRole } from '../../types';

const MOCK_OTP = '123456';

type Step = 'credentials' | '2fa';

export const LoginPage: React.FC = () => {
  // ── Step state ──────────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>('credentials');

  // ── Credentials state ───────────────────────────────────────────────────────
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>('entrepreneur');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // ── OTP state ───────────────────────────────────────────────────────────────
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { login } = useAuth();
  const navigate = useNavigate();

  // ── Step 1: Verify credentials then show OTP ────────────────────────────────
  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Validate credentials against existing AuthContext (throws if invalid)
      await login(email, password, role);
      // Credentials valid — but DON'T navigate yet, go to 2FA step
      setIsLoading(false);
      setStep('2fa');
    } catch (err) {
      setError((err as Error).message);
      setIsLoading(false);
    }
  };

  // ── OTP input handlers ──────────────────────────────────────────────────────
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // ── Step 2: Verify OTP then navigate ───────────────────────────────────────
  const handleVerifyOtp = async () => {
    const entered = otp.join('');
    setOtpError(null);
    if (entered.length < 6) { setOtpError('Please enter all 6 digits.'); return; }
    if (entered !== MOCK_OTP) { setOtpError('Invalid code. Use 1 2 3 4 5 6 for demo.'); return; }

    setOtpLoading(true);
    await new Promise(r => setTimeout(r, 800)); // simulate verification
    setOtpLoading(false);
    navigate(role === 'entrepreneur' ? '/dashboard/entrepreneur' : '/dashboard/investor');
  };

  // ── Demo credentials helper (unchanged) ────────────────────────────────────
  const fillDemoCredentials = (userRole: UserRole) => {
    if (userRole === 'entrepreneur') {
      setEmail('sarah@techwave.io');
      setPassword('password123');
    } else {
      setEmail('michael@vcinnovate.com');
      setPassword('password123');
    }
    setRole(userRole);
  };

  // ── Go back to credentials from OTP ────────────────────────────────────────
  const handleBack = () => {
    setStep('credentials');
    setOtp(['', '', '', '', '', '']);
    setOtpError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-primary-600 rounded-md flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
              <path d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 21V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {step === 'credentials' ? 'Sign in to Business Nexus' : 'Two-Factor Verification'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {step === 'credentials'
            ? 'Connect with investors and entrepreneurs'
            : `Code sent to ${email}`}
        </p>

        {/* ── Progress indicator ── */}
        <div className="flex items-center justify-center gap-3 mt-4">
          {['Login', '2FA'].map((label, i) => {
            const active = (i === 0 && step === 'credentials') || (i === 1 && step === '2fa');
            const done   = i === 0 && step === '2fa';
            return (
              <React.Fragment key={label}>
                <div className="flex items-center gap-1.5">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done  ? 'bg-green-500 text-white' :
                    active ? 'bg-primary-600 text-white' :
                    'bg-gray-200 text-gray-500'
                  }`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-medium ${active ? 'text-primary-600' : 'text-gray-400'}`}>
                    {label}
                  </span>
                </div>
                {i < 1 && (
                  <div className={`w-8 h-0.5 rounded ${step === '2fa' ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">

          {/* ══════════════════════════════════════════
              STEP 1 — Credentials (your original form)
          ══════════════════════════════════════════ */}
          {step === 'credentials' && (
            <>
              {error && (
                <div className="mb-4 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-md flex items-start">
                  <AlertCircle size={18} className="mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleCredentials}>
                {/* Role selector — unchanged */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">I am a</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      className={`py-3 px-4 border rounded-md flex items-center justify-center transition-colors ${
                        role === 'entrepreneur'
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setRole('entrepreneur')}
                    >
                      <Building2 size={18} className="mr-2" /> Entrepreneur
                    </button>
                    <button
                      type="button"
                      className={`py-3 px-4 border rounded-md flex items-center justify-center transition-colors ${
                        role === 'investor'
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setRole('investor')}
                    >
                      <CircleDollarSign size={18} className="mr-2" /> Investor
                    </button>
                  </div>
                </div>

                {/* Email — unchanged */}
                <Input
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  startAdornment={<User size={18} />}
                />

                {/* Password — now with show/hide + strength meter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Enter your password"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {/* Password strength meter — only shows while typing */}
                  <PasswordStrengthMeter password={password} />
                </div>

                {/* Remember me + forgot — unchanged */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                      Remember me
                    </label>
                  </div>
                  <div className="text-sm">
                    <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
                      Forgot your password?
                    </a>
                  </div>
                </div>

                <Button type="submit" fullWidth isLoading={isLoading} leftIcon={<LogIn size={18} />}>
                  Continue to Verification
                </Button>
              </form>

              {/* Demo accounts — unchanged */}
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Demo Accounts</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={() => fillDemoCredentials('entrepreneur')} leftIcon={<Building2 size={16} />}>
                    Entrepreneur Demo
                  </Button>
                  <Button variant="outline" onClick={() => fillDemoCredentials('investor')} leftIcon={<CircleDollarSign size={16} />}>
                    Investor Demo
                  </Button>
                </div>
              </div>

              {/* Sign up link — unchanged */}
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or</span>
                  </div>
                </div>
                <div className="mt-2 text-center">
                  <p className="text-sm text-gray-600">
                    Don't have an account?{' '}
                    <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                      Sign up
                    </Link>
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ══════════════════════════════════════════
              STEP 2 — OTP Verification
          ══════════════════════════════════════════ */}
          {step === '2fa' && (
            <div className="space-y-6">
              {/* Icon */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 rounded-full mb-3">
                  <Lock size={24} className="text-primary-600" />
                </div>
                <p className="text-sm text-gray-500">
                  Enter the 6-digit code sent to your device
                </p>
                <p className="text-xs text-primary-600 font-medium mt-2 bg-primary-50 rounded-lg px-3 py-2 inline-block">
                  Demo: enter 1 – 2 – 3 – 4 – 5 – 6
                </p>
              </div>

              {/* OTP boxes */}
              <div className="flex gap-2 justify-center">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { otpRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    className={`w-11 h-12 text-center border-2 rounded-lg text-lg font-bold focus:outline-none focus:border-primary-500 transition-colors ${
                      digit ? 'border-primary-400 bg-primary-50' : 'border-gray-300'
                    }`}
                  />
                ))}
              </div>

              {otpError && (
                <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-md flex items-center gap-2">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span className="text-sm">{otpError}</span>
                </div>
              )}

              {/* Verify button */}
              <Button
                fullWidth
                isLoading={otpLoading}
                onClick={handleVerifyOtp}
                leftIcon={<Lock size={16} />}
              >
                Verify & Sign In
              </Button>

              {/* Back + resend */}
              <div className="flex items-center justify-between text-sm">
                <button
                  onClick={handleBack}
                  className="text-gray-500 hover:text-gray-700 font-medium"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setOtp(['', '', '', '', '', ''])}
                  className="text-primary-600 hover:text-primary-500 font-medium"
                >
                  Resend code
                </button>
              </div>

              {/* Logged in as info */}
              <div className="bg-gray-50 rounded-lg px-4 py-3 text-xs text-gray-500 text-center">
                Signing in as <span className="font-semibold text-gray-700">{email}</span>
                {' '}({role})
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};