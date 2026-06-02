import React, { useState, useEffect } from 'react';
import { X, CalendarDays, Loader2, Tags } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { Task, TaskPriority, TaskStatus } from '../types';

interface CreateEditTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task;
  defaultProjectId?: string;
  defaultStatus?: TaskStatus;
}

const TAXONOMY_LABELS = ['design', 'frontend', 'content', 'qa', 'performance', 'ops', 'marketing'];

export const CreateEditTaskModal: React.FC<CreateEditTaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
  defaultProjectId,
  defaultStatus
}) => {
  const { projects, users, addTask, updateTask } = useTaskFlow();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [newLabelInput, setNewLabelInput] = useState('');

  const [isSubmitRunning, setIsSubmitRunning] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string; project?: string }>({});

  // Reset or load initial fields
  useEffect(() => {
    if (isOpen) {
      if (taskToEdit) {
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description);
        setProjectId(taskToEdit.projectId);
        setAssigneeId(taskToEdit.assigneeId || '');
        setPriority(taskToEdit.priority);
        setStatus(taskToEdit.status);
        setDueDate(taskToEdit.dueDate || '');
        setSelectedLabels(taskToEdit.labels || []);
      } else {
        setTitle('');
        setDescription('');
        setProjectId(defaultProjectId || (projects[0]?.id || ''));
        setAssigneeId('');
        setPriority('medium');
        setStatus(defaultStatus || 'todo');
        setDueDate('');
        setSelectedLabels([]);
      }
      setErrors({});
    }
  }, [isOpen, taskToEdit, defaultProjectId, defaultStatus, projects]);

  if (!isOpen) return null;

  // Dynamically filter users that actually belong to the chosen project
  const currentProject = projects.find(p => p.id === projectId);
  const eligibleAssignees = currentProject 
    ? users.filter(u => currentProject.memberIds.includes(u.id))
    : [];

  const handleToggleLabel = (label: string) => {
    if (selectedLabels.includes(label)) {
      setSelectedLabels(prev => prev.filter(l => l !== label));
    } else {
      setSelectedLabels(prev => [...prev, label]);
    }
  };

  const handleCreateCustomLabel = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newLabelInput.trim()) {
      e.preventDefault();
      const clean = newLabelInput.trim().toLowerCase();
      if (!selectedLabels.includes(clean)) {
        setSelectedLabels(prev => [...prev, clean]);
      }
      setNewLabelInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formErrors: { title?: string; dueDate?: string; project?: string } = {};

    // 1. Title Validation (required, <= 120 chars)
    if (!title.trim()) {
      formErrors.title = 'Title is required';
    } else if (title.length > 120) {
      formErrors.title = 'Title must be 120 characters or less';
    }

    // 2. Project Selection Validation
    if (!projectId) {
      formErrors.project = 'Project is required';
    }

    // 3. Due Date Validation (must not be in the past, relative to today 2026-06-02)
    if (dueDate) {
      const taskDate = new Date(dueDate);
      const today = new Date('2026-06-02T03:22:53Z'); // Use system local reference date
      today.setHours(0, 0, 0, 0);
      taskDate.setHours(0, 0, 0, 0);

      if (taskDate < today) {
        formErrors.dueDate = 'Due date cannot be in the past';
      }
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      // Focus on first invalid element
      return;
    }

    setIsSubmitRunning(true);

    // Simulate small backend network saving delay ~400ms for high-fidelity interactive feel
    setTimeout(() => {
      const cleanAssignee = assigneeId === '' ? null : assigneeId;

      if (taskToEdit) {
        updateTask({
          ...taskToEdit,
          title: title.trim(),
          description: description.trim(),
          projectId,
          assigneeId: cleanAssignee,
          priority,
          status,
          dueDate: dueDate || null,
          labels: selectedLabels,
        });
      } else {
        addTask({
          title: title.trim(),
          description: description.trim(),
          projectId,
          assigneeId: cleanAssignee,
          priority,
          status,
          dueDate: dueDate || null,
          labels: selectedLabels,
        });
      }

      setIsSubmitRunning(false);
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/65 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-205 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto text-slate-800 dark:text-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {taskToEdit ? 'Edit Task Details' : 'Create New Task'}
          </h2>
          <button 
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-101 dark:hover:bg-[#1E1E26] hover:text-slate-700 dark:hover:text-white cursor-pointer transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Title Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Design homepage section"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrors(prev => ({ ...prev, title: undefined }));
              }}
              className={`w-full rounded-lg border py-2 px-3.5 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all ${
                errors.title 
                  ? 'border-red-300 dark:border-red-900 focus:border-red-500 focus:ring-red-100' 
                  : 'border-slate-200 dark:border-slate-800 focus:border-blue-500'
              }`}
            />
            {errors.title && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the task criteria, targets, or links..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 py-2 px-3.5 text-sm text-slate-800 dark:text-slate-205 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/20 transition-all"
            />
          </div>

          {/* Project & Assignee row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Project <span className="text-red-500">*</span>
              </label>
              <select
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  setAssigneeId(''); // Reset assignee if project switches
                  setErrors(prev => ({ ...prev, project: undefined }));
                }}
                className={`w-full rounded-lg border py-2 px-3 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all ${
                  errors.project 
                    ? 'border-red-300 dark:border-red-900 focus:border-red-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:border-blue-500'
                }`}
              >
                <option value="" className="bg-white dark:bg-[#121216]">Select a Project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id} className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-404 text-slate-400">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-lg border border-slate-201 dark:border-slate-800 py-2 px-3 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all"
              >
                <option value="" className="bg-white dark:bg-[#121216]">Unassigned</option>
                {eligibleAssignees.map(u => (
                  <option key={u.id} value={u.id} className="bg-white dark:bg-[#121216] text-slate-800 dark:text-white">{u.name}</option>
                ))}
              </select>
              {projectId && eligibleAssignees.length === 0 && (
                <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">No project members found</p>
              )}
            </div>
          </div>

          {/* Status, Priority & Due Date row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-404 text-slate-400">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 py-2 px-3 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all"
              >
                <option value="todo" className="bg-white dark:bg-[#121216]">To Do</option>
                <option value="in_progress" className="bg-white dark:bg-[#121216]">In Progress</option>
                <option value="in_review" className="bg-white dark:bg-[#121216]">In Review</option>
                <option value="done" className="bg-white dark:bg-[#121216]">Done</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-404 text-slate-400">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 py-2 px-3 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all"
              >
                <option value="low" className="bg-white dark:bg-[#121216]">Low</option>
                <option value="medium" className="bg-white dark:bg-[#121216]">Medium</option>
                <option value="high" className="bg-white dark:bg-[#121216]">High</option>
                <option value="urgent" className="bg-white dark:bg-[#121216]">Urgent</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-404 text-slate-400 flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-slate-404 dark:text-slate-500" />
                <span>Due Date</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setErrors(prev => ({ ...prev, dueDate: undefined }));
                }}
                className={`w-full rounded-lg border py-2 px-3 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-[#121216] outline-hidden focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all ${
                  errors.dueDate 
                    ? 'border-red-300 dark:border-red-900/40 focus:border-red-500' 
                    : 'border-slate-200 dark:border-slate-800 focus:border-blue-500'
                }`}
              />
              {errors.dueDate && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">{errors.dueDate}</p>
              )}
            </div>
          </div>

          {/* Label Management */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Tags className="h-4 w-4" />
              <span>Labels / Tags</span>
            </label>
            
            {/* Swatch labels Selection */}
            <div className="flex flex-wrap gap-1.5">
              {TAXONOMY_LABELS.map(lbl => {
                const isSelected = selectedLabels.includes(lbl);
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => handleToggleLabel(lbl)}
                    className={`
                      px-2.5 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer
                      ${isSelected 
                        ? 'bg-blue-100 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/40 text-blue-700 dark:text-blue-400 font-bold' 
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white'
                      }
                    `}
                  >
                    #{lbl}
                  </button>
                );
              })}
            </div>

            {/* Custom label writer */}
            <input
              type="text"
              placeholder="Or write custom label and press Enter..."
              value={newLabelInput}
              onChange={(e) => setNewLabelInput(e.target.value)}
              onKeyDown={handleCreateCustomLabel}
              className="w-full max-w-xs rounded-lg border border-slate-200 dark:border-slate-850 bg-white dark:bg-[#121216] py-1.5 px-3 text-xs text-slate-800 dark:text-slate-200 outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all"
            />
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitRunning}
              className="rounded-lg border border-slate-250 dark:border-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1D1D24] hover:text-slate-900 dark:hover:text-white cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitRunning}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer disabled:opacity-75"
            >
              {isSubmitRunning && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{taskToEdit ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
