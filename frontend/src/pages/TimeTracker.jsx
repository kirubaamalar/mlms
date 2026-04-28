import { useState, useEffect } from 'react';
import { addTimeLog, getTodayTime, getWeeklyTime } from '../services/api';
import Card from '../components/Card';
import { Clock, Briefcase, BookOpen, Dumbbell, Coffee, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function TimeTracker() {
  const [work, setWork] = useState('');
  const [study, setStudy] = useState('');
  const [gym, setGym] = useState('');
  const [other, setOther] = useState('');
  const [today, setToday] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [todayRes, weeklyRes] = await Promise.all([
        getTodayTime(),
        getWeeklyTime(),
      ]);
      setToday(todayRes.data);
      setWeekly(weeklyRes.data);
      setWork(todayRes.data.work || '');
      setStudy(todayRes.data.study || '');
      setGym(todayRes.data.gym || '');
      setOther(todayRes.data.other || '');
    } catch (err) {
      console.error('Failed to load time data', err);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addTimeLog({
        work: parseFloat(work) || 0,
        study: parseFloat(study) || 0,
        gym: parseFloat(gym) || 0,
        other: parseFloat(other) || 0,
        date: new Date().toISOString().split('T')[0],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      loadData();
    } catch (err) {
      console.error('Failed to save time', err);
    } finally {
      setLoading(false);
    }
  };

  const totalToday = (parseFloat(work) || 0) + (parseFloat(study) || 0) + (parseFloat(gym) || 0) + (parseFloat(other) || 0);

  const fields = [
    { label: 'Work', value: work, set: setWork, icon: Briefcase, color: '#6366f1' },
    { label: 'Study', value: study, set: setStudy, icon: BookOpen, color: '#3b82f6' },
    { label: 'Gym', value: gym, set: setGym, icon: Dumbbell, color: '#10b981' },
    { label: 'Other', value: other, set: setOther, icon: Coffee, color: '#f59e0b' },
  ];

  const weeklyFormatted = weekly.map((d) => ({
    ...d,
    day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
        Time Tracker ⏱️
      </h2>

      {/* Input Form */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Log Today's Hours
        </h3>
        <form onSubmit={handleSave}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            {fields.map((f) => (
              <div key={f.label}>
                <label className="flex items-center gap-2 text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <f.icon size={14} style={{ color: f.color }} />
                  {f.label} (hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  placeholder="0"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              <Save size={16} />
              {loading ? 'Saving...' : 'Save Time Log'}
            </button>
            {saved && (
              <span className="text-sm font-medium animate-fade-in" style={{ color: '#10b981' }}>
                ✓ Saved successfully!
              </span>
            )}
            <span className="ml-auto text-sm" style={{ color: 'var(--text-muted)' }}>
              Total: <strong style={{ color: 'var(--text-primary)' }}>{totalToday}h</strong>
            </span>
          </div>
        </form>
      </div>

      {/* Today's Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {fields.map((f) => (
          <Card
            key={f.label}
            title={f.label}
            value={`${parseFloat(f.value) || 0}h`}
            icon={f.icon}
            color={f.color}
          >
            <div className="progress-bar mt-2">
              <div
                className="progress-bar-fill"
                style={{ width: `${Math.min(((parseFloat(f.value) || 0) / 8) * 100, 100)}%`, background: f.color }}
              />
            </div>
          </Card>
        ))}
      </div>

      {/* Weekly Chart */}
      <div className="glass-card p-5 flex flex-col h-full">
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Weekly Overview
        </h3>
        {weeklyFormatted.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyFormatted}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  color: 'var(--text-primary)',
                }}
                formatter={(v) => [`${v}h`]}
              />
              <Legend />
              <Bar dataKey="work" name="Work" fill="#6366f1" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="study" name="Study" fill="#3b82f6" radius={[0, 0, 0, 0]} stackId="a" />
              <Bar dataKey="gym" name="Gym" fill="#10b981" radius={[0, 0, 0, 0]} stackId="a" />
              <Bar dataKey="other" name="Other" fill="#f59e0b" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-60 text-sm" style={{ color: 'var(--text-muted)' }}>
            No data for this week yet
          </div>
        )}
      </div>
    </div>
  );
}
