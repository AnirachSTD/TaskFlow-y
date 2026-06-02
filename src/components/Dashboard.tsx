import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  Folder, 
  Users, 
  Calendar, 
  CheckSquare, 
  Play, 
  Eye,
  Star
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { Task, Project, TaskPriority, TaskStatus } from '../types';

interface DashboardProps {
  onOpenTaskDetail: (taskId: string) => void;
  onOpenCreateProject: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onOpenTaskDetail,
  onOpenCreateProject 
}) => {
  const { tasks, projects, users, currentUser, updateTask, toggleStarProject, starredProjectIds } = useTaskFlow();
  const navigate = useNavigate();

  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'pending' | 'completed'>('pending');

  if (!currentUser) return null;

  // Filter tasks assigned to Me
  const myTasks = tasks.filter(t => t.assigneeId === currentUser.id);

  // Group stats count across ALL tasks (assigned or generally, let's show user-specific stats first for "My Summary" and overall)
  const myTodoCount = myTasks.filter(t => t.status === 'todo').length;
  const myProgressCount = myTasks.filter(t => t.status === 'in_progress').length;
  const myReviewCount = myTasks.filter(t => t.status === 'in_review').length;
  const myDoneCount = myTasks.filter(t => t.status === 'done').length;

  const totalMyTasks = myTasks.length;

  // Overdue calculation (due date in the past, status is not done, current reference: 2026-06-02)
  const todayRef = new Date('2026-06-02T03:22:53Z');
  todayRef.setHours(0, 0, 0, 0);

  const overdueTasks = myTasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    const itemDate = new Date(t.dueDate);
    itemDate.setHours(0,0,0,0);
    return itemDate < todayRef;
  });

  // Filter project cards user belongs to
  const myProjects = projects.filter(p => p.memberIds.includes(currentUser.id));

  // Sort remaining personal tasks by soonest deadline
  const sortedMyTasks = [...myTasks].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  // Filter tabs for "My Tasks" area
  const filteredMyTasksQueue = sortedMyTasks.filter(t => {
    if (activeFilterTab === 'completed') return t.status === 'done';
    if (activeFilterTab === 'pending') return t.status !== 'done';
    return true;
  });

  const handleToggleTaskStatus = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation(); // Stop details modal from opening
    const nextStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    updateTask({ ...task, status: nextStatus });
  };

  const priorityColorClass: Record<TaskPriority, string> = {
    low: 'text-slate-500 bg-slate-50 border-slate-200',
    medium: 'text-blue-700 bg-blue-50 border-blue-200',
    high: 'text-amber-700 bg-amber-50 border-amber-200',
    urgent: 'text-red-700 bg-red-50 border-red-200'
  };

  // Human friendly dates
  const formatTaskDueDate = (dateStr: string | null) => {
    if (!dateStr) return 'No due date';
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);

    const diffTime = d.getTime() - todayRef.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Due Today';
    if (diffDays === 1) return 'Due Tomorrow';
    if (diffDays === -1) return 'Overdue Yesterday';
    if (diffDays < -1) return `Overdue ${Math.abs(diffDays)} days ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Welcome banner */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Here's an overview of your teams, goals, and tasks for today.
          </p>
        </div>
        <div className="h-fit rounded-lg bg-white dark:bg-[#16161C] px-4 py-2 text-xs font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800/80 shadow-xs">
          Ref Date: June 2, 2026
        </div>
      </div>

      {/* Summary Counts Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'To Do', count: myTodoCount, ring: 'border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#16161C]' },
          { label: 'In Progress', count: myProgressCount, ring: 'border-blue-105/40 dark:border-blue-900/30 hover:border-blue-300 dark:hover:border-blue-800 bg-white dark:bg-[#16161C]' },
          { label: 'In Review', count: myReviewCount, ring: 'border-amber-105/40 dark:border-amber-900/30 hover:border-amber-300 dark:hover:border-amber-800 bg-white dark:bg-[#16161C]' },
          { label: 'Completed', count: myDoneCount, ring: 'border-emerald-105/40 dark:border-emerald-900/30 hover:border-emerald-300 dark:hover:border-emerald-800 bg-white dark:bg-[#16161C]' }
        ].map((stat, i) => (
          <div 
            key={i} 
            className={`rounded-xl border p-5 shadow-xs dark:shadow-lg transition-all duration-200 ${stat.ring}`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">{stat.count}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Assigned to you</p>
          </div>
        ))}
      </div>

      {/* Two-Column Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Left Side: "My Tasks" list (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-xs dark:shadow-lg space-y-4">
            
            {/* Header and Toggles */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-blue-500" />
                <h2 className="text-base font-bold text-slate-800 dark:text-white">My Task Queue</h2>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {totalMyTasks} total
                </span>
              </div>

              {/* Tabs */}
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 p-1 text-xs">
                {(['pending', 'completed', 'all'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveFilterTab(tab)}
                    className={`rounded-md px-3.5 py-1.5 font-bold capitalize transition-colors cursor-pointer ${
                      activeFilterTab === tab 
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tasks Queue List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-0.5 max-h-[400px] overflow-y-auto pr-1">
              {filteredMyTasksQueue.map(task => {
                const proj = projects.find(p => p.id === task.projectId);
                const isOverdue = task.dueDate && new Date(task.dueDate) < todayRef && task.status !== 'done';

                return (
                  <div
                    key={task.id}
                    onClick={() => onOpenTaskDetail(task.id)}
                    className="group flex items-center justify-between py-3 px-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Checkbox status button */}
                      <button
                        onClick={(e) => handleToggleTaskStatus(task, e)}
                        className="text-slate-400 dark:text-slate-500 group-hover:text-blue-500 hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                        title={task.status === 'done' ? 'Reopen task' : 'Mark task done'}
                      >
                        {task.status === 'done' ? (
                          <CheckCircle2 className="h-5.5 w-5.5 text-emerald-500 fill-emerald-950/20" />
                        ) : (
                          <Circle className="h-5.5 w-5.5" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate ${task.status === 'done' ? 'text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200 group-hover:text-blue-500'}`}>
                          {task.title}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs">
                          {proj && (
                            <span className="font-bold flex items-center gap-1" style={{ color: proj.color }}>
                              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: proj.color }} />
                              {proj.name}
                            </span>
                          )}
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className={`font-medium flex items-center gap-1 ${isOverdue ? 'text-red-500 font-bold' : 'text-slate-500'}`}>
                            <Calendar className="h-3 w-3" />
                            {formatTaskDueDate(task.dueDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Badge priority tag */}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[10px] font-bold uppercase tracking-wider rounded-md border px-2 py-0.5 ${priorityColorClass[task.priority]}`}>
                        {task.priority}
                      </span>
                      <Eye className="h-4 w-4 text-slate-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                  </div>
                );
              })}

              {filteredMyTasksQueue.length === 0 && (
                <div className="text-center py-12">
                  <CheckSquare className="h-10 w-10 text-slate-400 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-400 mt-2">All caught up here!</p>
                  <p className="text-xs text-slate-500 mt-1">No tasks matched this list filter currently.</p>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Side Stack: Indicators and highlights */}
        <div className="space-y-6">
          
          {/* Overdue alert panel */}
          {overdueTasks.length > 0 ? (
            <div className="rounded-2xl border border-red-200 dark:border-red-950/40 bg-red-50 dark:bg-red-950/20 p-6 shadow-xs dark:shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-red-650 dark:text-red-400">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <h3 className="text-base font-bold">Overdue Attention needed</h3>
              </div>
              <p className="text-xs leading-relaxed text-red-800 dark:text-red-300">
                You have <strong>{overdueTasks.length}</strong> tasks that are past their deadlines. Complete them or reschedule to avoid blocks!
              </p>
              
              <div className="divide-y divide-red-200 dark:divide-red-950/50">
                {overdueTasks.slice(0, 3).map(task => (
                  <div 
                    key={task.id} 
                    onClick={() => onOpenTaskDetail(task.id)}
                    className="py-2 flex items-center justify-between text-xs font-semibold hover:bg-red-100/50 dark:hover:bg-red-950/30 rounded-md p-1.5 cursor-pointer transition-colors"
                  >
                    <span className="truncate text-slate-800 dark:text-slate-200 pr-4">{task.title}</span>
                    <span className="text-red-600 dark:text-red-400 shrink-0 font-mono text-[10px]">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}
                    </span>
                  </div>
                ))}
              </div>

              {overdueTasks.length > 3 && (
                <p className="text-[10px] text-center text-red-600 dark:text-red-400 font-bold">
                  + {overdueTasks.length - 3} more overdue tasks
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-950/40 bg-emerald-50 dark:bg-emerald-950/10 p-6 shadow-xs dark:shadow-lg space-y-3">
              <div className="flex items-center gap-2 text-emerald-650 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <h3 className="text-base font-bold">Excellent work!</h3>
              </div>
              <p className="text-xs leading-relaxed text-emerald-800 dark:text-emerald-300">
                None of your assigned tasks are overdue relative to current date (June 2, 2026). Keep up the pristine momentum!
              </p>
            </div>
          )}

          {/* Quick Stats Summary */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-xs dark:shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">My Progress Metrics</h3>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
                  <span>Task Completion Rate</span>
                  <span className="font-mono">{totalMyTasks > 0 ? Math.round((myDoneCount / totalMyTasks)*100) : 0}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-[#1F1F26] rounded-full h-2 shadow-inner">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${totalMyTasks > 0 ? (myDoneCount / totalMyTasks)*100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-3 text-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Streak</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-200">5 Days</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Productive Score</p>
                  <p className="text-lg font-bold text-slate-805 text-slate-800 dark:text-slate-200">High</p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Projects user belongs to */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder className="h-5 w-5 text-blue-600 dark:text-blue-500" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">My Ongoing Projects</h2>
          </div>
          
          <button
            onClick={() => navigate('/projects')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer animate-pulse-slow"
          >
            Manage Projects
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myProjects.map(project => {
            const projectTasks = tasks.filter(t => t.projectId === project.id);
            const doneTasks = projectTasks.filter(t => t.status === 'done');
            const totalCount = projectTasks.length;
            const percentage = totalCount > 0 ? Math.round((doneTasks.length / totalCount) * 100) : 0;
            const isStarred = starredProjectIds.includes(project.id);

            return (
              <div
                key={project.id}
                onClick={() => navigate(`/projects/${project.id}`)}
                className="group relative flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-5 shadow-xs dark:shadow-lg hover:bg-slate-50 dark:hover:bg-slate-800/20 cursor-pointer transition-all duration-200 border-t-4"
                style={{ borderTopColor: project.color }}
              >
                
                {/* Star toggle header */}
                <div className="flex justify-between items-start">
                  <div className="overflow-hidden">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {project.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-5">
                      {project.description || 'No description provided'}
                    </p>
                  </div>
                  
                  {/* Star Toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStarProject(project.id);
                    }}
                    className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                    title={isStarred ? 'Unstar project' : 'Star project'}
                  >
                    <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>

                {/* Progress bar container */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-400 dark:text-slate-500 font-medium">Task Progress</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{doneTasks.length}/{totalCount} Done ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-[#1F1F26] rounded-full h-1.5 shadow-inner">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${percentage}%`, 
                        backgroundColor: project.color 
                      }}
                    />
                  </div>
                  
                  {/* Footer avatars */}
                  <div className="flex items-center justify-between pt-3 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800 mt-2">
                    <span className="font-medium">Due: Q3</span>
                    
                    {/* Tiny avatar group */}
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {users
                        .filter(u => project.memberIds.includes(u.id))
                        .slice(0, 3)
                        .map(member => (
                          <div 
                            key={member.id} 
                            className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-205 bg-slate-200 dark:bg-slate-800 text-[8px] font-bold text-slate-800 dark:text-slate-200 ring-2 ring-white dark:ring-[#16161C]"
                            title={member.name}
                          >
                            {member.initials}
                          </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}

          {myProjects.length === 0 && (
            <div className="col-span-1 border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-[#16161C] rounded-xl p-8 text-center flex flex-col items-center justify-center sm:col-span-2 lg:col-span-3 shadow-xs">
              <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold">You don't belong to any projects yet</p>
              <button 
                onClick={onOpenCreateProject}
                className="mt-3 text-xs font-bold text-blue-600 dark:text-blue-400 bg-slate-50 dark:bg-[#1F1F26] border border-slate-305 border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-white shadow-xs cursor-pointer"
              >
                Create a project
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
