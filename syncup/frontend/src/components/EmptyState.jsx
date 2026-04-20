import React from 'react';

export default function EmptyState({ emoji = '📭', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-up">
      <span className="text-5xl mb-4">{emoji}</span>
      <h3 className="font-display font-semibold text-gray-700 text-lg mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 font-body max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
