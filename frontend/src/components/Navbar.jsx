import { useAuth } from '../context/AuthContext';
import { getProfileImageUrl } from '../services/api';
import { Moon, Sun, Bell, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { checkNotifications } from '../services/api';

export default function Navbar({ sidebarWidth }) {
  const { user, darkMode, toggleDarkMode } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);

  const profileImgUrl = getProfileImageUrl(user?.profile_image);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await checkNotifications();
      setNotifications(res.data.messages || []);
    } catch {
      /* ignore */
    }
  };

  return (
    <header
      className="fixed top-0 right-0 h-16 z-30 flex items-center justify-between px-6 transition-all duration-300"
      style={{
        left: `${sidebarWidth}px`,
        background: 'var(--bg-sidebar)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      {/* Title */}
      <div>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          My Life Management System
        </h1>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
          }}
          title="Toggle dark mode"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)',
            }}
            title="Notifications"
          >
            <Bell size={18} />
            {notifications.length > 0 && <span className="notification-dot" />}
          </button>

          {showNotif && (
            <div
              className="absolute right-0 top-12 w-72 rounded-xl p-3 space-y-2 animate-fade-in"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                boxShadow: '0 10px 40px var(--shadow-color)',
                zIndex: 50,
              }}
            >
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
                NOTIFICATIONS
              </p>
              {notifications.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>All caught up! ✨</p>
              ) : (
                notifications.map((msg, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 p-2 rounded-lg text-sm"
                    style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)' }}
                  >
                    <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#f59e0b' }} />
                    {msg}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-2 pl-3 border-l" style={{ borderColor: 'var(--border-color)' }}>
          <div
            className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0"
            style={{
              background: profileImgUrl ? 'transparent' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            }}
          >
            {profileImgUrl ? (
              <img src={profileImgUrl} alt={user?.username} className="w-full h-full object-cover" />
            ) : (
              <User size={16} className="text-white" />
            )}
          </div>
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {user?.username}
          </span>
        </div>
      </div>
    </header>
  );
}
