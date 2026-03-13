import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Eye, EyeOff, ArrowRight, CheckCircle, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { PasswordStrengthMeter } from '../../components/security/PasswordStrengthMeter';

type Step = 'credentials' | 'role' | '2fa' | 'success';

const MOCK_OTP = '123456';

export const MultiStepLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('investor');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 1 → Step 2
  const handleCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setStep('role');
  };

  // Step 2 → Step 3
  const handleRole = () => setStep('2fa');

  // OTP input handlers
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

  // Step 3 → Success → Dashboard
  const handleVerifyOtp = async () => {
    const entered = otp.join('');
    setError('');
    if (entered.length < 6) { setError('Please enter the 6-digit code.'); return; }
    if (entered !== MOCK_OTP) { setError('Invalid code. Use 1 2 3 4 5 6 for demo.'); return; }

    setIsLoading(true);
    try {
      // Use the existing AuthContext login so your app state is set correctly
      await login(email, password, selectedRole);
      setStep('success');
      setTimeout(() => {
        navigate(selectedRole === 'investor' ? '/dashboard/investor' : '/dashboard/entrepreneur');
      }, 1500);
    } catch {
      setError('Login failed. Use a valid email from the demo accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = ['credentials', 'role', '2fa', 'success'];
  const stepIndex = steps.indexOf(step);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-white">
            <Shield className="w-8 h-8 text-primary-300" />
            <span className="text-2xl font-bold">Business Nexus</span>
          </div>
          <p className="text-primary-300 mt-1 text-sm">Secure Multi-Step Login</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {['Account', 'Role', '2FA', 'Done'].map((label, i) => (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  i < stepIndex ? 'bg-green-500 text-white' :
                  i === stepIndex ? 'bg-white text-primary-900' :
                  'bg-primary-700 text-primary-400'
                }`}>
                  {i < stepIndex ? '✓' : i + 1}
                </div>
                <span className={`text-xs mt-1 ${i === stepIndex ? 'text-white' : 'text-primary-400'}`}>{label}</span>
              </div>
              {i < 3 && (
                <div className={`w-8 h-0.5 mb-4 transition-colors duration-300 ${i < stepIndex ? 'bg-green-500' : 'bg-primary-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-fade-in">

          {/* ── Step 1: Credentials ── */}
          {step === 'credentials' && (
            <form onSubmit={handleCredentials} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Welcome back</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Sign in with your account — or use the{' '}
                  <Link to="/login" className="text-primary-600 hover:underline">standard login</Link>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-shadow"
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Password strength meter only shows while typing */}
                <PasswordStrengthMeter password={password} />
              </div>

              {error && <p className="text-error-500 text-xs">{error}</p>}

              <button type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* ── Step 2: Role ── */}
          {step === 'role' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Select your role</h2>
                <p className="text-gray-500 text-sm mt-1">Choose how you're using Business Nexus</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(['investor', 'entrepreneur'] as UserRole[]).map(r => (
                  <button key={r} onClick={() => setSelectedRole(r)}
                    className={`border-2 rounded-xl p-4 text-center transition-all ${
                      selectedRole === r
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-primary-300 text-gray-600'
                    }`}>
                    <div className="text-3xl mb-2">{r === 'investor' ? '💼' : '🚀'}</div>
                    <div className="font-semibold capitalize text-sm">{r}</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {r === 'investor' ? 'Fund startups' : 'Raise capital'}
                    </div>
                  </button>
                ))}
              </div>

              <button onClick={handleRole}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ── Step 3: 2FA OTP ── */}
          {step === '2fa' && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full mb-3">
                  <Lock className="w-6 h-6 text-primary-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Two-Factor Auth</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Enter the 6-digit code sent to<br />
                  <span className="font-medium text-gray-700">{email}</span>
                </p>
                <p className="text-xs text-primary-600 mt-1 font-medium bg-primary-50 rounded-lg px-3 py-1.5 inline-block">
                  Demo: enter 1 – 2 – 3 – 4 – 5 – 6
                </p>
              </div>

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
                      digit ? 'border-primary-400 bg-primary-50' : 'border-gray-200'
                    }`}
                  />
                ))}
              </div>

              {error && <p className="text-error-500 text-xs text-center">{error}</p>}

              <button onClick={handleVerifyOtp} disabled={isLoading}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
                {isLoading ? 'Verifying...' : <><span>Verify & Login</span><ArrowRight className="w-4 h-4" /></>}
              </button>

              <p className="text-center text-xs text-gray-400">
                Didn't receive it?{' '}
                <button onClick={() => setOtp(['', '', '', '', '', ''])}
                  className="text-primary-600 hover:underline">Resend code</button>
              </p>
            </div>
          )}

          {/* ── Step 4: Success ── */}
          {step === 'success' && (
            <div className="text-center space-y-4 py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-success-50 rounded-full">
                <CheckCircle className="w-8 h-8 text-success-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Authenticated!</h2>
              <p className="text-gray-500 text-sm">Redirecting to your dashboard…</p>
              <div className="flex justify-center gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MultiStepLogin;