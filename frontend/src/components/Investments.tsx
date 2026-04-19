import React, { useState } from 'react';
import { Target, Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '../context/AuthContext';

const Investments: React.FC = () => {
  const { user } = useAuth();
  const [age, setAge] = useState<string>(user?.age ? String(user.age) : '28');
  const [income, setIncome] = useState<string>(user?.income ? String(user.income) : '75000');
  const [risk, setRisk] = useState<string>(user?.risk || 'Medium — Balanced growth');
  const [goal, setGoal] = useState<string>(user?.goal || 'Build wealth for retirement');

  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getRecommendation = async () => {
    setLoading(true);
    setAiInsight(null);
    try {
      const response = await fetch('http://localhost:8000/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ age, income, risk, goal })
      });
      const data = await response.json();
      setAiInsight(data.insight);
    } catch {
      setAiInsight("⚠️ Unable to generate recommendation at this moment. Please make sure the backend server is running on `http://localhost:8000`.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-50 max-w-2xl">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-finai-teal"><Target size={24} /></span>
          Your Financial Profile
        </h2>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
            <input 
              type="text" 
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal text-gray-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Income (₹)</label>
            <input 
              type="text" 
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal text-gray-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Risk Tolerance</label>
            <select 
              value={risk}
              onChange={(e) => setRisk(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal text-gray-700 appearance-none"
            >
              <option>Low — Capital Protection</option>
              <option>Medium — Balanced growth</option>
              <option>High — Aggressive returns</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Financial Goal</label>
            <input 
              type="text" 
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finai-teal/20 focus:border-finai-teal text-gray-700"
            />
          </div>

          <button 
            onClick={getRecommendation}
            disabled={loading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 mt-4 shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generating AI Recommendation...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Get AI Recommendation
              </>
            )}
          </button>
        </div>
      </div>

      {/* AI Response Section — rendered outside the form card for full width */}
      {loading && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-50 flex flex-col items-center justify-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-finai-teal/20 border-t-finai-teal animate-spin"></div>
          </div>
          <p className="text-gray-500 text-sm font-medium animate-pulse">FinAI is analyzing your financial profile...</p>
        </div>
      )}

      {aiInsight && !loading && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
          <div className="bg-gradient-to-r from-finai-teal to-cyan-500 px-6 py-4 flex items-center gap-3">
            <Sparkles size={20} className="text-white" />
            <h3 className="text-white font-bold text-lg">AI Recommendation</h3>
          </div>
          <div className="p-6 ai-markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {aiInsight}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

export default Investments;
