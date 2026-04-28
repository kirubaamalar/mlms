import { useState, useEffect } from 'react';
import { saveMeals, getTodayMeals } from '../services/api';
import { Sun, CloudSun, Moon, Save, UtensilsCrossed } from 'lucide-react';

export default function Meals() {
  const [morning, setMorning] = useState(false);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadMeals();
  }, []);

  const loadMeals = async () => {
    try {
      const res = await getTodayMeals();
      setMorning(res.data.morning);
      setAfternoon(res.data.afternoon);
      setNight(res.data.night);
    } catch (err) {
      console.error('Failed to load meals', err);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await saveMeals({
        morning,
        afternoon,
        night,
        date: new Date().toISOString().split('T')[0],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save meals', err);
    } finally {
      setLoading(false);
    }
  };

  const meals = [
    {
      label: 'Morning',
      subtitle: 'Breakfast',
      time: '7:00 AM - 10:00 AM',
      icon: Sun,
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
      active: morning,
      toggle: () => setMorning(!morning),
    },
    {
      label: 'Afternoon',
      subtitle: 'Lunch',
      time: '12:00 PM - 3:00 PM',
      icon: CloudSun,
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
      active: afternoon,
      toggle: () => setAfternoon(!afternoon),
    },
    {
      label: 'Night',
      subtitle: 'Dinner',
      time: '7:00 PM - 10:00 PM',
      icon: Moon,
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #a78bfa, #8b5cf6)',
      active: night,
      toggle: () => setNight(!night),
    },
  ];

  const completedCount = [morning, afternoon, night].filter(Boolean).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Meal Tracker 🥗
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Track your daily meals
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="text-sm font-medium animate-fade-in" style={{ color: '#10b981' }}>
              ✓ Saved!
            </span>
          )}
          <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
            <Save size={16} />
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <UtensilsCrossed size={18} style={{ color: '#6366f1' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Today's Progress
            </span>
          </div>
          <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {completedCount}/3 meals
          </span>
        </div>
        <div className="progress-bar" style={{ height: '12px' }}>
          <div
            className="progress-bar-fill"
            style={{
              width: `${(completedCount / 3) * 100}%`,
              background: completedCount === 3
                ? 'linear-gradient(90deg, #10b981, #059669)'
                : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
            }}
          />
        </div>
      </div>

      {/* Meal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {meals.map((meal) => (
          <div
            key={meal.label}
            onClick={meal.toggle}
            className="glass-card p-6 flex flex-col h-full cursor-pointer transition-all duration-300 select-none"
            style={{
              border: meal.active ? `2px solid ${meal.color}` : '2px solid transparent',
              transform: meal.active ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300"
              style={{
                background: meal.active ? meal.gradient : 'var(--bg-primary)',
                boxShadow: meal.active ? `0 8px 25px ${meal.color}40` : 'none',
              }}
            >
              <meal.icon size={28} style={{ color: meal.active ? 'white' : 'var(--text-muted)' }} />
            </div>

            {/* Label */}
            <h3 className="text-center text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {meal.label}
            </h3>
            <p className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              {meal.subtitle}
            </p>
            <p className="text-center text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {meal.time}
            </p>

            {/* Status */}
            <div className="flex justify-center mt-4">
              <div
                className={`toggle-switch ${meal.active ? 'active' : ''}`}
                role="checkbox"
                aria-checked={meal.active}
              />
            </div>

            <p
              className="text-center text-sm font-medium mt-3"
              style={{ color: meal.active ? '#10b981' : 'var(--text-muted)' }}
            >
              {meal.active ? '✓ Completed' : 'Not yet'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
