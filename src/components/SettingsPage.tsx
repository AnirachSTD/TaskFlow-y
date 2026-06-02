import React, { useState } from 'react';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  Moon, 
  Sun, 
  CheckCircle2, 
  BookOpen, 
  Heart 
} from 'lucide-react';
import { useTaskFlow } from '../context/TaskFlowContext';

export const SettingsPage: React.FC = () => {
  const { currentUser, showToast, isDarkMode, toggleDarkMode } = useTaskFlow();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [browserAlerts, setBrowserAlerts] = useState(true);
  const [digestAlerts, setDigestAlerts] = useState(false);

  if (!currentUser) return null;

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('success', 'Workspace preferences and profile settings saved successfully.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      
      {/* Header index */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="h-6 w-6 text-blue-500 dark:text-blue-400" />
          <span>Account & Preferences</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your profile, configure daily notifications threshold, and toggle layout appearances.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        
        {/* Left Side: Avatar Panel */}
        <div className="md:col-span-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-md dark:shadow-lg text-center space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-2xl font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-inner">
            {currentUser.initials}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">{currentUser.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{currentUser.email}</p>
          </div>
          <div className="rounded-md bg-slate-100 dark:bg-[#121216]/60 border border-slate-200 dark:border-slate-800/80 py-1.5 px-3 text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Current Session Active
          </div>
          <p className="text-[10px] leading-relaxed text-slate-500 pb-1">
            Avatars are derived automatically from your registration initials fallback credentials.
          </p>
        </div>

        {/* Right Side: Options Form */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSavePreferences} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#16161C] p-6 shadow-md dark:shadow-lg space-y-6">
            
            {/* Visual theme settings */}
            <div className="space-y-3.5 pb-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-[#E2E8F0] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Sun className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                <span>Appearance Theme</span>
              </h3>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white dark:text-white">Dark Theme Mode</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure workspace to use light/dark canvas mode to suit your environment.</p>
                </div>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-slate-300 dark:border-slate-800 transition-colors duration-200 focus:outline-hidden ${
                    isDarkMode ? 'bg-blue-500' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      isDarkMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Notification settings */}
            <div className="space-y-3.5 pb-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-[#E2E8F0] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Bell className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                <span>Notification Subscriptions</span>
              </h3>

              <div className="space-y-3">
                {[
                  {
                    title: 'Email Alert Digests',
                    desc: 'Weekly summary updates and activity logs about starred project boards.',
                    state: emailAlerts,
                    setter: setEmailAlerts
                  },
                  {
                    title: 'Browser Popups notifications',
                    desc: 'Receive immediate visual alerts whenever contributors post comments on your tasks.',
                    state: browserAlerts,
                    setter: setEmailAlerts
                  },
                  {
                    title: 'Overdue Warnings warning digests',
                    desc: 'Daily alert prompts notifying you of tasks approaching deadlines.',
                    state: digestAlerts,
                    setter: setDigestAlerts
                  }
                ].map((item, index) => (
                  <label key={index} className="flex items-start justify-between gap-4 cursor-pointer">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.state}
                      onChange={(e) => item.setter(e.target.checked)}
                      className="h-4.5 w-4.5 rounded-sm border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-[#121216] text-blue-500 focus:ring-0 cursor-pointer shrink-0 mt-1"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Security displays */}
            <div className="space-y-3.5 pb-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-[#E2E8F0] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Shield className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                <span>Security Credentials</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Credentials and session security tokens are maintained safely in the sandboxed preview storage environment. Password modifiers are currently locked in mock settings.
              </p>
            </div>

            {/* Save Buttons */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-bold text-white shadow-xs hover:bg-blue-600 transition-all cursor-pointer"
              >
                Save Preferences
              </button>
            </div>

          </form>

          {/* Quick guide card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-[#121216]/30 p-5 shadow-inner space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              <span>Helper Manual tip</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              TaskFlow relies on modular layout models. To switch between active user profiles, click the user bubble located inside the bottom side menu, sign out, and pick Marcus, Priya or Sara's credentials instantly!
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
