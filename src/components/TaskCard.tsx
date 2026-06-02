import React from 'react';
import { 
  Calendar, 
  MessageSquare, 
  Eye, 
  AlertCircle,
  Flag,
  ArrowRight
} from 'lucide-react';
import { Task, TaskPriority, User } from '../types';

interface TaskCardProps {
  task: Task;
  assignee?: User;
  onOpenDetail: (taskId: string) => void;
}

const PRIORITY_BADGES: Record<TaskPriority, { bg: string; text: string; border: string; label: string }> = {
  low: { bg: 'bg-slate-100 dark:bg-slate-800/50', text: 'text-slate-600 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700/60', label: 'Low' },
  medium: { bg: 'bg-blue-50 dark:bg-blue-950/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-900/30', label: 'Med' },
  high: { bg: 'bg-amber-50 dark:bg-amber-950/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-250 dark:border-amber-900/35', label: 'High' },
  urgent: { bg: 'bg-red-50 dark:bg-red-950/25', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-900/30', label: 'Urgent' }
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, assignee, onOpenDetail }) => {
  const badge = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;

  // Drag handles
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
    
    // Add visual ghosting state
    const el = e.currentTarget as HTMLElement;
    el.style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const el = e.currentTarget as HTMLElement;
    el.style.opacity = '1';
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date('2026-06-02') && task.status !== 'done';

  const formatShortDate = (dateStr: string | null) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onOpenDetail(task.id)}
      className="group relative select-none rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#121216]/65 p-4 shadow-xs hover:bg-slate-100/50 dark:hover:bg-[#121216]/90 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 cursor-grab active:cursor-grabbing"
    >
      
      {/* Upper header: priorities badge, tags */}
      <div className="flex items-center justify-between mb-3.5">
        <span className={`inline-flex items-center gap-1 leading-none rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.bg} ${badge.text} ${badge.border}`}>
          <Flag className="h-3 w-3" />
          <span>{badge.label}</span>
        </span>
        
        {task.labels && task.labels.length > 0 && (
          <span className="text-[10px] bg-slate-100 dark:bg-[#1F1F26] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 px-1.5 py-0.5 rounded-sm font-semibold uppercase">
            {task.labels[0]}
          </span>
        )}
      </div>

      {/* Task Subject */}
      <h4 className="text-sm font-semibold text-slate-850 dark:text-white leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Extra statistics / footer row */}
      <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-slate-150 dark:border-slate-800/80">
        
        {/* Due date indicator */}
        <div className="flex items-center gap-1">
          {task.dueDate ? (
            <div className={`flex items-center gap-1 text-[10px] font-semibold ${isOverdue ? 'text-red-605 dark:text-red-400 font-bold' : 'text-slate-400 dark:text-slate-500'}`}>
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatShortDate(task.dueDate)}</span>
              {isOverdue && <AlertCircle className="h-3 w-3 text-red-650 dark:text-red-400 shrink-0" title="Overdue!" />}
            </div>
          ) : (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">No deadline</span>
          )}
        </div>

        {/* Action icons, assignee bubble fallbacks */}
        <div className="flex items-center gap-3">
          
          {/* Discussion count bubble */}
          {task.commentCount > 0 && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500" title={`${task.commentCount} comments`}>
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span>{task.commentCount}</span>
            </div>
          )}

          {assignee ? (
            <div 
              className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-800 dark:text-slate-205 border-2 border-white dark:border-[#121216] ring-1 ring-slate-205 dark:ring-slate-800"
              title={`Assigned to ${assignee.name}`}
            >
              {assignee.initials || 'AW'}
            </div>
          ) : (
            <div 
              className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-50 dark:bg-[#121216] border border-dashed border-slate-300 dark:border-slate-700 text-[9px] text-slate-400 dark:text-slate-500"
              title="No assignee assigned"
            >
              ?
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
