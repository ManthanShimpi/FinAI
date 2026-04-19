import React, { useState, useEffect, useRef } from 'react';
import { Filter, Plus, Upload, X, Trash2, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';

interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  mode: string;
  amount: number;
  type?: string;
}

interface Stat {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

const Expenses: React.FC = () => {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: 'Other',
    mode: 'UPI',
    date: new Date().toISOString().split('T')[0],
    type: 'expense'
  });

  const fetchExpenses = async () => {
    try {
      const [txRes, statsRes] = await Promise.all([
        fetch('http://localhost:8000/api/expenses', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:8000/api/expense-stats', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const txData = await txRes.json();
      const statsData = await statsRes.json();
      setTransactions(txData.expenses || []);
      setStats(statsData.stats || []);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:8000/api/expenses/csv', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully imported ${data.imported} expenses.`);
        fetchExpenses();
      } else {
        alert('Error importing CSV.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          amount: parseFloat(formData.amount),
          description: formData.description,
          category: formData.category,
          mode: formData.mode,
          date: formData.date,
          type: formData.type
        }),
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({
          amount: '',
          description: '',
          category: formData.type === 'expense' ? 'Other' : 'Salary',
          mode: 'UPI',
          date: new Date().toISOString().split('T')[0],
          type: formData.type
        });
        fetchExpenses();
      }
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/expenses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        fetchExpenses();
      } else {
        console.error('Failed to delete expense');
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("Are you absolutely sure you want to DELETE ALL expenses? This cannot be undone.")) {
      try {
        const res = await fetch(`http://localhost:8000/api/expenses/clear/all`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          fetchExpenses();
        } else {
          alert('Failed to clear expenses');
        }
      } catch (error) {
        console.error('Error clearing database:', error);
      }
    }
  };

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('food')) return { icon: '🍴', color: 'text-green-500' };
    if (cat.includes('travel')) return { icon: '✈️', color: 'text-blue-500' };
    if (cat.includes('shop')) return { icon: '🛍️', color: 'text-yellow-500' };
    if (cat.includes('bill')) return { icon: '⚡', color: 'text-purple-500' };
    if (cat.includes('entertainment')) return { icon: '🎬', color: 'text-red-500' };
    if (cat.includes('health')) return { icon: '🏥', color: 'text-rose-500' };
    if (cat.includes('income')) return { icon: '💰', color: 'text-emerald-500' };
    return { icon: '📄', color: 'text-gray-500' };
  };

  return (
    <div className="space-y-6 relative">
      {/* Category Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {loading ? (
          <div className="col-span-full py-8 text-center text-gray-500">Loading stats...</div>
        ) : stats.length === 0 ? (
          <div className="col-span-full py-8 text-center text-gray-500">No expenses found in Cloud Database. Add some to see stats!</div>
        ) : (
          stats.map(stat => {
            const { icon, color } = getCategoryIcon(stat.category);
            return (
              <div key={stat.category} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-50 flex flex-col items-center gap-2">
                <span className={clsx("text-2xl", color)}>{icon}</span>
                <span className="text-sm text-gray-500 font-medium whitespace-nowrap overflow-hidden text-ellipsis w-full text-center">{stat.category}</span>
                <span className="text-xl font-bold font-mono text-finai-dark">₹{stat.total.toLocaleString()}</span>
              </div>
            );
          })
        )}
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-50 p-6 flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* Filters & Actions */}
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100 transition">
              <Filter size={16} />
              All Categories 
              <span className="ml-2">▼</span>
            </button>
            <button 
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-sm font-medium flex items-center gap-2 transition"
              title="Delete all transactions (including CSV imports)"
            >
              <AlertTriangle size={16} />
              Wipe Database / Delete CSV
            </button>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleCSVUpload}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 transition border border-gray-200"
            >
              <Upload size={16} />
              {isUploading ? 'Importing...' : 'Import CSV'}
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-finai-teal text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md shadow-finai-teal/20 hover:opacity-90 transition"
            >
              <Plus size={16} />
              Add Transaction
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500 text-sm">
                <th className="pb-4 font-medium pl-2 w-32">Date</th>
                <th className="pb-4 font-medium">Description</th>
                <th className="pb-4 font-medium">Category</th>
                <th className="pb-4 font-medium">Mode</th>
                <th className="pb-4 font-medium text-right">Amount</th>
                <th className="pb-4 font-medium w-12 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">Loading Cloud Data...</td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500 border-b border-gray-50">No transactions recorded yet.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition group">
                    <td className="py-4 pl-2 text-gray-500 font-mono text-xs">{tx.date}</td>
                    <td className="py-4 font-medium text-gray-800">{tx.description}</td>
                    <td className="py-4">
                      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 text-gray-500">{tx.mode}</td>
                    <td className={clsx("py-4 text-right font-mono font-bold whitespace-nowrap", (tx.type === 'income' || tx.category === 'Salary' || tx.category === 'Income') ? "text-emerald-500" : "text-gray-800")}>
                      {(tx.type === 'income' || tx.category === 'Salary' || tx.category === 'Income') ? '+' : '-'}₹{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-4 text-center">
                      <button 
                        onClick={() => handleDeleteExpense(tx.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-md transition opacity-0 group-hover:opacity-100"
                        title="Delete record"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 m-4">
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">Add Transaction <span className="text-xs bg-finai-mint text-finai-teal px-2 py-1 rounded-full">MongoDB</span></h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition p-1 rounded-md hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddExpense} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
                <div className="flex gap-4 mb-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" value="expense" checked={formData.type === 'expense'} onChange={() => setFormData({...formData, type: 'expense', category: 'Other'})} className="accent-finai-teal" />
                    <span className="text-sm text-gray-800">Expense</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" value="income" checked={formData.type === 'income'} onChange={() => setFormData({...formData, type: 'income', category: 'Salary'})} className="accent-finai-teal" />
                    <span className="text-sm text-gray-800">Income</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-finai-teal focus:ring-1 focus:ring-finai-teal text-gray-800 placeholder-gray-400"
                  placeholder="e.g. 500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input 
                  type="text" 
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-finai-teal focus:ring-1 focus:ring-finai-teal text-gray-800 placeholder-gray-400"
                  placeholder="e.g. Swiggy order"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-finai-teal focus:ring-1 focus:ring-finai-teal text-gray-800 bg-white"
                  >
                    {formData.type === 'expense' ? (
                      <>
                        <option value="Food">Food</option>
                        <option value="Travel">Travel</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Bills">Bills</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Health">Health</option>
                        <option value="Other">Other</option>
                      </>
                    ) : (
                      <>
                        <option value="Salary">Salary</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Investments">Investments</option>
                        <option value="Other Income">Other Income</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                  <select 
                    value={formData.mode}
                    onChange={(e) => setFormData({...formData, mode: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-finai-teal focus:ring-1 focus:ring-finai-teal text-gray-800 bg-white"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Net Banking">Net Banking</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input 
                  type="date" 
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-finai-teal focus:ring-1 focus:ring-finai-teal text-gray-800"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-finai-teal text-white text-sm font-bold rounded-lg shadow-md hover:bg-teal-600 transition"
                >
                  Push to Cloud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
