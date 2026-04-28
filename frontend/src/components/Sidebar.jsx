import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfileImageUrl } from '../services/api';
import {
  LayoutDashboard,
  Wallet,
  Clock,
  UtensilsCrossed,
  CheckSquare,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/expenses', label: 'Expenses', icon: Wallet },
  { path: '/time-tracker', label: 'Time Tracker', icon: Clock },
  { path: '/meals', label: 'Meals', icon: UtensilsCrossed },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/analysis', label: 'Analysis', icon: BarChart3 },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const profileImgUrl = getProfileImageUrl(user?.profile_image);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      /* ignore */
    }
  };

  return (
    <aside
      className="fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out"
      style={{
        width: collapsed ? '80px' : '270px',
        padding: '12px',
      }}
    >
      {/* Inner container — the dark rounded card */}
      <div
        className="flex flex-col h-full overflow-hidden transition-all duration-300"
        style={{
          background: 'linear-gradient(180deg, #1a1f37 0%, #141729 100%)',
          borderRadius: '24px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* Profile Section */}
        <div
          className="flex flex-col items-center pt-6 pb-4 px-3 border-b transition-all duration-300"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          {/* Profile Image */}
          <div
            className="rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 transition-all duration-300"
            style={{
              width: collapsed ? '42px' : '72px',
              height: collapsed ? '42px' : '72px',
              border: '3px solid rgba(99, 102, 241, 0.5)',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)',
              background: profileImgUrl ? 'transparent' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            }}
          >
            {profileImgUrl ? (
              <img
                src={profileImgUrl}
                alt={user?.username}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={collapsed ? 20 : 30} className="text-white" />
            )}
          </div>

          {/* Name & greeting */}
          {!collapsed && (
            <div className="mt-3 text-center animate-fade-in">
              <p className="text-xs text-indigo-300 font-medium">Hello 👋</p>
              <p className="text-white text-sm font-semibold mt-0.5 capitalize">
                {user?.username}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 rounded-xl transition-all duration-200 group"
                style={{
                  padding: collapsed ? '10px' : '10px 14px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  background: isActive
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'transparent',
                  color: isActive ? '#ffffff' : 'rgba(255,255,255,0.5)',
                  fontWeight: isActive ? 600 : 400,
                  boxShadow: isActive ? '0 4px 15px rgba(99,102,241,0.3)' : 'none',
                }}
              >
                <Icon
                  size={20}
                  className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                />
                {!collapsed && (
                  <span className="text-sm whitespace-nowrap">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom: Logout + Collapse */}
        <div
          className="px-3 pb-3 pt-2 border-t space-y-1"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full rounded-xl transition-all duration-200 cursor-pointer group"
            style={{
              padding: collapsed ? '10px' : '10px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              color: 'rgba(239, 68, 68, 0.7)',
              background: 'transparent',
              border: 'none',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
            }}
          >
            <LogOut size={20} className="flex-shrink-0 group-hover:scale-110 transition-transform" />
            {!collapsed && <span>Logout</span>}
          </button>

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center justify-center w-full h-9 rounded-xl transition-all duration-200 cursor-pointer"
            style={{
              color: 'rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.03)',
              border: 'none',
            }}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
