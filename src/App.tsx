import React, { useState } from 'react';
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate, 
  useLocation 
} from 'react-router-dom';
import { X, CheckCircle2, ShieldAlert, AlertCircle, Info } from 'lucide-react';

// Context Wrap
import { TaskFlowProvider, useTaskFlow } from './context/TaskFlowContext';

// Components
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './components/Dashboard';
import { ProjectsIndex } from './components/ProjectsIndex';
import { ProjectBoard } from './components/ProjectBoard';
import { SettingsPage } from './components/SettingsPage';
import { SearchResults } from './components/SearchResults';
import { LoginPage } from './components/LoginPage';
import { SignUpPage } from './components/SignUpPage';

// Modals
import { CreateProjectModal } from './components/CreateProjectModal';
import { CreateEditTaskModal } from './components/CreateEditTaskModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { Task, TaskStatus } from './types';

// Authentication Guard Wrappers
const WorkspaceLayout: React.FC = () => {
  const { currentUser, toasts, removeToast } = useTaskFlow();
  const location = useLocation();

  // Responsive UI state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modal Control center
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [createTaskDefaultProjectId, setCreateTaskDefaultProjectId] = useState<string | undefined>(undefined);
  const [createTaskDefaultStatus, setCreateTaskDefaultStatus] = useState<TaskStatus | undefined>(undefined);
  
  const [taskDetailId, setTaskDetailId] = useState<string | null>(null);
  const [taskToEdit, setTaskToEdit] = useState<Task | undefined>(undefined);

  // If not logged in, redirect straight to `/login`
  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Open task forms
  const handleOpenCreateTask = (projectId?: string, status?: TaskStatus) => {
    setTaskToEdit(undefined);
    setCreateTaskDefaultProjectId(projectId);
    setCreateTaskDefaultStatus(status);
    setIsCreateTaskOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setTaskToEdit(task);
    setIsCreateTaskOpen(true);
  };

  const handleOpenTaskDetail = (taskId: string) => {
    setTaskDetailId(taskId);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-[#0A0A0C] dark:text-[#E2E8F0] font-sans">
      
      {/* Sidebars Panel */}
      <Sidebar 
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onOpenCreateProject={() => setIsCreateProjectOpen(true)}
      />

      {/* Main viewport Container */}
      <div className={`
        flex flex-1 flex-col overflow-hidden min-w-0 transition-all duration-300
        ${isSidebarCollapsed ? 'md:pl-16' : 'md:pl-60'}
        pl-0
      `}>
        {/* Topbar navigation panel */}
        <Topbar 
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenCreateTask={() => handleOpenCreateTask()}
        />

        {/* Scrollable contents pages */}
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 max-w-7xl w-full mx-auto pb-16">
          <Routes>
            <Route 
              path="dashboard" 
              element={
                <Dashboard 
                  onOpenTaskDetail={handleOpenTaskDetail} 
                  onOpenCreateProject={() => setIsCreateProjectOpen(true)}
                />
              } 
            />
            <Route 
              path="projects" 
              element={
                <ProjectsIndex 
                  onOpenCreateProject={() => setIsCreateProjectOpen(true)} 
                />
              } 
            />
            <Route 
              path="projects/:id" 
              element={
                <ProjectBoard 
                  onOpenTaskDetail={handleOpenTaskDetail} 
                  onOpenCreateTask={handleOpenCreateTask}
                />
              } 
            />
            <Route 
              path="search" 
              element={<SearchResults onOpenTaskDetail={handleOpenTaskDetail} />} 
            />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>
      </div>

      {/* Toast notifications portal */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map(toast => {
          const toastIcons = {
            success: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
            error: <ShieldAlert className="h-5 w-5 text-red-400" />,
            info: <Info className="h-5 w-5 text-blue-400" />
          };

          const toastBorders = {
            success: 'border-emerald-950/40 bg-emerald-950/80 text-emerald-200',
            error: 'border-red-950/40 bg-red-950/80 text-red-200',
            info: 'border-blue-950/40 bg-blue-950/80 text-blue-200'
          };

          return (
            <div 
              key={toast.id}
              className={`
                flex items-start gap-3 rounded-xl border p-4.5 shadow-xl backdrop-blur-xs pointer-events-auto
                animate-in slide-in-from-right-10 duration-200
                ${toastBorders[toast.type]}
              `}
            >
              <div className="shrink-0">{toastIcons[toast.type]}</div>
              <p className="text-xs font-semibold leading-normal flex-1 pr-4">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="rounded-md p-1 hover:bg-slate-800/40 text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5 opacity-60" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Modals Register Dialogs */}
      <CreateProjectModal 
        isOpen={isCreateProjectOpen} 
        onClose={() => setIsCreateProjectOpen(false)} 
      />

      <CreateEditTaskModal 
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
        taskToEdit={taskToEdit}
        defaultProjectId={createTaskDefaultProjectId}
        defaultStatus={createTaskDefaultStatus}
      />

      {taskDetailId && (
        <TaskDetailModal 
          isOpen={!!taskDetailId}
          onClose={() => setTaskDetailId(null)}
          taskId={taskDetailId}
          onEditTask={handleOpenEditTask}
        />
      )}

    </div>
  );
};

export default function App() {
  return (
    <TaskFlowProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/*" element={<WorkspaceLayout />} />
        </Routes>
      </BrowserRouter>
    </TaskFlowProvider>
  );
}
