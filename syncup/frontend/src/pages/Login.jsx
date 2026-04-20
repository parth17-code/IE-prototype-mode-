import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Loader2, Eye, EyeOff } from 'lucide-react';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-ink-950 px-12 py-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-ink-700/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-ink-600/20 blur-3xl" />
        </div>

        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-ink-600 flex items-center justify-center">
            <Zap size={18} className="text-white fill-white" />
          </div>
          <span className="font-display font-bold text-2xl text-white">SyncUp</span>
        </div>

        <div className="relative">
          <p className="text-5xl font-display font-bold text-white leading-tight mb-6">
            Study smarter,<br />
            <span className="text-ink-400">not harder.</span>
          </p>
          <p className="text-ink-300 font-body text-lg leading-relaxed max-w-sm">
            Align your assignments with your natural energy rhythms and finally stop pulling all-nighters.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mt-8">
            {['⚡ Energy-based scheduling', '📋 Smart task manager', '📊 Weekly insights'].map((f) => (
              <span key={f} className="px-3 py-1.5 rounded-full bg-white/10 text-white/70 text-sm font-body border border-white/10">
                {f}
              </span>
            ))}
          </div>
        </div>

        <p className="relative text-ink-500 text-sm font-body">© 2025 SyncUp · Built for students</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-surface-50">
        <div className="w-full max-w-sm animate-fade-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-ink-600 flex items-center justify-center">
              <Zap size={16} className="text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl text-gray-900">SyncUp</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-gray-900 mb-1">Welcome back</h1>
          <p className="text-gray-500 font-body text-sm mb-8">Sign in to your study planner</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@university.edu"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  required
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

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading && <Loader2 size={17} className="animate-spin" />}
              Sign In
            </button>
          </form>

          <p className="text-sm text-gray-500 font-body text-center mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-ink-600 font-medium hover:text-ink-700 transition-colors">
              Create one →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
