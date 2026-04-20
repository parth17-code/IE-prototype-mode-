import React from 'react';
import { Clock, Calendar, Flame, Zap, Edit2, Trash2, CheckCircle2, Circle, PlayCircle } from 'lucide-react';
import { formatDistanceToNow, isPast, isToday } from 'date-fns';

const DIFFICULTY_STYLES = {
  low:    { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400', label: 'Low' },
  medium: { badge: 'bg-amber-50  text-amber-700  border-amber-200',    dot: 'bg-amber-400',   label: 'Medium' },
  high:   { badge: 'bg-red-50    text-red-700    border-red-200',      dot: 'bg-red-400',     label: 'High' },
};

const STATUS_STYLES = {
  pending:    { badge: 'bg-gray-100 text-gray-600',       icon: Circle,        label: 'Pending' },
  inprogress: { badge: 'bg-blue-50 text-blue-600',        icon: PlayCircle,    label: 'In Progress' },
  completed:  { badge: 'bg-emerald-50 text-emerald-600',  icon: CheckCircle2,  label: 'Completed' },
};

const ENERGY_LABELS = {
  morning:   { label: '☀️ Morning',   bg: 'bg-amber-50  text-amber-600' },
  afternoon: { label: '🌤 Afternoon', bg: 'bg-sky-50    text-sky-600' },
  night:     { label: '🌙 Night',     bg: 'bg-violet-50 text-violet-600' },
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, compact = false }) {
  const diff   = DIFFICULTY_STYLES[task.difficulty] || DIFFICULTY_STYLES.medium;
  const status = STATUS_STYLES[task.status]         || STATUS_STYLES.pending;
  const energy = task.energySlot ? ENERGY_LABELS[task.energySlot] : null;
  const StatusIcon = status.icon;

  const deadline = new Date(task.deadline);
  const overdue  = isPast(deadline) && task.status !== 'completed';
  const dueToday = isToday(deadline);

  const deadlineLabel = overdue
    ? `Overdue · ${formatDistanceToNow(deadline, { addSuffix: true })}`
    : dueToday
    ? 'Due today'
    : formatDistanceToNow(deadline, { addSuffix: true });

  // Cycle status on click
  const nextStatus = { pending: 'inprogress', inprogress: 'completed', completed: 'pending' };

  return (
    <div className={`
      group card-hover animate-fade-up
      ${task.status === 'completed' ? 'opacity-60' : ''}
      ${overdue && task.status !== 'completed' ? 'border-red-200 bg-red-50/30' : ''}
    `}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          {/* Status toggle */}
          <button
            onClick={() => onStatusChange(task._id, nextStatus[task.status])}
            className="mt-0.5 flex-shrink-0 text-gray-300 hover:text-ink-500 transition-colors"
            title="Change status"
          >
            <StatusIcon size={18} className={task.status === 'completed' ? 'text-emerald-500' : task.status === 'inprogress' ? 'text-blue-500' : ''} />
          </button>

          <div className="flex-1 min-w-0">
            <h3 className={`font-display font-semibold text-sm text-gray-900 leading-snug truncate
              ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
              {task.title}
            </h3>
            <p className="text-xs text-gray-400 font-body mt-0.5">{task.subject}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={() => onEdit(task)} className="p-1.5 rounded-lg text-gray-400 hover:text-ink-600 hover:bg-ink-50 transition-colors">
            <Edit2 size={13} />
          </button>
          <button onClick={() => onDelete(task._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Badges row */}
      {!compact && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`badge border ${diff.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
            {diff.label}
          </span>
          <span className={`badge ${status.badge}`}>
            {status.label}
          </span>
          {energy && (
            <span className={`badge ${energy.bg}`}>{energy.label}</span>
          )}
        </div>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between text-xs text-gray-400 font-body">
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1 ${overdue ? 'text-red-500 font-medium' : dueToday ? 'text-amber-600 font-medium' : ''}`}>
            <Calendar size={11} />
            {deadlineLabel}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {task.estimatedTime}h
          </span>
        </div>
        {task.difficulty === 'high' && !compact && (
          <Flame size={13} className="text-red-400" />
        )}
      </div>
    </div>
  );
}
