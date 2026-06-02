import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  KanbanSquare, 
  ListTodo, 
  Search, 
  Filter, 
  X, 
  Plus, 
  Layers, 
  Star, 
  ArrowUpDown, 
  Calendar, 
  MessageSquare, 
  Trash2, 
  Settings,
  HelpCircle
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { TaskCard } from './TaskCard';
import { Task, TaskPriority, TaskStatus, Project } from '../types';

interface ProjectBoardProps {
  onOpenTaskDetail: (taskId: string) => void;
  onOpenCreateTask: (projectId?: string, status?: TaskStatus) => void;
}

const COLUMNS: { status: TaskStatus; label: string; bgClass: string; dotClass: string }[] = [
  { status: 'todo', label: 'To Do', bgClass: 'bg-[#121216]', dotClass: 'bg-slate-500' },
  { status: 'in_progress', label: 'In Progress', bgClass: 'bg-blue-950/10', dotClass: 'bg-blue-500' },
  { status: 'in_review', label: 'In Review', bgClass: 'bg-amber-950/10', dotClass: 'bg-amber-500' },
  { status: 'done', label: 'Done', bgClass: 'bg-emerald-950/10', dotClass: 'bg-emerald-500' }
];

export const ProjectBoard: React.FC<ProjectBoardProps> = ({ 
  onOpenTaskDetail, 
  onOpenCreateTask 
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    projects, 
    tasks, 
    users, 
    updateTask, 
    toggleStarProject, 
    starredProjectIds, 
    showToast 
  } = useTaskFlow();

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  
  // Filters State
  const [boardSearch, setBoardSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');

  // Sorting State (for list view)
  const [sortField, setSortField] = useState<'title' | 'priority' | 'status' | 'dueDate'>('dueDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Load and validate targeted project
  const project = useMemo(() => {
    return projects.find(p => p.id === id);
  }, [projects, id]);

  if (!project) {
    return (
      <div className="text-center py-16 max-w-md mx-auto space-y-4">
        <HelpCircle className="h-12 w-12 text-slate-500 mx-auto animate-bounce-slow" />
        <h2 className="text-xl font-bold text-white">Project Not Found</h2>
        <p className="text-sm text-slate-400">
          The project ID you are trying to visit may have been deleted or does not exist in this workspace.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="rounded-lg bg-[#1F1F26] border border-slate-700 hover:bg-slate-800 hover:text-white px-4 py-2 text-sm font-semibold text-slate-200 cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Filter project members
  const projectMembers = users.filter(u => project.memberIds.includes(u.id));

  // Star state
  const isStarred = starredProjectIds.includes(project.id);

  // Filter Tasks mapped to project
  const projectTasks = tasks.filter(t => t.projectId === project.id);

  // Apply filters
  const filteredTasks = useMemo(() => {
    let result = [...projectTasks];

    // Search filter
    if (boardSearch.trim()) {
      const q = boardSearch.trim().toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.description.toLowerCase().includes(q)
      );
    }

    // Assignee filter
    if (assigneeFilter) {
      result = result.filter(t => t.assigneeId === assigneeFilter);
    }

    // Priority filter
    if (priorityFilter) {
      result = result.filter(t => t.priority === priorityFilter);
    }

    return result;
  }, [projectTasks, boardSearch, assigneeFilter, priorityFilter]);

  // Sort functions
  const priorityWeight = { low: 1, medium: 2, high: 3, urgent: 4 };
  const statusWeight = { todo: 1, in_progress: 2, in_review: 3, done: 4 };

  const sortedTasks = useMemo(() => {
    const result = [...filteredTasks];
    result.sort((a, b) => {
      let comparison = 0;

      if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'priority') {
        comparison = (priorityWeight[a.priority] || 0) - (priorityWeight[b.priority] || 0);
      } else if (sortField === 'status') {
        comparison = (statusWeight[a.status] || 0) - (statusWeight[b.status] || 0);
      } else if (sortField === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [filteredTasks, sortField, sortDirection]);

  // Handle Drag & Drop Drop zone events
  const handleTaskDropped = (taskId: string, targetStatus: TaskStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.status === targetStatus) return; // Dropped in the same column

    updateTask({
      ...task,
      status: targetStatus
    });

    showToast('success', `Moved "${task.title}" to ${targetStatus.replace('_', ' ')}.`);
  };

  const handleDragOverColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const clearAllFilters = () => {
    setBoardSearch('');
    setAssigneeFilter('');
    setPriorityFilter('');
  };

  const handleToggleSort = (field: 'title' | 'priority' | 'status' | 'dueDate') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Project Header section */}
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{project.name}</h1>
            <button
              onClick={() => toggleStarProject(project.id)}
              className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isStarred ? 'Unstar project' : 'Star project'}
            >
              <Star className={`h-5 w-5 ${isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
            </button>
          </div>
          <p className="text-sm text-slate-550 dark:text-slate-400 leading-relaxed max-w-3xl">
            {project.description || 'Marketing fresh site. Custom labels, responsive views, horizontal columns, and integrated message flows.'}
          </p>
        </div>

        {/* Board List toggle view controls */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] p-1 text-xs">
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-bold transition-all cursor-pointer ${
                viewMode === 'board' 
                  ? 'bg-white dark:bg-[#1F1F26] text-slate-800 dark:text-white shadow-xs border border-slate-200 dark:border-none' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <KanbanSquare className="h-4 w-4" />
              <span>Board View</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 font-bold transition-all cursor-pointer ${
                viewMode === 'list' 
                  ? 'bg-white dark:bg-[#1F1F26] text-slate-800 dark:text-white shadow-xs border border-slate-200 dark:border-none' 
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <ListTodo className="h-4 w-4" />
              <span>List View</span>
            </button>
          </div>

          <button
            onClick={() => onOpenCreateTask(project.id)}
            className="flex h-fit items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Filter and search panels */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#16161C] border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          
          {/* Inner Search Box */}
          <div className="relative w-full max-w-xs sm:w-60">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search board tasks..."
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 pl-9 pr-3 text-xs outline-hidden text-slate-800 dark:text-[#E2E8F0] placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 dark:focus:border-slate-700 transition-all"
            />
          </div>

          {/* Assignee Filter Dropdown */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-lg border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-700 dark:text-slate-300 outline-hidden cursor-pointer"
          >
            <option value="">All Assignees</option>
            {projectMembers.map(member => (
              <option key={member.id} value={member.id} className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">{member.name}</option>
            ))}
          </select>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-205 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-700 dark:text-slate-300 outline-hidden cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="low" className="bg-white dark:bg-[#121216] text-slate-805 dark:text-[#E2E8F0]">Low Priority</option>
            <option value="medium" className="bg-white dark:bg-[#121216] text-slate-805 dark:text-[#E2E8F0]">Medium Priority</option>
            <option value="high" className="bg-white dark:bg-[#121216] text-slate-805 dark:text-[#E2E8F0]">High Priority</option>
            <option value="urgent" className="bg-white dark:bg-[#121216] text-slate-805 dark:text-[#E2E8F0]">Urgent Priority</option>
          </select>

          {/* Active chips clear button */}
          {(boardSearch || assigneeFilter || priorityFilter) && (
            <button
              onClick={clearAllFilters}
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/10 px-2.5 py-1.5 text-xs font-semibold text-slate-550 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#121216] transition-colors cursor-pointer"
            >
              <span>Clear filters</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}

        </div>

        <div className="text-xs font-semibold tracking-tight text-slate-500 dark:text-slate-400">
          Showing <strong>{filteredTasks.length}</strong> of {projectTasks.length} tasks
        </div>
      </div>

      {/* View Switch rendering router */}
      {viewMode === 'board' ? (
        
        /* Board layout (Lanelines) */
        <div id="board-grid" className="grid grid-cols-1 gap-4 focus-within:ring-1 focus-within:ring-offset-1 focus-within:ring-slate-200 dark:focus-within:ring-slate-805 sm:grid-cols-2 xl:grid-cols-4 max-w-full overflow-x-auto select-none">
          {COLUMNS.map((column) => {
            const laneTasks = filteredTasks.filter(t => t.status === column.status);
            
            return (
              <div
                key={column.status}
                onDragOver={handleDragOverColumn}
                onDrop={(e) => handleTaskDropped(e.dataTransfer.getData('text/plain'), column.status)}
                className="flex flex-col h-fit min-h-[450px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-4.5 space-y-4 shadow-xs"
              >
                {/* Column header */}
                <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800/65">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${column.dotClass}`} />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-0.5">{column.label}</h3>
                    <span className="rounded-full bg-slate-100 dark:bg-[#1F1F26] px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                      {laneTasks.length}
                    </span>
                  </div>

                  {/* Add task within status lane shortcut */}
                  <button
                    onClick={() => onOpenCreateTask(project.id, column.status)}
                    className="rounded-lg p-1 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                    title={`Create task in "${column.label}" lane`}
                  >
                    <Plus className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Vertical column subtask list area */}
                <div 
                  className="space-y-3.5 max-h-[500px] overflow-y-auto pr-0.5"
                  onDragOver={(e) => e.dataTransfer.dropEffect = 'move'}
                >
                  {laneTasks.map((task) => {
                    const assignee = users.find(u => u.id === task.assigneeId);
                    return (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignee={assignee}
                        onOpenDetail={onOpenTaskDetail}
                      />
                    );
                  })}

                  {laneTasks.length === 0 && (
                    <div className="border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#121216]/20 rounded-xl p-8 py-10 text-center text-slate-400 dark:text-slate-500">
                      <p className="text-xs italic font-medium">Empty Lane</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 max-w-[130px] mx-auto leading-relaxed">
                        Drag here or click "+" to place tasks.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      ) : (

        /* List layout (Table views) */
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] shadow-xs dark:shadow-lg">
          <table className="w-full border-collapse text-left text-sm text-slate-800 dark:text-[#E2E8F0]">
            <thead className="bg-[#f8fafc] dark:bg-[#121216] text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => handleToggleSort('title')}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>Task Title</span>
                    <ArrowUpDown className="h-3 w-3 shrink-0" />
                  </div>
                </th>
                <th className="py-3 px-4 font-bold">Assignee</th>
                <th className="py-3 px-4 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => handleToggleSort('priority')}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>Priority</span>
                    <ArrowUpDown className="h-3 w-3 shrink-0" />
                  </div>
                </th>
                <th className="py-3 px-4 hover:bg-slate-105 dark:hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => handleToggleSort('status')}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span>Status</span>
                    <ArrowUpDown className="h-3 w-3 shrink-0" />
                  </div>
                </th>
                <th className="py-3 px-4 hover:bg-slate-101 dark:hover:bg-slate-800 transition-colors cursor-pointer" onClick={() => handleToggleSort('dueDate')}>
                  <div className="flex items-center gap-1.5 font-bold animate-in duration-200">
                    <span>Due Date</span>
                    <ArrowUpDown className="h-3 w-3 shrink-0" />
                  </div>
                </th>
                <th className="py-3 px-4 font-bold text-center">Comments</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-transparent">
              {sortedTasks.map((task) => {
                const assignee = users.find(u => u.id === task.assigneeId);
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date('2026-06-02') && task.status !== 'done';

                const priorityColors: Record<TaskPriority, string> = {
                  low: 'bg-[#f1f5f9] dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700/50 text-[10px] font-medium',
                  medium: 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/30',
                  high: 'bg-amber-50 dark:bg-amber-950/25 text-amber-600 dark:text-amber-400 border-amber-250 dark:border-amber-900/40 font-semibold',
                  urgent: 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-bold border-red-200 dark:border-red-900/30'
                };

                return (
                  <tr
                    key={task.id}
                    onClick={() => onOpenTaskDetail(task.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors cursor-pointer group"
                  >
                    {/* Task Title */}
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-white truncate max-w-sm group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {task.title}
                    </td>

                    {/* Task Member Assignee */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {assignee ? (
                        <div className="flex items-center gap-1.5">
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-205 bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-800 dark:text-slate-200 ring-1 ring-slate-200 dark:ring-slate-750">
                            {assignee.initials}
                          </div>
                          <span className="text-xs text-slate-600 dark:text-slate-300">{assignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500 italic text-xs">Unassigned</span>
                      )}
                    </td>

                    {/* Priority Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`rounded-md border text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>

                    {/* Inline Status Modifier */}
                    <td className="py-3.5 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={task.status}
                        onChange={(e) => updateTask({ ...task, status: e.target.value as TaskStatus })}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 py-1 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#121216] outline-hidden cursor-pointer"
                      >
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="in_review">In Review</option>
                        <option value="done">Done</option>
                      </select>
                    </td>

                    {/* Due Date details */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-xs">
                      {task.dueDate ? (
                        <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-red-650 dark:text-red-400 font-bold animate-pulse-slow' : 'text-slate-500 dark:text-slate-400'}`}>
                          <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          <span>
                            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600">-</span>
                      )}
                    </td>

                    {/* Comment metrics */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-center text-xs font-bold text-slate-500">
                      {task.commentCount > 0 ? (
                        <div className="inline-flex items-center gap-1 bg-slate-50 dark:bg-[#121216] border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-lg text-slate-600 dark:text-slate-400">
                          <MessageSquare className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          <span>{task.commentCount}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600 font-normal">0</span>
                      )}
                    </td>

                  </tr>
                );
              })}

              {sortedTasks.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-450 dark:text-slate-500 italic bg-transparent">
                    No subtasks currently match your search requirements.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      )}
    </div>
  );
};
