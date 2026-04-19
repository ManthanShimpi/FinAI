import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Briefcase, IndianRupee, ShieldCheck, Target, Save, CheckCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, token, updateUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [risk, setRisk] = useState('Moderate');
  const [goal, setGoal] = useState('Wealth Creation');

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState(0);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setCity(user.city || '');
      setOccupation(user.occupation || '');
      setAge(user.age ? String(user.age) : '');
      setIncome(user.income ? String(user.income) : '');
      setRisk(user.risk || 'Moderate');
      setGoal(user.goal || 'Wealth Creation');
    }
  }, [user]);

  // Fetch total expenses for financial summary
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/expense-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setTotalExpenses(data.total || 0);
      } catch {}
    };
    fetchStats();
  }, [token]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch('http://localhost:8000/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name,
          phone,
          city,
          occupation,
          age: age ? parseInt(age) : 0,
          income: income ? parseFloat(income) : 0,
          risk,
          goal,
        })
      });
      const data = await res.json();
      if (data.success && data.user) {
        updateUser(data.user);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const userIncome = income ? parseFloat(income) : 0;
  const savings = userIncome - totalExpenses;
  const savingsRate = userIncome > 0 ? ((savings / userIncome) * 100) : 0;

  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Recently';

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-50 max-w-4xl flex items-start gap-6">
        <div className="w-16 h-16 bg-gradient-to-br from-finai-teal to-cyan-400 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg shadow-finai-teal/20">
          {initials}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-800">{name || 'User'}</h2>
          <p className="text-sm text-gray-500">Member since {memberSince}</p>
          <p className="text-xs text-gray-400 mt-1">{email}</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 text-green-500 text-sm font-medium bg-green-50 px-4 py-2 rounded-xl animate-[slideDown_0.3s_ease-out]">
            <CheckCircle size={16} /> Saved successfully!
          </div>
        )}
      </div>

      {/* Form Fields Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-50 max-w-4xl">
        <h3 className="text-gray-800 font-bold mb-6">Personal Information</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <User size={14} className="text-gray-400" /> Full Name
            </label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal transition-all" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <Mail size={14} className="text-gray-400" /> Email
            </label>
            <input type="text" value={email} disabled
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-100 text-gray-400 cursor-not-allowed" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <Phone size={14} className="text-gray-400" /> Phone
            </label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal transition-all placeholder-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <MapPin size={14} className="text-gray-400" /> City
            </label>
            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Mumbai"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal transition-all placeholder-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <Briefcase size={14} className="text-gray-400" /> Occupation
            </label>
            <input type="text" value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="Software Engineer"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal transition-all placeholder-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5 flex items-center gap-1.5">
              <IndianRupee size={14} className="text-gray-400" /> Monthly Income (₹)
            </label>
            <input type="number" value={income} onChange={(e) => setIncome(e.target.value)} placeholder="75000"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50 text-gray-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal transition-all placeholder-gray-400" />
          </div>
        </div>

        {/* Risk & Goal section */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-gray-400" /> Risk Tolerance
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Conservative', 'Moderate', 'Aggressive'].map((opt) => (
                <button key={opt} type="button" onClick={() => setRisk(opt)}
                  className={`py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                    risk === opt
                      ? 'bg-finai-teal text-white border-finai-teal shadow-md shadow-finai-teal/20'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-finai-teal/40 hover:text-finai-teal'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1.5">
              <Target size={14} className="text-gray-400" /> Financial Goal
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['Wealth Creation', 'Retirement', 'Tax Saving', 'Emergency Fund', 'Education', 'Home Purchase'].map((opt) => (
                <button key={opt} type="button" onClick={() => setGoal(opt)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border transition-all duration-200 ${
                    goal === opt
                      ? 'bg-finai-teal text-white border-finai-teal shadow-md shadow-finai-teal/20'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-finai-teal/40 hover:text-finai-teal'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-gradient-to-r from-finai-teal to-cyan-500 text-white font-bold py-2.5 px-6 rounded-xl shadow-md shadow-finai-teal/20 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-sm flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={16} />
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Financial Summary Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-50 max-w-4xl">
        <h3 className="text-gray-800 font-bold mb-6">Financial Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Monthly Income</div>
            <div className="text-2xl font-bold font-mono">₹{userIncome.toLocaleString()}</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Monthly Expenses</div>
            <div className="text-2xl font-bold font-mono text-red-500">₹{totalExpenses.toLocaleString()}</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Monthly Savings</div>
            <div className={`text-2xl font-bold font-mono ${savings >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              ₹{savings.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl">
            <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider font-semibold">Savings Rate</div>
            <div className={`text-2xl font-bold font-mono ${savingsRate >= 20 ? 'text-green-500' : savingsRate >= 0 ? 'text-yellow-500' : 'text-red-500'}`}>
              {savingsRate.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
