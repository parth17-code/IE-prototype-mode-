import React, { useState, useEffect, useCallback } from 'react';
import { Plus, List, Columns, Search, Filter, RefreshCw } from 'lucide-react';
import { taskAPI } from '../utils/api';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import KanbanBoard from '../components/KanbanBoard';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

const FILTER_OPTS = {
  status:     [{ v: '',           l: 'All Status' }, { v: 'pending', l: 'Pending' }, { v: 'inprogress', l: 'In Progress' }, { v: 'completed', l: 'Completed' }],
  difficulty: [{ v: '',           l: 'All Levels' }, { v: 'low', l: 'Low' }, { v: 'medium', l: 'Medium' }, { v: 'high', l: 'High' }],
};

export default function Tasks() {
  const [tasks,       setTasks]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [view,        setView]        = useState('list');    // 'list' | 'kanban'
  const [search,      setSearch]      = useState('');
  const [filters,     setFilters]     = useState({ status: '', difficulty: '' });
  const [showForm,    setShowForm]    = useState(false);
  const [editTask,    setEditTask]    = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status)     params.status     = filters.status;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      const { data } = await taskAPI.getAll(params);
      setTasks(data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const filtered = tasks.filter((t) =>
    !search ||
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await taskAPI.create(data);
      toast.success('Task created!');
      setShowForm(false);
      fetchTasks();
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
      fetchTasks();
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
      fetchTasks();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await taskAPI.update(id, { status });
      fetchTasks();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <div>
          <h1 className="font-display font-bold text-3xl text-gray-900">Tasks</h1>
          <p className="text-sm text-gray-400 font-body mt-0.5">
            {tasks.length} total · {tasks.filter(t => t.status === 'completed').length} completed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchTasks} className="btn-ghost" title="Refresh">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6 animate-fade-up stagger-1">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400 flex-shrink-0" />
          {Object.entries(FILTER_OPTS).map(([key, opts]) => (
            <select
              key={key}
              className="input py-2 text-sm w-auto"
              value={filters[key]}
              onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
            >
              {opts.map(({ v, l }) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}

          {/* View toggle */}
          <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-white shadow-sm text-ink-600' : 'text-gray-400 hover:text-gray-600'}`}
              title="List view"
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded-lg transition-all ${view === 'kanban' ? 'bg-white shadow-sm text-ink-600' : 'text-gray-400 hover:text-gray-600'}`}
              title="Kanban view"
            >
              <Columns size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="card animate-pulse h-24">
              <div className="h-3 bg-gray-200 rounded w-2/3 mb-3" />
              <div className="h-2 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          emoji={search ? '🔍' : '📋'}
          title={search ? 'No matching tasks' : 'No tasks yet'}
          description={search ? `Nothing found for "${search}"` : 'Create your first task to get started!'}
          action={!search && (
            <button onClick={() => setShowForm(true)} className="btn-primary">
              <Plus size={15} /> Create Task
            </button>
          )}
        />
      ) : view === 'list' ? (
        <div className="space-y-3">
          {filtered.map((task, i) => (
            <div key={task._id} style={{ animationDelay: `${i * 0.04}s` }}>
              <TaskCard
                task={task}
                onEdit={(t) => setEditTask(t)}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            </div>
          ))}
        </div>
      ) : (
        <KanbanBoard
          tasks={filtered}
          onEdit={(t) => setEditTask(t)}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}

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
