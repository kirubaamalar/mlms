import { useState, useEffect } from 'react';
import { getMonthlyAnalysis, exportPDF } from '../services/api';
import Card from '../components/Card';
import {
  BarChart3,
  Wallet,
  PiggyBank,
  Target,
  TrendingUp,
  Calendar,
  Download,
  Award,
  Zap,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b'];

export default function Analysis() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    try {
      const res = await getMonthlyAnalysis();
      setData(res.data);
    } catch (err) {
      console.error('Failed to load analysis', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setDownloading(true);
    try {
      const res = await exportPDF();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `MLMS_Report_${new Date().toLocaleDateString('en', { month: 'long', year: 'numeric' })}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export PDF', err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Average';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Monthly Analysis 📈
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {new Date().toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={downloading}
          className="btn-primary flex items-center gap-2"
        >
          <Download size={16} />
          {downloading ? 'Downloading...' : 'Export PDF'}
        </button>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-[5px]">
        {/* Productivity Score */}
        <div className="glass-card p-6 flex flex-col h-full items-center justify-center text-center">
          <div className="relative w-28 h-28 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" style={{ stroke: 'var(--border-color)' }} />
              <circle
                cx="60" cy="60" r="50" fill="none" strokeWidth="10"
                strokeLinecap="round"
                stroke={getScoreColor(data?.productivity_score || 0)}
                strokeDasharray={`${((data?.productivity_score || 0) / 100) * 314} 314`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Award size={20} style={{ color: getScoreColor(data?.productivity_score || 0) }} />
              <span className="text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                {data?.productivity_score || 0}
              </span>
            </div>
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Productivity Score</h3>
          <p className="text-xs mt-1" style={{ color: getScoreColor(data?.productivity_score || 0) }}>
            {getScoreLabel(data?.productivity_score || 0)}
          </p>
        </div>

        {/* Consistency */}
        <div className="glass-card p-6 flex flex-col h-full items-center justify-center text-center">
          <div className="relative w-28 h-28 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" style={{ stroke: 'var(--border-color)' }} />
              <circle
                cx="60" cy="60" r="50" fill="none" strokeWidth="10"
                strokeLinecap="round"
                stroke="#3b82f6"
                strokeDasharray={`${((data?.consistency || 0) / 100) * 314} 314`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Zap size={20} style={{ color: '#3b82f6' }} />
              <span className="text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                {data?.consistency || 0}%
              </span>
            </div>
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Consistency</h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {data?.days_tracked || 0} days tracked
          </p>
        </div>

        {/* Tasks Rate */}
        <div className="glass-card p-6 flex flex-col h-full items-center justify-center text-center">
          <div className="relative w-28 h-28 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" style={{ stroke: 'var(--border-color)' }} />
              <circle
                cx="60" cy="60" r="50" fill="none" strokeWidth="10"
                strokeLinecap="round"
                stroke="#10b981"
                strokeDasharray={`${((data?.tasks?.rate || 0) / 100) * 314} 314`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Target size={20} style={{ color: '#10b981' }} />
              <span className="text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                {data?.tasks?.rate || 0}%
              </span>
            </div>
          </div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Task Completion</h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {data?.tasks?.done || 0} / {data?.tasks?.total || 0} tasks
          </p>
        </div>
      </div>

      {/* Financial & Category Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 p-[5px]">
        {/* Financial Summary */}
        <div className="flex flex-col gap-5 h-full">
          <Card title="Total Expense" value={`₹${data?.total_expense?.toFixed(2) || '0.00'}`} icon={Wallet} color="#ef4444" />
          <Card
            title="Remaining Balance"
            value={`₹${data?.remaining_balance?.toFixed(2) || '0.00'}`}
            icon={PiggyBank}
            color={data?.remaining_balance >= 0 ? '#10b981' : '#ef4444'}
            subtitle={`Budget: ₹${data?.budget?.toFixed(2) || '0.00'}`}
          />
          <Card title="Productive Hours" value={`${data?.time?.productive_hours || 0}h`} icon={TrendingUp} color="#6366f1"
            subtitle={`Work: ${data?.time?.work || 0}h · Study: ${data?.time?.study || 0}h · Gym: ${data?.time?.gym || 0}h`}
          />
          <Card title="Meals Logged" value={data?.meals_logged || 0} icon={Calendar} color="#f59e0b"
            subtitle="Meals tracked this month"
          />
        </div>

        {/* Category Breakdown Pie */}
        <div className="glass-card p-5 flex flex-col h-full">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
            Expense Breakdown
          </h3>
          {data?.category_breakdown?.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data.category_breakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    innerRadius={60}
                    paddingAngle={4}
                  >
                    {data.category_breakdown.map((_, i) => (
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
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                {data.category_breakdown.map((cat, i) => (
                  <div key={cat.category} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cat.category}: ₹{cat.total.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-60 text-sm" style={{ color: 'var(--text-muted)' }}>
              No expense data this month
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
