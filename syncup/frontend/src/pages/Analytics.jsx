import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, CheckCircle2, Clock, AlertTriangle, RefreshCw } from 'lucide-react';
import { taskAPI } from '../utils/api';
import StatCard from '../components/StatCard';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-lg">
      <p className="text-xs text-gray-500 font-body mb-0.5">{label}</p>
      <p className="text-sm font-display font-bold text-ink-600">{payload[0].value} completed</p>
    </div>
  );
};

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data: d } = await taskAPI.getAnalytics();
      setData(d);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const completionRate = data
    ? data.total > 0 ? Math.round((data.counts.completed / data.total) * 100) : 0
    : 0;

  const maxWeekly = data
    ? Math.max(...data.weeklyProgress.map((d) => d.count), 1)
    : 1;

  const diffMap = data
    ? data.difficultyBreakdown.reduce((a, b) => ({ ...a, [b._id]: b.count }), {})
    : {};

  const DIFF_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <div>
          <h1 className="font-display font-bold text-3xl text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-400 font-body mt-0.5">Your study progress overview</p>
        </div>
        <button onClick={fetch} className="btn-ghost" title="Refresh">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="card animate-pulse h-28"><div className="h-4 bg-gray-200 rounded w-1/2 mb-2" /></div>)}
        </div>
      ) : data ? (
        <>
          {/* ── Stats row ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard icon={<TrendingUp size={18} />} label="Total Tasks"   value={data.total}                  color="ink"     delay={0.05} />
            <StatCard icon={<CheckCircle2 size={18} />} label="Completed"   value={data.counts.completed}       color="emerald" delay={0.10} />
            <StatCard icon={<Clock size={18} />}       label="Pending"      value={data.counts.pending}         color="amber"   delay={0.15} />
            <StatCard icon="🎯"                        label="Completion"   value={`${completionRate}%`}        color="blue"    delay={0.20} sub="rate" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ── Weekly Bar Chart ── */}
            <div className="lg:col-span-2 card animate-fade-up stagger-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display font-semibold text-gray-900">Weekly Progress</h2>
                  <p className="text-xs text-gray-400 font-body">Tasks completed per day (last 7 days)</p>
                </div>
                <span className="badge bg-ink-50 text-ink-600">
                  {data.weeklyProgress.reduce((a, b) => a + b.count, 0)} this week
                </span>
              </div>

              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.weeklyProgress} barSize={28} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="day"
                    tick={{ fontFamily: '"DM Sans"', fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontFamily: '"DM Mono"', fontSize: 10, fill: '#d1d5db' }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(110,100,247,.06)', radius: 8 }} />
                  <Bar dataKey="count" radius={[8, 8, 4, 4]}>
                    {data.weeklyProgress.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.count === maxWeekly && entry.count > 0 ? '#6e64f7' : '#e0defd'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* ── Right side cards ── */}
            <div className="space-y-4">
              {/* Difficulty breakdown */}
              <div className="card animate-fade-up stagger-3">
                <h3 className="font-display font-semibold text-gray-900 mb-4">By Difficulty</h3>
                <div className="space-y-3">
                  {['high', 'medium', 'low'].map((level) => {
                    const count = diffMap[level] || 0;
                    const pct   = data.total > 0 ? (count / data.total) * 100 : 0;
                    const label = { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' }[level];
                    return (
                      <div key={level}>
                        <div className="flex items-center justify-between text-xs font-body mb-1.5">
                          <span className="text-gray-600 font-medium">{label}</span>
                          <span className="text-gray-400 font-mono">{count}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, backgroundColor: DIFF_COLORS[level] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status breakdown */}
              <div className="card animate-fade-up stagger-4">
                <h3 className="font-display font-semibold text-gray-900 mb-4">By Status</h3>
                <div className="space-y-3">
                  {[
                    { key: 'pending',    label: 'Pending',     color: '#d1d5db' },
                    { key: 'inprogress', label: 'In Progress', color: '#60a5fa' },
                    { key: 'completed',  label: 'Completed',   color: '#34d399' },
                  ].map(({ key, label, color }) => {
                    const count = data.counts[key] || 0;
                    const pct   = data.total > 0 ? (count / data.total) * 100 : 0;
                    return (
                      <div key={key}>
                        <div className="flex items-center justify-between text-xs font-body mb-1.5">
                          <span className="text-gray-600 font-medium">{label}</span>
                          <span className="text-gray-400 font-mono">{count}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Motivational tip */}
              <div className="card bg-gradient-to-br from-ink-50 to-white border-ink-100 animate-fade-up stagger-5">
                <p className="text-2xl mb-2">
                  {completionRate >= 80 ? '🏆' : completionRate >= 50 ? '💪' : '🚀'}
                </p>
                <p className="font-display font-semibold text-sm text-gray-800">
                  {completionRate >= 80
                    ? "Excellent work!"
                    : completionRate >= 50
                    ? "Good progress!"
                    : "Keep going!"}
                </p>
                <p className="text-xs text-gray-400 font-body mt-1">
                  {completionRate >= 80
                    ? `${completionRate}% completion rate — you're crushing it.`
                    : completionRate >= 50
                    ? `You've completed ${completionRate}% of your tasks.`
                    : "Every completed task counts. Start with the easiest one."}
                </p>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
