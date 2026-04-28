import { useState, useEffect } from 'react';
import { addExpense, getTodayExpenses, getCategorySummary, getDailySummary, deleteExpense } from '../services/api';
import Card from '../components/Card';
import { Wallet, Plus, Trash2, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'];
const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b'];

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [todayRes, catRes, dailyRes] = await Promise.all([
        getTodayExpenses(),
        getCategorySummary(),
        getDailySummary(),
      ]);
      setExpenses(todayRes.data);
      setCategoryData(catRes.data);
      setDailyData(dailyRes.data);
    } catch (err) {
      console.error('Failed to load expenses', err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    try {
      await addExpense({
        amount: parseFloat(amount),
        category,
        notes,
        date: new Date().toISOString().split('T')[0],
      });
      setAmount('');
      setNotes('');
      loadData();
    } catch (err) {
      console.error('Failed to add expense', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteExpense(id);
      loadData();
    } catch (err) {
      console.error('Failed to delete expense', err);
    }
  };

  const todayTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
        Expenses 💸
      </h2>

      {/* Add Expense Form */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Add Expense
        </h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes"
            />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              <Plus size={16} />
              {loading ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card title="Today's Total" value={`₹${todayTotal.toFixed(2)}`} icon={Wallet} color="#6366f1" subtitle={`${expenses.length} transactions`} />
        <Card title="Categories" value={categoryData.length} icon={TrendingUp} color="#8b5cf6" subtitle="Active categories this month" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Pie Chart */}
        <div className="glass-card p-5 flex flex-col h-full">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
            Category Breakdown
          </h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={4}
                  label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(v) => [`₹${v.toFixed(2)}`, 'Amount']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-60 text-sm" style={{ color: 'var(--text-muted)' }}>
              No data available
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div className="glass-card p-5 flex flex-col h-full">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
            Daily Spending
          </h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => new Date(d).getDate()}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(v) => [`₹${v.toFixed(2)}`, 'Total']}
                  labelFormatter={(l) => new Date(l).toLocaleDateString()}
                />
                <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-60 text-sm" style={{ color: 'var(--text-muted)' }}>
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Today's Expenses Table */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Today's Expenses
        </h3>
        {expenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Amount', 'Category', 'Notes', 'Action'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider py-3 px-4" style={{ color: 'var(--text-muted)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className="transition-colors"
                    style={{ borderBottom: '1px solid var(--border-color)' }}
                  >
                    <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>₹{exp.amount.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-medium"
                        style={{ background: '#6366f115', color: '#6366f1' }}
                      >
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm" style={{ color: 'var(--text-secondary)' }}>{exp.notes || '—'}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleDelete(exp.id)}
                        className="p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-red-50"
                        style={{ color: '#ef4444' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
            No expenses today. Add your first one above! 💰
          </div>
        )}
      </div>
    </div>
  );
}
