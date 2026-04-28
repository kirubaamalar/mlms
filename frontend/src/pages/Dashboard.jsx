import { useState, useEffect } from 'react';
import { getDashboard } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import {
  Wallet,
  TrendingDown,
  PiggyBank,
  Briefcase,
  BookOpen,
  Dumbbell,
  CheckCircle2,
  Sun,
  CloudSun,
  Moon,
  Target,
  DollarSign,
} from 'lucide-react';

export default function Dashboard() {
  const { user, updateBudget } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [budgetInput, setBudgetInput] = useState('');
  const [showBudget, setShowBudget] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await getDashboard();
      setData(res.data);
      setBudgetInput(res.data.budget || '');
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBudgetSave = async () => {
    try {
      await updateBudget(parseFloat(budgetInput) || 0);
      setShowBudget(false);
      loadDashboard();
    } catch (err) {
      console.error('Failed to save budget', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const budgetPercent = data?.budget > 0 ? Math.min(((data.monthly_expense / data.budget) * 100), 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {user?.username} 👋
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Here's your life overview for today
          </p>
        </div>
        <button onClick={() => setShowBudget(!showBudget)} className="btn-primary flex items-center gap-2">
          <DollarSign size={16} />
          Set Budget
        </button>
      </div>

      {/* Budget Modal */}
      {showBudget && (
        <div className="glass-card p-5 flex items-center gap-4">
          <label className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
            Monthly Budget (₹):
          </label>
          <input
            type="number"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            className="flex-1"
            placeholder="Enter monthly budget"
          />
          <button onClick={handleBudgetSave} className="btn-primary">Save</button>
          <button onClick={() => setShowBudget(false)} className="btn-danger">Cancel</button>
        </div>
      )}

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card title="Today's Expense" value={`₹${data?.today_expense?.toFixed(2) || '0.00'}`} icon={Wallet} color="#6366f1" />
        <Card title="Monthly Expense" value={`₹${data?.monthly_expense?.toFixed(2) || '0.00'}`} icon={TrendingDown} color="#f59e0b" />
        <Card title="Remaining Balance" value={`₹${data?.remaining_balance?.toFixed(2) || '0.00'}`}
          icon={PiggyBank}
          color={data?.remaining_balance >= 0 ? '#10b981' : '#ef4444'}
          subtitle={data?.budget > 0 ? `Budget: ₹${data.budget.toFixed(2)}` : 'No budget set'}
        />
        <Card title="Budget Used" icon={Target} color="#8b5cf6">
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: 'var(--text-muted)' }}>{budgetPercent.toFixed(1)}%</span>
              <span style={{ color: 'var(--text-muted)' }}>₹{data?.budget?.toFixed(2) || '0'}</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${budgetPercent}%`,
                  background: budgetPercent > 80
                    ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                    : budgetPercent > 50
                      ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                      : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Time & Tasks Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Time Tracking */}
        <div className="glass-card p-5 flex flex-col h-full">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
            Today's Time
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Work', hours: data?.time?.work || 0, icon: Briefcase, color: '#6366f1' },
              { label: 'Study', hours: data?.time?.study || 0, icon: BookOpen, color: '#3b82f6' },
              { label: 'Gym', hours: data?.time?.gym || 0, icon: Dumbbell, color: '#10b981' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${item.color}15`, color: item.color }}>
                  <item.icon size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.hours}h</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${Math.min((item.hours / 8) * 100, 100)}%`, background: item.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks */}
        <div className="glass-card p-5 flex flex-col h-full justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
            Task Completion
          </h3>
          <div className="flex items-center justify-center py-4">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" style={{ stroke: 'var(--border-color)' }} />
                <circle
                  cx="60" cy="60" r="50" fill="none" strokeWidth="10"
                  strokeLinecap="round"
                  stroke="#6366f1"
                  strokeDasharray={`${(data?.tasks?.completion || 0) * 3.14} 314`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {data?.tasks?.completion || 0}%
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {data?.tasks?.done || 0}/{data?.tasks?.total || 0}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mt-2">
            <CheckCircle2 size={14} style={{ color: '#10b981' }} />
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {data?.tasks?.done || 0} of {data?.tasks?.total || 0} tasks completed
            </span>
          </div>
        </div>
      </div>

      {/* Meal Status */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Meal Status
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { label: 'Morning', status: data?.meals?.morning, icon: Sun, color: '#f59e0b' },
            { label: 'Afternoon', status: data?.meals?.afternoon, icon: CloudSun, color: '#3b82f6' },
            { label: 'Night', status: data?.meals?.night, icon: Moon, color: '#8b5cf6' },
          ].map((meal) => (
            <div
              key={meal.label}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all h-full"
              style={{
                background: meal.status ? `${meal.color}10` : 'var(--bg-primary)',
                border: `1px solid ${meal.status ? meal.color + '30' : 'var(--border-color)'}`,
              }}
            >
              <meal.icon size={24} style={{ color: meal.status ? meal.color : 'var(--text-muted)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{meal.label}</span>
              <span
                className="text-lg font-bold"
                style={{ color: meal.status ? '#10b981' : '#ef4444' }}
              >
                {meal.status ? '✔' : '✘'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
