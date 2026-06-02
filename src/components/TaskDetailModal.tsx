import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Edit3, 
  MessageSquare, 
  CalendarDays, 
  CheckCircle, 
  AlertTriangle, 
  Play,
  Send,
  FolderOpen,
  User,
  Star
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { Task, TaskPriority, TaskStatus, User as UserType } from '../types';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string;
  onEditTask: (task: Task) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  isOpen,
  onClose,
  taskId,
  onEditTask
}) => {
  const { 
    tasks, 
    comments, 
    projects, 
    users, 
    currentUser, 
    updateTask, 
    deleteTask, 
    addComment 
  } = useTaskFlow();

  const [commentBody, setCommentBody] = useState('');

  if (!isOpen) return null;

  const task = tasks.find(t => t.id === taskId);
  if (!task) return null;

  const project = projects.find(p => p.id === task.projectId);
  const assignee = users.find(u => u.id === task.assigneeId);
  const taskComments = comments
    .filter(c => c.taskId === task.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const projectMembers = project 
    ? users.filter(u => project.memberIds.includes(u.id))
    : [];

  // Priority and Status badge render maps
  const priorityMap: Record<TaskPriority, { bg: string; text: string; label: string }> = {
    low: { bg: 'bg-slate-100 dark:bg-slate-805 bg-slate-200/40 dark:bg-slate-800/60', text: 'text-slate-600 dark:text-slate-350 dark:text-slate-300', label: 'Low' },
    medium: { bg: 'bg-blue-105 bg-blue-100 dark:bg-blue-950/20', text: 'text-blue-700 dark:text-blue-400', label: 'Medium' },
    high: { bg: 'bg-amber-101 bg-amber-100 dark:bg-amber-950/20', text: 'text-amber-700 dark:text-amber-400', label: 'High' },
    urgent: { bg: 'bg-red-101 bg-red-100 dark:bg-red-950/25', text: 'text-red-700 dark:text-red-400', label: 'Urgent' }
  };

  const statusMap: Record<TaskStatus, { bg: string; text: string; label: string }> = {
    todo: { bg: 'bg-slate-101 bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', label: 'To Do' },
    in_progress: { bg: 'bg-blue-50 dark:bg-blue-950/20', text: 'text-blue-700 dark:text-blue-400', label: 'In Progress' },
    in_review: { bg: 'bg-amber-51 bg-amber-50 dark:bg-amber-950/20', text: 'text-amber-700 dark:text-amber-400', label: 'In Review' },
    done: { bg: 'bg-emerald-51 bg-emerald-50 dark:bg-emerald-950/25', text: 'text-emerald-700 dark:text-emerald-400', label: 'Done' }
  };

  // Live Field Updates (direct select update)
  const handleStatusChange = (newStatus: TaskStatus) => {
    updateTask({ ...task, status: newStatus });
  };

  const handleAssigneeChange = (newAssigneeId: string) => {
    updateTask({ ...task, assigneeId: newAssigneeId === '' ? null : newAssigneeId });
  };

  const handlePriorityChange = (newPriority: TaskPriority) => {
    updateTask({ ...task, priority: newPriority });
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      deleteTask(task.id);
      onClose();
    }
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;

    addComment(task.id, commentBody.trim());
    setCommentBody('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/65 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] text-[#334155] dark:text-[#E2E8F0] shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] flex flex-col overflow-hidden">
        
        {/* Top Header bar */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 bg-slate-50/50 dark:bg-[#121216]/50">
          <div className="flex items-center gap-2.5">
            <span 
              className="h-3 w-3 rounded-full" 
              style={{ backgroundColor: project?.color || '#2563EB' }}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {project?.name || 'Project'} Task Details
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEditTask(task)}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121216] px-3 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1F1F26] hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
              title="Edit Task Form"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={handleDelete}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-[#121216] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-700 dark:hover:text-red-300 cursor-pointer transition-colors"
              title="Delete Task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-800" />
            <button 
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1F1F26] hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Double-Region split view */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-150 dark:divide-slate-800">
          
          {/* Main Info Columns (3/5 width) */}
          <div className="p-6 md:col-span-3 space-y-6">
            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{task.title}</h1>
              {task.labels && task.labels.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {task.labels.map(l => (
                    <span 
                      key={l} 
                      className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/25 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-400 ring-1 ring-inset ring-blue-700/10 dark:ring-blue-900/20"
                    >
                      #{l}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Description</span>
              <div className="rounded-lg bg-slate-50 dark:bg-[#121216] p-4 border border-slate-100 dark:border-slate-800">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {task.description || <span className="italic text-slate-400 dark:text-slate-500">No description provided for this task.</span>}
                </p>
              </div>
            </div>

            {/* Live Field Interactive Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              
              {/* Status Select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Status</label>
                <div className="relative">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-850 dark:text-slate-205 text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 font-medium cursor-pointer"
                  >
                    <option value="todo" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">To Do</option>
                    <option value="in_progress" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">In Progress</option>
                    <option value="in_review" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">In Review</option>
                    <option value="done" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">Done</option>
                  </select>
                </div>
              </div>

              {/* Priority Select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Priority</label>
                <select
                  value={task.priority}
                  onChange={(e) => handlePriorityChange(e.target.value as TaskPriority)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-850 dark:text-slate-205 text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 font-medium cursor-pointer"
                >
                  <option value="low" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">Low Priority</option>
                  <option value="medium" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">Medium Priority</option>
                  <option value="high" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">High Priority</option>
                  <option value="urgent" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">Urgent Priority</option>
                </select>
              </div>

              {/* Assignee Select */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Assignee</label>
                <select
                  value={task.assigneeId || ''}
                  onChange={(e) => handleAssigneeChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-855 dark:text-slate-205 text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 font-medium cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">Unassigned</option>
                  {projectMembers.map(m => (
                    <option key={m.id} value={m.id} className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Due Date Indicator (interactive in form modal, read-only display here with beautiful label) */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Due Date</label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#121216] px-3.5 py-2 text-sm text-slate-700 dark:text-slate-300">
                  <CalendarDays className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
                  <span className="font-semibold">
                    {task.dueDate ? (
                      new Date(task.dueDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })
                    ) : (
                      <span className="font-normal text-slate-400 dark:text-slate-500 italic">No deadline set</span>
                    )}
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Comments and Discussions area (2/5 width) */}
          <div className="p-6 md:col-span-2 flex flex-col bg-slate-50/30 dark:bg-[#1F1F26]/30 max-h-[500px] md:max-h-[none]">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-100 dark:border-slate-800">
              <MessageSquare className="h-4 w-4 text-slate-450 dark:text-slate-500" />
              <span>Discussion ({taskComments.length})</span>
            </div>

            {/* Comments Timeline */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 max-h-[280px] md:max-h-[350px]">
              {taskComments.map(comment => {
                const author = users.find(u => u.id === comment.authorId);
                const isMe = currentUser && comment.authorId === currentUser.id;

                return (
                  <div key={comment.id} className="flex gap-2.5 items-start">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/45 text-[10px] font-bold text-blue-700 dark:text-blue-400">
                      {author?.initials || 'XX'}
                    </div>
                    <div className="flex-1 bg-white dark:bg-[#121216] border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-2xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{author?.name || 'Contributor'}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-350 dark:text-slate-300 line-clamp-6">{comment.body}</p>
                    </div>
                  </div>
                );
              })}

              {taskComments.length === 0 && (
                <div className="text-center py-6">
                  <MessageSquare className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-404 text-slate-400 dark:text-slate-500 italic">No comments yet.</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Be the first to speak up here!</p>
                </div>
              )}
            </div>

            {/* Comment Composer */}
            <form onSubmit={handleSendComment} className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="relative">
                <textarea
                  rows={2}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Post a reply or update..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121216] py-2 pl-3.5 pr-10 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-hidden focus:border-blue-500 transition-all shadow-inner resize-none"
                />
                <button
                  type="submit"
                  disabled={!commentBody.trim()}
                  className="absolute right-2 bottom-3 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs hover:bg-blue-700 hover:scale-105 active:scale-95 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:scale-100 transition-all cursor-pointer"
                  title="Send Comment"
                >
                  <Send className="h-3 w-3" />
                </button>
              </div>
            </form>

          </div>

        </div>

      </div>
    </div>
  );
};
