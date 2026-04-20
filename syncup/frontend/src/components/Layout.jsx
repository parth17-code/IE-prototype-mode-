import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, BarChart2, Settings,
  LogOut, Menu, X, Zap, Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks',     icon: CheckSquare,     label: 'Tasks' },
  { to: '/analytics', icon: BarChart2,       label: 'Analytics' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
];

const ENERGY_COLORS = {
  morning:   { bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-400',  label: '☀️ Morning Peak' },
  afternoon: { bg: 'bg-sky-100',    text: 'text-sky-700',    dot: 'bg-sky-400',    label: '🌤 Afternoon Peak' },
  night:     { bg: 'bg-violet-100', text: 'text-violet-700', dot: 'bg-violet-400', label: '🌙 Night Peak' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const energy = ENERGY_COLORS[user?.energyPreference] || ENERGY_COLORS.morning;

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = ({ mobile = false }) => (
    <aside className={`
      flex flex-col h-full bg-white border-r border-gray-100
      ${mobile ? 'w-full' : 'w-60'}
    `}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-100">
        <div className="w-8 h-8 rounded-xl bg-ink-600 flex items-center justify-center shadow-glow-sm flex-shrink-0">
          <Zap size={16} className="text-white fill-white" />
        </div>
        <span className="font-display font-bold text-xl text-gray-900 tracking-tight">SyncUp</span>
        {mobile && (
          <button onClick={() => setMobileOpen(false)} className="ml-auto btn-ghost p-1">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Energy badge */}
      <div className="px-4 pt-4">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${energy.bg}`}>
          <span className={`w-2 h-2 rounded-full ${energy.dot} flex-shrink-0`} />
          <span className={`text-xs font-medium font-body ${energy.text}`}>{energy.label}</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pt-4 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium font-body transition-all duration-150
               ${isActive
                 ? 'bg-ink-50 text-ink-600 shadow-glow-sm border border-ink-100'
                 : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-gray-50 transition-colors">
          <div className="w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center flex-shrink-0">
            <span className="text-ink-600 font-display font-bold text-sm">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate font-body">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate font-body">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 h-full animate-slide-in">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
          <button onClick={() => setMobileOpen(true)} className="btn-ghost p-1.5">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-ink-600 fill-ink-600" />
            <span className="font-display font-bold text-lg text-gray-900">SyncUp</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
