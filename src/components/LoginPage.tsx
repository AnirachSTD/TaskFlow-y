import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layers, Mail, Lock, ShieldAlert, ArrowRight } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

export const LoginPage: React.FC = () => {
  const { loginSimulated, users } = useTaskFlow();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in both email and password.');
      return;
    }

    const success = loginSimulated(email.trim());
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid email address. Please select one of the mock accounts below to log in successfully.');
    }
  };

  const handleShortcutLogin = (mockEmail: string) => {
    setEmail(mockEmail);
    setPassword('password123');
    setError('');
    const success = loginSimulated(mockEmail);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0A0A0C] px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-8 shadow-xl">
        
        {/* Branding Title */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <Layers className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-bold">TaskFlow</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Organize team projects, move Kanban tasks, and sync discussions.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg bg-red-50 dark:bg-red-950/20 p-3.5 text-xs font-semibold text-red-650 dark:text-red-400 border border-red-250 dark:border-red-900/30">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
            <p className="leading-5">{error}</p>
          </div>
        )}

        {/* Credentials Form */}
        <form className="mt-8 space-y-4" onSubmit={handleLogin}>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="email"
                required
                placeholder="e.g. anira@taskflow.app"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
              <a href="#forgot" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300">Forgot password?</a>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-650 py-2.5 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-600 transition-all cursor-pointer bg-blue-600"
          >
            <span>Sign In</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </form>

        {/* Custom Quick Access Helper list to test easily */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-6">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">
            Quick demo account access (No passwords needed)
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {users.slice(0, 4).map((user) => (
              <button
                key={user.id}
                onClick={() => handleShortcutLogin(user.email)}
                type="button"
                className="flex items-center gap-2.5 text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-[#121216]/50 dark:hover:bg-[#121216] p-2 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-900/40 rounded-lg cursor-pointer transition-all"
                title={`Log in as ${user.name}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                  {user.initials}
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Route Paths to registration screen */}
        <div className="text-center pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300">
              Create account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
