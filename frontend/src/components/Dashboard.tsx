import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Briefcase, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#f43f5e'];

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const userIncome = user?.income || 75000;
  const [pieData, setPieData] = useState<{ name: string, value: number, color: string }[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [extraIncome, setExtraIncome] = useState(0);

  const createdAt = new Date(user?.created_at || Date.now());
  const now = new Date();
  const monthsPassed = (now.getFullYear() - createdAt.getFullYear()) * 12 + (now.getMonth() - createdAt.getMonth());
  const totalAddedIncome = Math.max(0, monthsPassed) * userIncome;
  const currentTotalBalance = Math.max(0, (user?.total_balance || 0) + totalAddedIncome + extraIncome - totalExpenses);

  // Still using mock line data as backend doesn't provide historical monthly data yet
  const lineData = [
    { name: 'Jan', value: 27000 },
    { name: 'Feb', value: 31000 },
    { name: 'Mar', value: 26000 },
    { name: 'Apr', value: 34000 },
    { name: 'May', value: 28000 },
    { name: 'Jun', value: totalExpenses > 0 ? totalExpenses : 33000 },  // Dynamic last month
  ];

  const fetchDashboardData = async () => {
    setDataLoading(true);
    try {
      const statsRes = await fetch('http://localhost:8000/api/expense-stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const statsData = await statsRes.json();

      const newPieData = (statsData.stats || []).map((s: any, idx: number) => ({
        name: s.category,
        value: s.total,
        color: COLORS[idx % COLORS.length]
      }));

      setPieData(newPieData);
      setTotalExpenses(statsData.total || 0);
      setExtraIncome(statsData.total_income || 0);

      // Now fetch AI Insight with real data
      fetchInsight(newPieData);

    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
    } finally {
      setDataLoading(false);
    }
  };

  const fetchInsight = async (currentPieData: any[] = pieData) => {
    setInsightLoading(true);
    try {
      const expenses: Record<string, number> = {};
      currentPieData.forEach(item => { expenses[item.name] = item.value; });

      const response = await fetch('http://localhost:8000/api/dashboard-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ income: userIncome, expenses })
      });
      const data = await response.json();
      setAiInsight(data.insight);
    } catch {
      setAiInsight("Unable to fetch AI insights. Please ensure the backend is running.");
    } finally {
      setInsightLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="bg-finai-mint p-2 rounded-lg text-finai-teal">
              <Wallet size={20} />
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Total Balance</div>
            <div className="text-3xl font-bold">₹{currentTotalBalance.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="bg-red-50 p-2 rounded-lg text-red-500">
              <TrendingDown size={20} />
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Monthly Expenses</div>
            <div className="text-3xl font-bold">₹{totalExpenses.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="bg-finai-mint p-2 rounded-lg text-finai-teal">
              <PiggyBank size={20} />
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Monthly Income</div>
            <div className="text-3xl font-bold">₹{userIncome.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="bg-finai-mint p-2 rounded-lg text-finai-teal">
              <Briefcase size={20} />
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Investments</div>
            <div className="text-3xl font-bold">₹{user?.total_investment ? user.total_investment.toLocaleString() : '0'}</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6">
        {/* Doughnut Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50">
          <h3 className="font-semibold text-gray-800 mb-6">Expense Distribution</h3>
          {dataLoading ? (
            <div className="h-64 flex items-center justify-center text-gray-500">Loading data...</div>
          ) : pieData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-500">No expenses recorded yet.</div>
          ) : (
            <div className="flex items-center">
              <div className="w-1/2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-4 max-h-64 overflow-y-auto pr-2">
                {pieData.map(item => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                      <span className="text-gray-600 truncate max-w-[100px]" title={item.name}>{item.name}</span>
                    </div>
                    <span className="font-medium font-mono">₹{item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Line Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50">
          <h3 className="font-semibold text-gray-800 mb-6">Monthly Spending Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insight Banner */}
      <div className="bg-finai-mint rounded-2xl p-6 flex gap-4 items-start border border-finai-teal/20">
        <div className="bg-finai-teal p-3 rounded-xl text-white shrink-0">
          {/* Brain/AI icon */}
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" /><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" /></svg>
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-finai-dark text-lg mb-1">AI Insight</h4>
          {insightLoading ? (
            <div className="space-y-2">
              <div className="h-3 bg-finai-teal/10 rounded-full w-full animate-pulse"></div>
              <div className="h-3 bg-finai-teal/10 rounded-full w-4/5 animate-pulse"></div>
              <div className="h-3 bg-finai-teal/10 rounded-full w-3/5 animate-pulse"></div>
            </div>
          ) : (
            <p className="text-gray-600 text-sm leading-relaxed">
              {aiInsight || "Add some expenses to get personalized AI insights on your spending habits."}
            </p>
          )}
        </div>
        <button
          onClick={() => fetchInsight(pieData)}
          disabled={insightLoading || dataLoading}
          className="shrink-0 p-2 rounded-lg text-finai-teal hover:bg-finai-teal/10 transition disabled:opacity-50"
          title="Refresh insight"
        >
          <RefreshCw size={18} className={insightLoading ? 'animate-spin' : ''} />
        </button>
      </div>

    </div>
  );
};

export default Dashboard;
