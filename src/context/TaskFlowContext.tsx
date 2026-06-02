import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Project, Task, Comment, ToastMessage, TaskStatus, TaskPriority } from '../types';
import { initializeMockData, loadDataFromStorage, saveDataToStorage, DEFAULT_USERS } from '../data/mockData';

interface TaskFlowContextType {
  users: User[];
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  starredProjectIds: string[];
  currentUser: User | null;
  toasts: ToastMessage[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
  removeToast: (id: string) => void;
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'commentCount'>) => Task;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  addProject: (projectData: Omit<Project, 'id' | 'createdAt'>) => Project;
  updateProject: (project: Project) => void;
  addComment: (taskId: string, body: string) => void;
  toggleStarProject: (projectId: string) => void;
  loginSimulated: (email: string) => boolean;
  logoutSimulated: () => void;
  signUpSimulated: (name: string, email: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const TaskFlowContext = createContext<TaskFlowContextType | undefined>(undefined);

export const useTaskFlow = () => {
  const context = useContext(TaskFlowContext);
  if (!context) {
    throw new Error('useTaskFlow must be used within a TaskFlowProvider');
  }
  return context;
};

export const TaskFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [starredProjectIds, setStarredProjectIds] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('taskflow_dark_mode');
    return saved === 'true';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('taskflow_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('taskflow_dark_mode', 'false');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  // Initial load
  useEffect(() => {
    initializeMockData();
    refreshLocalState();
  }, []);

  const refreshLocalState = () => {
    const loadedUsers = loadDataFromStorage<User[]>('taskflow_users', DEFAULT_USERS);
    const loadedProjects = loadDataFromStorage<Project[]>('taskflow_projects', []);
    const loadedTasks = loadDataFromStorage<Task[]>('taskflow_tasks', []);
    const loadedComments = loadDataFromStorage<Comment[]>('taskflow_comments', []);
    const loadedStarred = loadDataFromStorage<string[]>('taskflow_starred_projects', []);
    const currentUserId = localStorage.getItem('taskflow_current_user_id');

    setUsers(loadedUsers);
    setProjects(loadedProjects);
    setTasks(loadedTasks);
    setComments(loadedComments);
    setStarredProjectIds(loadedStarred);

    if (currentUserId) {
      const user = loadedUsers.find(u => u.id === currentUserId);
      setCurrentUser(user || loadedUsers[0] || null);
    } else {
      setCurrentUser(null);
    }
  };

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'commentCount'>) => {
    const newTask: Task = {
      ...taskData,
      id: `t_${Date.now()}`,
      commentCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);
    saveDataToStorage('taskflow_tasks', updatedTasks);
    showToast('success', `Task "${newTask.title}" created successfully.`);
    return newTask;
  };

  const updateTask = (updatedTask: Task) => {
    const updatedTasks = tasks.map(t => {
      if (t.id === updatedTask.id) {
        return {
          ...updatedTask,
          updatedAt: new Date().toISOString()
        };
      }
      return t;
    });
    setTasks(updatedTasks);
    saveDataToStorage('taskflow_tasks', updatedTasks);
    showToast('success', `Task updated successfully.`);
  };

  const deleteTask = (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);
    saveDataToStorage('taskflow_tasks', updatedTasks);

    // Clean up comments from that task
    const updatedComments = comments.filter(c => c.taskId !== taskId);
    setComments(updatedComments);
    saveDataToStorage('taskflow_comments', updatedComments);

    showToast('info', `Task "${taskToDelete?.title || 'Unknown'}" was deleted.`);
  };

  const addProject = (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: `p_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const updatedProjects = [...projects, newProject];
    setProjects(updatedProjects);
    saveDataToStorage('taskflow_projects', updatedProjects);

    // Also update users to append to lists if needed
    showToast('success', `Project "${newProject.name}" created.`);
    return newProject;
  };

  const updateProject = (updatedProj: Project) => {
    const updatedProjects = projects.map(p => p.id === updatedProj.id ? updatedProj : p);
    setProjects(updatedProjects);
    saveDataToStorage('taskflow_projects', updatedProjects);
    showToast('success', 'Project updated.');
  };

  const addComment = (taskId: string, body: string) => {
    if (!currentUser) return;

    const newComment: Comment = {
      id: `c_${Date.now()}`,
      taskId,
      authorId: currentUser.id,
      body,
      createdAt: new Date().toISOString()
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    saveDataToStorage('taskflow_comments', updatedComments);

    // increment commentCount for this task
    const updatedTasks = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          commentCount: (t.commentCount || 0) + 1,
          updatedAt: new Date().toISOString()
        };
      }
      return t;
    });
    setTasks(updatedTasks);
    saveDataToStorage('taskflow_tasks', updatedTasks);
    showToast('success', 'Comment added.');
  };

  const toggleStarProject = (projectId: string) => {
    const isStarred = starredProjectIds.includes(projectId);
    const updated = isStarred
      ? starredProjectIds.filter(id => id !== projectId)
      : [...starredProjectIds, projectId];

    setStarredProjectIds(updated);
    saveDataToStorage('taskflow_starred_projects', updated);
    showToast('info', isStarred ? 'Project removed from stars.' : 'Project starred!');
  };

  const loginSimulated = (email: string): boolean => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      localStorage.setItem('taskflow_current_user_id', user.id);
      setCurrentUser(user);
      showToast('success', `Welcome back, ${user.name}!`);
      return true;
    } else {
      showToast('error', 'Authentication failed. Email not found.');
      return false;
    }
  };

  const logoutSimulated = () => {
    localStorage.removeItem('taskflow_current_user_id');
    setCurrentUser(null);
    showToast('info', 'Logged out successfully.');
  };

  const signUpSimulated = (name: string, email: string) => {
    // Generate initials
    const initials = name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'XX';

    const newUser: User = {
      id: `u_${Date.now()}`,
      name,
      email,
      avatarUrl: null,
      initials
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveDataToStorage('taskflow_users', updatedUsers);

    localStorage.setItem('taskflow_current_user_id', newUser.id);
    setCurrentUser(newUser);

    // Automatically join Website Redesign and Mobile App
    const updatedProjects = projects.map(p => {
      if (p.id === 'p1' || p.id === 'p2') {
        return { ...p, memberIds: [...p.memberIds, newUser.id] };
      }
      return p;
    });
    setProjects(updatedProjects);
    saveDataToStorage('taskflow_projects', updatedProjects);

    showToast('success', `Account created! Welcome to TaskFlow, ${name}.`);
  };

  return (
    <TaskFlowContext.Provider
      value={{
        users,
        projects,
        tasks,
        comments,
        starredProjectIds,
        currentUser,
        toasts,
        searchQuery,
        setSearchQuery,
        showToast,
        removeToast,
        addTask,
        updateTask,
        deleteTask,
        addProject,
        updateProject,
        addComment,
        toggleStarProject,
        loginSimulated,
        logoutSimulated,
        signUpSimulated,
        isDarkMode,
        toggleDarkMode
      }}
    >
      {children}
    </TaskFlowContext.Provider>
  );
};
