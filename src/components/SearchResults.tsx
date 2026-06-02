import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, 
  HelpCircle, 
  Calendar, 
  MessageSquare, 
  Eye, 
  Tag, 
  X,
  SlidersHorizontal 
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { Task, TaskPriority, TaskStatus } from '../types';

interface SearchResultsProps {
  onOpenTaskDetail: (taskId: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ onOpenTaskDetail }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { tasks, projects, users } = useTaskFlow();

  // Parsing search parameter
  const query = useMemo(() => {
    return new URLSearchParams(location.search).get('q') || '';
  }, [location.search]);

  // Filters State
  const [projectIdFilter, setProjectIdFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Primary task query matching
  const matchingTasks = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    
    return tasks.filter(t => 
      t.title.toLowerCase().includes(q) || 
      t.description.toLowerCase().includes(q) ||
      (t.labels && t.labels.some(l => l.toLowerCase().includes(q)))
    );
  }, [tasks, query]);

  // Apply visual category chips
  const filteredResults = useMemo(() => {
    let result = [...matchingTasks];

    if (projectIdFilter) {
      result = result.filter(t => t.projectId === projectIdFilter);
    }
    if (statusFilter) {
      result = result.filter(t => t.status === statusFilter);
    }
    if (priorityFilter) {
      result = result.filter(t => t.priority === priorityFilter);
    }

    return result;
  }, [matchingTasks, projectIdFilter, statusFilter, priorityFilter]);

  const clearFilters = () => {
    setProjectIdFilter('');
    setStatusFilter('');
    setPriorityFilter('');
  };

  const priorityColors: Record<TaskPriority, string> = {
    low: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700/60',
    medium: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30',
    high: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-250 dark:border-amber-900/35',
    urgent: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-900/30 font-bold'
  };

  const statusMap: Record<TaskStatus, string> = {
    todo: 'To Do',
    in_progress: 'In Progress',
    in_review: 'In Review',
    done: 'Done'
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header and overview details */}
      <div className="pb-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <Search className="h-6 w-6 text-blue-600 dark:text-blue-404 text-blue-550 dark:text-blue-400" />
          <span>Global Search Results</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-404 text-slate-400 mt-1">
          Showing matching results across all projects for query: <strong className="text-indigo-650 dark:text-indigo-400 font-mono">"{query}"</strong>
        </p>
      </div>

      {/* Interactive facet filters and slide-offs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#16161C] border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 mr-1.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <span>Filter Results:</span>
          </div>

          {/* Project filter */}
          <select
            value={projectIdFilter}
            onChange={(e) => setProjectIdFilter(e.target.value)}
            className="rounded-lg border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-700 dark:text-slate-300 outline-hidden cursor-pointer"
          >
            <option value="">All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id} className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">{p.name}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-700 dark:text-slate-305 dark:text-slate-300 outline-hidden cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="todo" className="bg-white dark:bg-[#121216]">To Do</option>
            <option value="in_progress" className="bg-white dark:bg-[#121216]">In Progress</option>
            <option value="in_review" className="bg-white dark:bg-[#121216]">In Review</option>
            <option value="done" className="bg-white dark:bg-[#121216]">Done</option>
          </select>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-700 dark:text-slate-305 dark:text-slate-300 outline-hidden cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="low" className="bg-white dark:bg-[#121216]">Low</option>
            <option value="medium" className="bg-white dark:bg-[#121216]">Medium</option>
            <option value="high" className="bg-white dark:bg-[#121216]">High</option>
            <option value="urgent" className="bg-white dark:bg-[#121216]">Urgent</option>
          </select>

          {/* Clear specific indicators */}
          {(projectIdFilter || statusFilter || priorityFilter) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/10 px-2.5 py-1.5 text-xs font-semibold text-slate-550 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#121216] transition-colors cursor-pointer animate-in duration-200"
            >
              <span>Clear filters</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}

        </div>

        <div className="text-xs font-semibold tracking-tight text-slate-500 dark:text-slate-404 text-slate-400">
          Matched: <strong>{filteredResults.length}</strong> tasks
        </div>
      </div>

      {/* Search results rows */}
      <div className="space-y-3">
        {filteredResults.map(task => {
          const project = projects.find(p => p.id === task.projectId);
          const assignee = users.find(u => u.id === task.assigneeId);

          return (
            <div
              key={task.id}
              onClick={() => onOpenTaskDetail(task.id)}
              className="group flex flex-col gap-3 justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C]/80 hover:bg-slate-50 dark:hover:bg-[#16161C] p-4.5 shadow-xs cursor-pointer transition-all duration-200 sm:flex-row sm:items-center border-l-4"
              style={{ borderLeftColor: project?.color || '#2563EB' }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {task.title}
                  </h3>
                  {project && (
                    <span 
                      className="text-[10px] bg-slate-100 dark:bg-slate-900 border px-2 py-0.5 rounded-full font-bold select-none shrink-0 border-slate-200 dark:border-slate-800"
                      style={{ color: project.color, borderColor: `${project.color}25` }}
                    >
                      {project.name}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-404 text-slate-400 line-clamp-2 leading-relaxed">
                  {task.description || 'No description guidelines specified for this task.'}
                </p>

                {/* Sub-elements */}
                {task.labels && task.labels.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1.5">
                    {task.labels.map(l => (
                      <span key={l} className="inline-flex items-center text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 px-1.5 py-0.5 rounded-sm">
                        #{l}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Status and dates indicators right align */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0 border-t border-slate-105 dark:border-slate-800/60 pt-3 sm:border-t-0 sm:pt-0">
                
                {/* Priority badges */}
                <span className={`text-[10px] font-bold uppercase tracking-wider rounded-md border px-2.5 py-1 ${priorityColors[task.priority]}`}>
                  {task.priority}
                </span>

                {/* Status names */}
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider border border-slate-200 dark:border-slate-750/30">
                  {statusMap[task.status]}
                </span>

                {/* Assignee falling */}
                {assignee ? (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-[9px] font-bold text-slate-800 dark:text-slate-205 border-2 border-white dark:border-[#121216] ring-1 ring-slate-200 dark:ring-slate-800"
                      title={`Assigned to ${assignee.name}`}
                    >
                      {assignee.initials}
                    </div>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500 italic text-xs">Unassigned</span>
                )}

                {/* Comments indicators */}
                {task.commentCount > 0 && (
                  <div className="flex items-center gap-1 bg-slate-50 dark:bg-[#121216] border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    <span>{task.commentCount}</span>
                  </div>
                )}

              </div>

            </div>
          );
        })}

        {/* Empty Search matched cases */}
        {filteredResults.length === 0 && (
          <div className="text-center py-16 border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#121216]/10 rounded-2xl max-w-lg mx-auto shadow-xs">
            <HelpCircle className="h-10 w-10 text-slate-400 dark:text-slate-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-750 dark:text-slate-300 mt-2">No matching results</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
              We couldn't find any tasks matching <strong className="text-slate-800 dark:text-slate-404">"{query}"</strong> in your active boards. Try checking typos or clearing active filters.
            </p>
            {(projectIdFilter || statusFilter || priorityFilter) && (
              <button
                onClick={clearFilters}
                className="mt-4 text-xs font-bold text-slate-700 dark:text-[#E2E8F0] bg-slate-50 dark:bg-[#1F1F26] border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shadow-xs cursor-pointer"
              >
                Reset Search Filters
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
