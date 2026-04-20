import React from 'react';
import { Circle, PlayCircle, CheckCircle2 } from 'lucide-react';
import TaskCard from './TaskCard';

const COLUMNS = [
  { key: 'pending',    label: 'To Do',       icon: Circle,       color: 'text-gray-500',    headerBg: 'bg-gray-100',    count: 'bg-gray-200 text-gray-600' },
  { key: 'inprogress', label: 'In Progress', icon: PlayCircle,   color: 'text-blue-500',    headerBg: 'bg-blue-50',     count: 'bg-blue-100 text-blue-700' },
  { key: 'completed',  label: 'Done',        icon: CheckCircle2, color: 'text-emerald-500', headerBg: 'bg-emerald-50',  count: 'bg-emerald-100 text-emerald-700' },
];

export default function KanbanBoard({ tasks, onEdit, onDelete, onStatusChange }) {
  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.key] = tasks.filter((t) => t.status === col.key);
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map(({ key, label, icon: Icon, color, headerBg, count }) => (
        <div key={key} className="flex flex-col gap-3">
          {/* Column header */}
          <div className={`flex items-center justify-between px-4 py-3 rounded-2xl ${headerBg}`}>
            <div className="flex items-center gap-2">
              <Icon size={16} className={color} />
              <span className="font-display font-semibold text-sm text-gray-800">{label}</span>
            </div>
            <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded-full ${count}`}>
              {grouped[key].length}
            </span>
          </div>

          {/* Cards */}
          <div className="kanban-col">
            {grouped[key].length === 0 ? (
              <div className="flex items-center justify-center h-24 rounded-2xl border-2 border-dashed border-gray-200">
                <span className="text-xs text-gray-400 font-body">No tasks here</span>
              </div>
            ) : (
              grouped[key].map((task, i) => (
                <div key={task._id} style={{ animationDelay: `${i * 0.05}s` }}>
                  <TaskCard
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    compact
                  />
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
