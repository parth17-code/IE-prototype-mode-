import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Loader2, Eye, EyeOff } from 'lucide-react';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ENERGY_OPTIONS = [
  {
    value: 'morning',
    emoji: '☀️',
    label: 'Morning Person',
    desc: 'I\'m most focused 6am–12pm',
    bg: 'from-amber-50 to-orange-50',
    border: 'border-amber-300',
    text: 'text-amber-700',
  },
  {
    value: 'afternoon',
    emoji: '🌤',
    label: 'Afternoon Peak',
    desc: 'Best focus from 12pm–6pm',
    bg: 'from-sky-50 to-blue-50',
    border: 'border-sky-300',
    text: 'text-sky-700',
  },
  {
    value: 'night',
    emoji: '🌙',
    label: 'Night Owl',
    desc: 'I come alive after 6pm',
    bg: 'from-violet-50 to-purple-50',
    border: 'border-violet-300',
    text: 'text-violet-700',
  },
];

export default function Register() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm]       = useState({ name: '', email: '', password: '', energyPreference: 'morning' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data.token, data.user);
      toast.success(`Welcome to SyncUp, ${data.user.name}! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-surface-50">
      <div className="w-full max-w-lg animate-fade-up">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-ink-600 flex items-center justify-center shadow-glow-sm">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <span className="font-display font-bold text-2xl text-gray-900">SyncUp</span>
        </div>

        <div className="card shadow-lg border-gray-100">
          <h1 className="font-display font-bold text-2xl text-gray-900 mb-1">Create your account</h1>
          <p className="text-gray-500 font-body text-sm mb-6">Get started with your smart study planner</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  placeholder="Alex Johnson"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  required minLength={2}
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@uni.edu"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  required minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* ── Energy Preference — Core USP ── */}
            <div>
              <label className="label">When are you most focused? ⚡</label>
              <p className="text-xs text-gray-400 font-body mb-3">
                This powers our scheduling engine — high-difficulty tasks go to your peak time.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ENERGY_OPTIONS.map(({ value, emoji, label, desc, bg, border, text }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set('energyPreference', value)}
                    className={`
                      flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 text-center transition-all duration-150
                      bg-gradient-to-b ${bg}
                      ${form.energyPreference === value
                        ? `${border} shadow-sm scale-[1.02]`
                        : 'border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300'}
                    `}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className={`text-xs font-display font-semibold ${form.energyPreference === value ? text : 'text-gray-600'}`}>
                      {label}
                    </span>
                    <span className="text-[10px] text-gray-400 font-body leading-tight">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading && <Loader2 size={17} className="animate-spin" />}
              Create Account
            </button>
          </form>

          <p className="text-sm text-gray-500 font-body text-center mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-ink-600 font-medium hover:text-ink-700 transition-colors">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
