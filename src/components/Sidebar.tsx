import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Settings, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  LogOut, 
  Plus, 
  Layers 
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (val: boolean) => void;
  onOpenCreateProject: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  isMobileOpen,
  setIsMobileOpen,
  onOpenCreateProject
}) => {
  const { projects, starredProjectIds, currentUser, logoutSimulated } = useTaskFlow();
  const navigate = useNavigate();
  const location = useLocation();

  const starredProjects = projects.filter(p => starredProjectIds.includes(p.id));

  const handleLogout = () => {
    logoutSimulated();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        id="sidebar"
        className={`
          fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-slate-200 dark:border-slate-800/50 bg-white dark:bg-[#121216] text-slate-700 dark:text-slate-205 transition-all duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'md:w-16' : 'md:w-60'}
          w-60
        `}
      >
        {/* Sidebar Header / Logo */}
        <div className={`flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/50 px-4 ${isCollapsed ? 'md:justify-center md:px-0' : ''}`}>
          <div className="flex items-center gap-3 font-semibold text-slate-900 dark:text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <span className="font-sans text-lg font-bold tracking-tight text-slate-900 dark:text-white md:block">
                TaskFlow
              </span>
            )}
          </div>

          {/* Desktop Collapse Trigger */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden h-7 w-7 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-[#ffffff] dark:bg-[#1a1a22] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white md:flex hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4 text-slate-400" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-7">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`
                    flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer
                    ${isActive 
                      ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    }
                    ${isCollapsed ? 'md:justify-center md:px-0' : ''}
                  `}
                  title={item.name}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                  {(!isCollapsed || isMobileOpen) && <span>{item.name}</span>}
                </NavLink>
              );
            })}
          </div>

          {/* Starred Projects List */}
          <div className="space-y-2">
            {(!isCollapsed || isMobileOpen) && (
              <div className="flex items-center justify-between px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Starred Projects</span>
              </div>
            )}
            
            <div className="space-y-1">
              {starredProjects.map((project) => {
                const isActive = location.pathname === `/projects/${project.id}`;
                return (
                  <NavLink
                    key={project.id}
                    to={`/projects/${project.id}`}
                    onClick={() => setIsMobileOpen(false)}
                    className={`
                      flex items-center justify-between rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer
                      ${isActive 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                      }
                      ${isCollapsed ? 'md:justify-center md:px-0' : ''}
                    `}
                    title={project.name}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span 
                        className="h-2 w-2 shrink-0 rounded-full" 
                        style={{ backgroundColor: project.color }}
                      />
                      {(!isCollapsed || isMobileOpen) && (
                        <span className="truncate">{project.name}</span>
                      )}
                    </div>
                    {(!isCollapsed || isMobileOpen) && (
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                    )}
                  </NavLink>
                );
              })}

              {starredProjects.length === 0 && (!isCollapsed || isMobileOpen) && (
                <p className="px-3 text-xs italic text-slate-500">No starred projects</p>
              )}
            </div>
          </div>

          {/* Quick Action Link for active project section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {(!isCollapsed || isMobileOpen) && <span>All Projects</span>}
            </div>
            
            <div className="space-y-1">
              {projects.map((project) => {
                const isActive = location.pathname === `/projects/${project.id}`;
                return (
                  <NavLink
                    key={project.id}
                    to={`/projects/${project.id}`}
                    onClick={() => setIsMobileOpen(false)}
                    className={`
                      flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer
                      ${isActive 
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                      }
                      ${isCollapsed ? 'md:justify-center md:px-0' : ''}
                    `}
                    title={project.name}
                  >
                    <span 
                      className="h-2 w-2 shrink-0 rounded-full" 
                      style={{ backgroundColor: project.color }}
                    />
                    {(!isCollapsed || isMobileOpen) && (
                      <span className="truncate">{project.name}</span>
                    )}
                  </NavLink>
                );
              })}

              {(!isCollapsed || isMobileOpen) && (
                <button
                  onClick={onOpenCreateProject}
                  className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>New Project</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* User profile footbar */}
        {currentUser && (
          <div className="border-t border-slate-200 dark:border-slate-800/50 p-3 flex flex-col gap-1 bg-slate-50 dark:bg-[#16161C]">
            {(!isCollapsed || isMobileOpen) ? (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-gradient-to-tr dark:from-indigo-600 dark:to-blue-600 text-sm font-bold text-slate-800 dark:text-white shadow-inner border border-slate-300 dark:border-none">
                  {currentUser.initials}
                </div>
                <div className="overflow-hidden">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{currentUser.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{currentUser.email}</p>
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <div 
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 dark:bg-gradient-to-tr dark:from-indigo-600 dark:to-blue-600 text-sm font-semibold text-slate-800 dark:text-white shadow-inner cursor-pointer border border-slate-300 dark:border-none"
                  title={`${currentUser.name} (${currentUser.email})`}
                  onClick={() => navigate('/settings')}
                >
                  {currentUser.initials}
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              className={`
                mt-2 flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-650 dark:hover:text-red-300 transition-colors cursor-pointer
                ${isCollapsed ? 'justify-center' : ''}
              `}
              title="Sign out"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {(!isCollapsed || isMobileOpen) && <span>Sign out</span>}
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
