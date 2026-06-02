import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderIcon, 
  Plus, 
  Trash2, 
  Calendar, 
  Users, 
  Layers, 
  LineChart,
  Star
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

interface ProjectsIndexProps {
  onOpenCreateProject: () => void;
}

export const ProjectsIndex: React.FC<ProjectsIndexProps> = ({ onOpenCreateProject }) => {
  const { projects, tasks, users, starredProjectIds, toggleStarProject } = useTaskFlow();
  const navigate = useNavigate();

  // Handle project deletion simulation
  const handleDeleteProject = (projectId: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid navigating to the project page
    if (window.confirm(`Are you sure you want to permanently delete project "${name}"? This will cause all subtasks to lose their project attachment.`)) {
      // Deleting projects
      const existingProjects = JSON.parse(localStorage.getItem('taskflow_projects') || '[]');
      const filtered = existingProjects.filter((p: any) => p.id !== projectId);
      localStorage.setItem('taskflow_projects', JSON.stringify(filtered));

      // Clean from starred
      const existingStarred = JSON.parse(localStorage.getItem('taskflow_starred_projects') || '[]');
      const filteredStar = existingStarred.filter((id: string) => id !== projectId);
      localStorage.setItem('taskflow_starred_projects', JSON.stringify(filteredStar));

      // Just refresh the entire context
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header index */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>Workspace Projects</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, manage scope, and track progress rates across all active teams and initiatives.
          </p>
        </div>
        
        <button
          onClick={onOpenCreateProject}
          className="flex h-fit items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>New Project</span>
        </button>
      </div>

      {/* Analytics stats strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Active Projects', value: projects.length, desc: 'Across entire team' },
          { label: 'Total Task Volume', value: tasks.length, desc: 'Created in workspace' },
          { label: 'Workspace Members', value: users.length, desc: 'Collaborating together' },
        ].map((item, i) => (
          <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-4.5 shadow-xs dark:shadow-md">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{item.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">{item.value}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 italic">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Project Card Grids */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const projectTasks = tasks.filter(t => t.projectId === project.id);
          const completedTasks = projectTasks.filter(t => t.status === 'done');
          const totalTasks = projectTasks.length;
          const progressPercentage = totalTasks > 0 
            ? Math.round((completedTasks.length / totalTasks) * 100) 
            : 0;

          const isStarred = starredProjectIds.includes(project.id);

          return (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-5 shadow-xs hover:shadow-md dark:hover:border-slate-700 transition-all duration-200 cursor-pointer overflow-hidden border-t-8 relative"
              style={{ borderTopColor: project.color }}
            >
              
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="overflow-hidden">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {project.name}
                  </h3>
                  <p className="text-xs text-slate-550 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {project.description || 'No description provided. Click to add subtasks, assign task priorities, or progress status.'}
                  </p>
                </div>

                {/* Stars/Actions column */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStarProject(project.id);
                    }}
                    className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title={isStarred ? 'Unstar project' : 'Star project'}
                  >
                    <Star className={`h-4.5 w-4.5 ${isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => handleDeleteProject(project.id, project.name, e)}
                    className="p-1 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                    title="Delete Project permanently"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Progress and indicators */}
              <div className="mt-6 space-y-3.5">
                
                {/* Progress bar info */}
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold mb-1">
                    <span className="text-slate-550 dark:text-slate-400 font-medium flex items-center gap-1">
                      <LineChart className="h-3.5 w-3.5 text-slate-450 dark:text-slate-500" />
                      <span>Project Health progress</span>
                    </span>
                    <span className="font-mono text-slate-650 dark:text-slate-300">{completedTasks.length}/{totalTasks} ({progressPercentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-[#121216] rounded-full h-1.5 shadow-inner border border-slate-205 dark:border-slate-800">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${progressPercentage}%`, 
                        backgroundColor: project.color 
                      }}
                    />
                  </div>
                </div>

                {/* Team member and general metadata */}
                <div className="flex items-center justify-between pt-3 text-xs text-slate-450 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800 mt-2">
                  <span className="font-semibold flex items-center gap-1 text-slate-700 dark:text-slate-300">
                    <Calendar className="h-3.5 w-3.5 shrink-0 animate-pulse-slow" />
                    <span>Q2-Q3 2026</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {users
                        .filter(u => project.memberIds.includes(u.id))
                        .map(m => (
                          <div 
                            key={m.id} 
                            className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-800 dark:text-white ring-2 ring-white dark:ring-[#16161C] border border-slate-300 dark:border-slate-700/50"
                            title={m.name}
                          >
                            {m.initials}
                          </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          );
        })}

        {projects.length === 0 && (
          <div className="col-span-1 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#121216]/20 md:col-span-2 lg:col-span-3 shadow-xs">
            <FolderIcon className="h-12 w-12 text-slate-405 dark:text-slate-600" />
            <h3 className="text-sm font-bold text-slate-850 dark:text-white mt-3">No active projects</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              Setup your very first board to start grouping tasks and assigning member statuses.
            </p>
            <button
              onClick={onOpenCreateProject}
              className="mt-4 text-xs font-bold text-white bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-750 shadow-xs cursor-pointer"
            >
              Get Started Now
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
