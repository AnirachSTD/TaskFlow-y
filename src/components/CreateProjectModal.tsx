import React, { useState } from 'react';
import { X, Palette, Users } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ACCENT_COLORS = [
  { hex: '#2563EB', name: 'Blue' },
  { hex: '#7C3AED', name: 'Purple' },
  { hex: '#0891B2', name: 'Cyan' },
  { hex: '#0D9488', name: 'Teal' },
  { hex: '#16A34A', name: 'Green' },
  { hex: '#D97706', name: 'Amber' },
  { hex: '#E11D48', name: 'Rose' },
  { hex: '#475569', name: 'Slate' }
];

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose }) => {
  const { addProject, users } = useTaskFlow();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState('#2563EB');
  const [memberIds, setMemberIds] = useState<string[]>(['u1']); // Default contains current user

  const [errors, setErrors] = useState<{ name?: string }>({});

  if (!isOpen) return null;

  const handleToggleMember = (userId: string) => {
    if (memberIds.includes(userId)) {
      // Don't let users remove themselves (assuming current user is u1)
      if (userId === 'u1') return;
      setMemberIds(prev => prev.filter(id => id !== userId));
    } else {
      setMemberIds(prev => [...prev, userId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const formErrors: { name?: string } = {};
    if (!name.trim()) {
      formErrors.name = 'Project name is required';
    } else if (name.length > 50) {
      formErrors.name = 'Project name must be 50 characters or less';
    }

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // Submit
    addProject({
      name: name.trim(),
      description: description.trim(),
      color: selectedColor,
      memberIds
    });

    // Reset and close
    setName('');
    setDescription('');
    setSelectedColor('#2563EB');
    setMemberIds(['u1']);
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/65 backdrop-blur-xs">
      <div 
        className="absolute inset-0" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-205 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-slate-800 dark:text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create New Project</h2>
          <button 
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-101 dark:hover:bg-[#1E1E26] hover:text-slate-700 dark:hover:text-white cursor-pointer transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Project Name */}
          <div className="space-y-1">
            <label htmlFor="projectName" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              id="projectName"
              type="text"
              placeholder="e.g. Website Redesign"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors({});
              }}
              className={`w-full rounded-lg border py-2 px-3.5 text-sm text-slate-808 bg-white dark:bg-[#121216] text-slate-800 dark:text-slate-200 outline-hidden focus:ring-2 focus:ring-blue-105 dark:focus:ring-blue-900/40 transition-all ${
                errors.name ? 'border-red-350 dark:border-red-900 focus:border-red-505 dark:focus:border-red-400 focus:ring-red-100/50' : 'border-slate-200 dark:border-slate-800 focus:border-blue-500'
              }`}
            />
            {errors.name && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label htmlFor="projectDesc" className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-401 text-slate-400">
              Description
            </label>
            <textarea
              id="projectDesc"
              rows={3}
              placeholder="Provide a short description of the goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121216] py-2 px-3.5 text-sm text-slate-808 dark:text-slate-200 outline-hidden focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all"
            />
          </div>

          {/* Accent Color Palette */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Palette className="h-4 w-4" />
              <span>Project Accent Color</span>
            </label>
            <div className="flex flex-wrap gap-2.5">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  onClick={() => setSelectedColor(color.hex)}
                  style={{ backgroundColor: color.hex }}
                  className={`h-7 w-7 rounded-full transition-transform active:scale-95 border-2 cursor-pointer ${
                    selectedColor === color.hex ? 'border-amber-300 dark:border-amber-400 scale-110 shadow-sm' : 'border-transparent hover:scale-105'
                  }`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Members Checklist */}
          <div className="space-y-2 pb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              <span>Project Members</span>
            </label>
            <p className="text-xs text-slate-450 dark:text-slate-500">Select which team members will have access to create and manage tasks.</p>
            <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-201 dark:border-slate-800 bg-slate-50/50 dark:bg-[#121216]/50 p-2 divide-y divide-slate-100 dark:divide-slate-800/80">
              {users.map((user) => (
                <label 
                  key={user.id} 
                  className="flex items-center justify-between p-2 hover:bg-slate-100/50 dark:hover:bg-[#1D1D24] rounded-md transition-colors cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40 text-[10px] font-bold text-blue-700 dark:text-blue-400">
                      {user.initials}
                    </div>
                    <span>{user.name}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={memberIds.includes(user.id)}
                    onChange={() => handleToggleMember(user.id)}
                    disabled={user.id === 'u1'} // Prevent self removal
                    className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-blue-600 dark:text-blue-500 bg-white dark:bg-[#121216] focus:ring-blue-500 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121216] px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E1E26] hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
