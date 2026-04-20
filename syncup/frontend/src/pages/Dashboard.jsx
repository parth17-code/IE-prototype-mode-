import React, { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, Zap, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { taskAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const ENERGY_INFO = {
  morning:   { label: 'Morning', emoji: '☀️', slots: ['☀️ Peak: High tasks', '🌤 Mid: Medium tasks', '🌙 Light: Low tasks'] },
  afternoon: { label: 'Afternoon', emoji: '🌤', slots: ['🌤 Peak: High tasks', '🌙 Mid: Medium tasks', '☀️ Light: Low tasks'] },
  night:     { label: 'Night', emoji: '🌙', slots: ['🌙 Peak: High tasks', '☀️ Mid: Medium tasks', '🌤 Light: Low tasks'] },
};

export default function Dashboard() {
  const { user } = useAuth();

  const [todayTasks,    setTodayTasks]    = useState([]);
  const [suggestions,   setSuggestions]   = useState([]);
  const [analytics,     setAnalytics]     = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [showForm,      setShowForm]      = useState(false);
  const [editTask,      setEditTask]      = useState(null);
  const [formLoading,   setFormLoading]   = useState(false);

  const energy = ENERGY_INFO[user?.energyPreference] || ENERGY_INFO.morning;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [todayRes, sugRes, anaRes] = await Promise.all([
        taskAPI.getToday(),
        taskAPI.getSuggestions(),
        taskAPI.getAnalytics(),
      ]);
      setTodayTasks(todayRes.data);
      setSuggestions(sugRes.data);
      setAnalytics(anaRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await taskAPI.create(data);
      toast.success('Task created!');
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setFormLoading(true);
    try {
      await taskAPI.update(editTask._id, data);
      toast.success('Task updated!');
      setEditTask(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await taskAPI.update(id, { status });
      fetchData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto">
      {/* ── Header ── */}
      <div className="flex items-start justify-between mb-8 animate-fade-up">
        <div>
          <p className="text-sm text-gray-400 font-body mb-0.5">
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
          <h1 className="font-display font-bold text-3xl text-gray-900">
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 font-body mt-1">
            Your {energy.emoji} {energy.label}-peak schedule is active
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="btn-ghost" title="Refresh">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {/* ── Stats row ── */}
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<Calendar size={18} />} label="Today's Tasks"   value={todayTasks.length}          color="ink"     delay={0.05} />
          <StatCard icon={<Clock size={18} />}    label="Pending"         value={analytics.counts.pending}   color="amber"   delay={0.10} />
          <StatCard icon={<Zap size={18} />}      label="In Progress"     value={analytics.counts.inprogress} color="blue"   delay={0.15} />
          <StatCard icon="✅"                      label="Completed"       value={analytics.counts.completed} color="emerald" delay={0.20} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Today's Tasks ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between animate-fade-up stagger-1">
            <h2 className="font-display font-bold text-lg text-gray-900 flex items-center gap-2">
              <Calendar size={18} className="text-ink-500" />
              Today's Tasks
              <span className="text-sm font-mono font-normal text-gray-400">({todayTasks.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="card animate-pulse h-24">
                  <div className="h-3 bg-gray-200 rounded w-2/3 mb-2" />
                  <div className="h-2 bg-gray-100 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : todayTasks.length === 0 ? (
            <EmptyState
              emoji="🎉"
              title="All clear for today!"
              description="No tasks due today. Want to get ahead?"
              action={<button onClick={() => setShowForm(true)} className="btn-primary"><Plus size={15} /> Add a Task</button>}
            />
          ) : (
            <div className="space-y-3">
              {todayTasks.map((task, i) => (
                <div key={task._id} style={{ animationDelay: `${i * 0.05}s` }}>
                  <TaskCard
                    task={task}
                    onEdit={(t) => setEditTask(t)}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Suggested Tasks Panel ── */}
        <div className="space-y-4">
          {/* Energy schedule card */}
          <div className="card border-ink-100 bg-gradient-to-br from-ink-50 to-white animate-fade-up stagger-2">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={16} className="text-ink-600 fill-ink-600" />
              <h3 className="font-display font-semibold text-sm text-ink-700">Your Energy Schedule</h3>
            </div>
            <div className="space-y-1.5">
              {energy.slots.map((slot, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-body text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-300 flex-shrink-0" />
                  {slot}
                </div>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div>
            <h2 className="font-display font-bold text-lg text-gray-900 flex items-center gap-2 mb-3 animate-fade-up stagger-2">
              <Zap size={18} className="text-amber-500 fill-amber-400" />
              Suggested Now
            </h2>

            {loading ? (
              <div className="space-y-2">
                {[1,2].map(i => <div key={i} className="card animate-pulse h-20"><div className="h-3 bg-gray-200 rounded w-3/4" /></div>)}
              </div>
            ) : suggestions.length === 0 ? (
              <EmptyState emoji="⚡" title="No suggestions" description="Create some tasks first!" />
            ) : (
              <div className="space-y-2">
                {suggestions.slice(0, 4).map((task, i) => (
                  <div key={task._id} style={{ animationDelay: `${i * 0.06}s` }}>
                    <TaskCard
                      task={task}
                      onEdit={(t) => setEditTask(t)}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                      compact
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task form modal */}
      {(showForm || editTask) && (
        <TaskForm
          task={editTask}
          onSubmit={editTask ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditTask(null); }}
          loading={formLoading}
        />
      )}
    </div>
  );
}
