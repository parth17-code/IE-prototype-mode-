import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Computer Science', 'English', 'History', 'Geography',
  'Economics', 'Psychology', 'Art', 'Other'
];

const defaultForm = {
  title: '',
  subject: '',
  deadline: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
  difficulty: 'medium',
  estimatedTime: '',
  status: 'pending',
};

export default function TaskForm({ task, onSubmit, onClose, loading }) {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (task) {
      setForm({
        title:         task.title,
        subject:       task.subject,
        deadline:      format(new Date(task.deadline), "yyyy-MM-dd'T'HH:mm"),
        difficulty:    task.difficulty,
        estimatedTime: task.estimatedTime,
        status:        task.status,
      });
    } else {
      setForm(defaultForm);
    }
  }, [task]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, estimatedTime: Number(form.estimatedTime) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="font-display font-bold text-xl text-gray-900">
              {task ? 'Edit Task' : 'New Task'}
            </h2>
            <p className="text-xs text-gray-400 font-body mt-0.5">
              Energy slot is auto-assigned based on your peak preference
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Title */}
          <div>
            <label className="label">Task Title *</label>
            <input
              className="input"
              placeholder="e.g. Complete Chapter 5 exercises"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
              maxLength={120}
            />
          </div>

          {/* Subject */}
          <div>
            <label className="label">Subject *</label>
            <div className="relative">
              <select
                className="input appearance-none pr-8"
                value={form.subject}
                onChange={(e) => set('subject', e.target.value)}
                required
              >
                <option value="">Select subject…</option>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs">▾</span>
            </div>
          </div>

          {/* Deadline + Estimated Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Deadline *</label>
              <input
                type="datetime-local"
                className="input"
                value={form.deadline}
                onChange={(e) => set('deadline', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Est. Time (hrs) *</label>
              <input
                type="number"
                className="input"
                placeholder="e.g. 2"
                min="0.5"
                max="24"
                step="0.5"
                value={form.estimatedTime}
                onChange={(e) => set('estimatedTime', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="label">Difficulty *</label>
            <div className="grid grid-cols-3 gap-2">
              {['low', 'medium', 'high'].map((d) => {
                const styles = {
                  low:    'border-emerald-300 bg-emerald-50  text-emerald-700',
                  medium: 'border-amber-300  bg-amber-50   text-amber-700',
                  high:   'border-red-300    bg-red-50     text-red-700',
                };
                const icons = { low: '🟢', medium: '🟡', high: '🔴' };
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => set('difficulty', d)}
                    className={`py-2 rounded-xl text-sm font-medium font-body border-2 transition-all duration-150
                      ${form.difficulty === d ? styles[d] : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                  >
                    {icons[d]} {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-gray-400 font-body mt-1.5">
              ⚡ High difficulty → your peak energy time · Medium → neutral · Low → relaxed slot
            </p>
          </div>

          {/* Status (only when editing) */}
          {task && (
            <div>
              <label className="label">Status</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: 'pending',    label: 'Pending',     color: 'border-gray-300 bg-gray-50 text-gray-700' },
                  { val: 'inprogress', label: 'In Progress', color: 'border-blue-300 bg-blue-50 text-blue-700' },
                  { val: 'completed',  label: 'Completed',   color: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
                ].map(({ val, label, color }) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => set('status', val)}
                    className={`py-2 rounded-xl text-xs font-medium font-body border-2 transition-all
                      ${form.status === val ? color : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
