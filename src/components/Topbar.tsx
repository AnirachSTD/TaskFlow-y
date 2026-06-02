import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, 
  Menu, 
  Bell, 
  Plus, 
  ChevronDown, 
  Settings, 
  LogOut, 
  User,
  Heart,
  CalendarDays,
  Target
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

interface TopbarProps {
  onOpenMobileSidebar: () => void;
  onOpenCreateTask: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ 
  onOpenMobileSidebar, 
  onOpenCreateTask 
}) => {
  const { currentUser, logoutSimulated, searchQuery, setSearchQuery, projects, tasks } = useTaskFlow();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (e.target.value) {
      navigate(`/search?q=${encodeURIComponent(e.target.value)}`);
    } else {
      navigate('/dashboard');
    }
  };

  const handleLogout = () => {
    logoutSimulated();
    navigate('/login');
  };

  // Mock notifications based on current tasks
  const overdueTasksCount = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    const taskDate = new Date(t.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return taskDate < today;
  }).length;

  const mockAlerts = [
    {
      id: 'n1',
      title: 'Priya Nair commented',
      message: 'Added progress on "Design new homepage hero". Check the board!',
      time: 'Just now',
      unread: true,
      icon: Heart,
      iconColor: 'text-pink-500 bg-pink-50'
    },
    {
      id: 'n2',
      title: 'Task Overdue alert',
      message: overdueTasksCount > 0 
        ? `You have ${overdueTasksCount} overdue tasks needing attention!`
        : 'Nice work! All of your due tasks are currently in shape.',
      time: '2 hours ago',
      unread: overdueTasksCount > 0,
      icon: CalendarDays,
      iconColor: overdueTasksCount > 0 ? 'text-red-500 bg-red-50' : 'text-emerald-500 bg-emerald-50'
    },
    {
      id: 'n3',
      title: 'Mobile App v2 project',
      message: 'Tom completed "Set up navigation stack". Project progress updated.',
      time: 'Yesterday',
      unread: false,
      icon: Target,
      iconColor: 'text-violet-500 bg-violet-50'
    }
  ];

  const unreadCount = mockAlerts.filter(a => a.unread).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-slate-800/50 bg-white dark:bg-[#0F0F12] px-4 md:px-6 shadow-xs text-slate-700 dark:text-slate-200">
      
      {/* Left side: Hamburger (mobile) + Seach */}
      <div className="flex flex-1 items-center gap-4">
        <button
          onClick={onOpenMobileSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white md:hidden cursor-pointer"
          title="Open drawer menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-sm lg:max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4.5 w-4.5 text-slate-400 dark:text-slate-500" />
          </div>
          <input
            type="search"
            placeholder="Search tasks, priorities, or labels..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#16161C] py-2 pl-10 pr-4 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-hidden focus:border-blue-500 focus:bg-white dark:focus:bg-[#1C1C24] dark:focus:border-blue-600 focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-950/50 transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Right side Actions */}
      <div className="flex items-center gap-3">
        
        {/* Quick Add Task Button */}
        <button
          onClick={onOpenCreateTask}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 hover:shadow-md transition-all cursor-pointer"
          title="Quickly create a task"
        >
          <Plus className="h-4.5 w-4.5 shrink-0" />
          <span className="hidden sm:inline">Add Task</span>
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`
              relative flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer
              ${showNotifications 
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#16161C] hover:text-slate-800 dark:hover:text-white'
              }
            `}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-405 bg-red-550 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
              </span>
            )}
          </button>

          {/* Quick Notification Dropdown panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-2 shadow-lg z-50 text-slate-800 dark:text-slate-250">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 px-3 py-2 pb-3">
                <span className="text-sm font-bold text-slate-900 dark:text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/40 max-h-80 overflow-y-auto">
                {mockAlerts.map(alert => {
                  const AlertIcon = alert.icon;
                  let iconColorClass = alert.iconColor;
                  if (iconColorClass.includes('text-pink-500 bg-pink-50')) {
                    iconColorClass = 'text-pink-400 bg-pink-950/40';
                  } else if (iconColorClass.includes('text-red-500 bg-red-50')) {
                    iconColorClass = 'text-red-400 bg-red-950/40';
                  } else if (iconColorClass.includes('text-emerald-500 bg-emerald-50')) {
                    iconColorClass = 'text-emerald-400 bg-emerald-950/40';
                  } else if (iconColorClass.includes('text-violet-500 bg-violet-50')) {
                    iconColorClass = 'text-indigo-400 bg-indigo-950/40';
                  }
                  return (
                    <div key={alert.id} className={`flex gap-3 p-3 transition-colors ${alert.unread ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`}>
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 ${iconColorClass}`}>
                        <AlertIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-250">{alert.title}</p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">{alert.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{alert.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />

        {/* Current user Profile Dropdown menu */}
        {currentUser && (
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50 dark:hover:bg-[#16161C] transition-colors cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-205 shadow-inner">
                {currentUser.initials}
              </div>
              <ChevronDown className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-1 shadow-md z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/80">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{currentUser.name}</p>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{currentUser.email}</p>
                </div>
                
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="h-4 w-4 text-slate-550 dark:text-slate-400" />
                  <span>Account Settings</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-650 dark:hover:text-red-300 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-red-500 dark:text-red-400" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </header>
  );
};
