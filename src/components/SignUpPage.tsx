import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layers, User, Mail, Lock, ShieldAlert, ArrowRight } from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

export const SignUpPage: React.FC = () => {
  const { signUpSimulated, users } = useTaskFlow();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Basic validation
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all of the fields.');
      return;
    }

    // 2. Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    // 3. Email uniqueness check
    const exists = users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      setError('An account with this email address already exists.');
      return;
    }

    // 4. Password validation
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Your password confirmation does not match.');
      return;
    }

    // Sign up
    signUpSimulated(name.trim(), email.trim());
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#0A0A0C] px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-8 shadow-xl">
        
        {/* Branding Branding */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <Layers className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-bold">Create Account</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign up to start organizing projects and tasks with TaskFlow.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg bg-red-50 dark:bg-red-950/20 p-3.5 text-xs font-semibold text-red-650 dark:text-red-400 border border-red-250 dark:border-red-900/30">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
            <p className="leading-5">{error}</p>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSignUp}>
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="text"
                required
                placeholder="e.g. Sara Okafor"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="email"
                required
                placeholder="e.g. sara@taskflow.app"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="password"
                required
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Confirm Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </span>
              <input
                type="password"
                required
                placeholder="Retype password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError('');
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-slate-800 dark:text-[#E2E8F0] outline-hidden focus:border-blue-500 focus:ring-0 transition-all shadow-inner"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-all cursor-pointer"
          >
            <span>Register & Start</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </form>

        <div className="text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300">
              Sign in instead
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
