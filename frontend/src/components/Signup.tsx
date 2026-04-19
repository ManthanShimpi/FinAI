import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, User, Phone, MapPin, Briefcase, IndianRupee, Calendar, ShieldCheck, Target, Wallet, TrendingUp } from 'lucide-react';

const RISK_OPTIONS = ['Conservative', 'Moderate', 'Aggressive'];
const GOAL_OPTIONS = ['Wealth Creation', 'Retirement', 'Tax Saving', 'Emergency Fund', 'Education', 'Home Purchase'];

const Signup: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1 fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2 fields
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [risk, setRisk] = useState('Moderate');
  const [goal, setGoal] = useState('Wealth Creation');
  const [totalBalance, setTotalBalance] = useState('');
  const [totalInvestment, setTotalInvestment] = useState('');

  const validateStep1 = () => {
    if (!name.trim()) return 'Full name is required';
    if (!email.trim()) return 'Email is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password !== confirmPassword) return 'Passwords do not match';
    return '';
  };

  const handleNext = () => {
    const err = validateStep1();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signup({
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      city: city.trim(),
      occupation: occupation.trim(),
      age: age ? parseInt(age) : 0,
      income: income ? parseFloat(income) : 0,
      risk,
      goal,
      total_balance: totalBalance ? parseFloat(totalBalance) : 0,
      total_investment: totalInvestment ? parseFloat(totalInvestment) : 0,
    });

    setLoading(false);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Signup failed');
      if (result.error?.toLowerCase().includes('email')) {
        setStep(1);
      }
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex w-1/2 relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex-col justify-between p-12 overflow-hidden">
        {/* Animated background shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-finai-teal/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-br from-finai-teal to-cyan-400 p-2.5 rounded-xl shadow-lg shadow-finai-teal/30">
              <Zap size={24} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-white">FinAI</span>
          </div>
          <p className="text-slate-400 text-sm ml-1">AI-Powered Personal Finance</p>
        </div>

        {/* Central content */}
        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-bold text-white leading-tight">
            Start your journey to<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-finai-teal to-cyan-400">financial freedom</span>
          </h2>
          <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
            Join thousands of Indians who use FinAI to track expenses, grow investments, and get AI-powered financial guidance — all in one place.
          </p>

          {/* Step indicator */}
          <div className="flex items-center gap-4 mt-8">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${step === 1 ? 'bg-finai-teal text-white shadow-lg shadow-finai-teal/30' : 'bg-white/10 text-slate-400'}`}>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">1</span>
              Account
            </div>
            <div className="w-8 h-0.5 bg-white/10 rounded" />
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${step === 2 ? 'bg-finai-teal text-white shadow-lg shadow-finai-teal/30' : 'bg-white/10 text-slate-400'}`}>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">2</span>
              Profile
            </div>
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-xs">
          © 2026 FinAI. Built for Indian investors.
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-finai-gray p-8 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="bg-gradient-to-br from-finai-teal to-cyan-400 p-2 rounded-xl">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-finai-dark to-finai-teal">FinAI</span>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-bold text-finai-dark mb-2">
              {step === 1 ? 'Create your account' : 'Financial profile'}
            </h1>
            <p className="text-gray-500 text-sm">
              {step === 1 ? 'Set up your credentials to get started' : 'Help us personalize your experience'}
            </p>
          </div>

          {/* Mobile step indicator */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${step >= 1 ? 'bg-finai-teal' : 'bg-gray-200'}`} />
            <div className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${step >= 2 ? 'bg-finai-teal' : 'bg-gray-200'}`} />
          </div>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNext(); } : handleSubmit}>
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-name">Full Name *</label>
                  <div className="relative">
                    <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input id="signup-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Rahul Sharma"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-email">Email Address *</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-password">Password *</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input id="signup-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-11 pr-12 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-confirm">Confirm Password *</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input id="signup-confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                  </div>
                </div>

                <button type="submit"
                  className="w-full bg-gradient-to-r from-finai-teal to-cyan-500 text-white font-semibold py-3 rounded-xl shadow-lg shadow-finai-teal/25 hover:shadow-xl hover:shadow-finai-teal/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 mt-2">
                  Continue <ArrowRight size={18} />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-phone">Phone</label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-city">City</label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-city" type="text" value={city} onChange={(e) => setCity(e.target.value)}
                        placeholder="Mumbai"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-occupation">Occupation</label>
                    <div className="relative">
                      <Briefcase size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-occupation" type="text" value={occupation} onChange={(e) => setOccupation(e.target.value)}
                        placeholder="Software Engineer"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-age">Age</label>
                    <div className="relative">
                      <Calendar size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-age" type="number" value={age} onChange={(e) => setAge(e.target.value)}
                        placeholder="25" min="16" max="100"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-income">Monthly Income (₹)</label>
                  <div className="relative">
                    <IndianRupee size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input id="signup-income" type="number" value={income} onChange={(e) => setIncome(e.target.value)}
                      placeholder="75000"
                      className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-total-balance">Total Balance (₹)</label>
                    <div className="relative">
                      <Wallet size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-total-balance" type="number" value={totalBalance} onChange={(e) => setTotalBalance(e.target.value)}
                        placeholder="100000"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="signup-total-investment">Total Investment (₹)</label>
                    <div className="relative">
                      <TrendingUp size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input id="signup-total-investment" type="number" value={totalInvestment} onChange={(e) => setTotalInvestment(e.target.value)}
                        placeholder="50000"
                        className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-finai-teal/30 focus:border-finai-teal transition-all duration-200" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                    <ShieldCheck size={16} className="text-gray-400" /> Risk Tolerance
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {RISK_OPTIONS.map((opt) => (
                      <button key={opt} type="button" onClick={() => setRisk(opt)}
                        className={`py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 ${risk === opt
                          ? 'bg-finai-teal text-white border-finai-teal shadow-md shadow-finai-teal/20'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-finai-teal/40 hover:text-finai-teal'
                        }`}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
                    <Target size={16} className="text-gray-400" /> Primary Financial Goal
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {GOAL_OPTIONS.map((opt) => (
                      <button key={opt} type="button" onClick={() => setGoal(opt)}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all duration-200 ${goal === opt
                          ? 'bg-finai-teal text-white border-finai-teal shadow-md shadow-finai-teal/20'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-finai-teal/40 hover:text-finai-teal'
                        }`}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button type="button" onClick={() => { setStep(1); setError(''); }}
                    className="px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-all duration-200 flex items-center gap-2">
                    <ArrowLeft size={18} /> Back
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-1 bg-gradient-to-r from-finai-teal to-cyan-500 text-white font-semibold py-3 rounded-xl shadow-lg shadow-finai-teal/25 hover:shadow-xl hover:shadow-finai-teal/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Create Account <ArrowRight size={18} /></>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-finai-teal font-semibold hover:text-cyan-600 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
