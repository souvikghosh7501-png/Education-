import React from 'react';
import { Shield, BookOpen, User, Lock, Sun, Moon, Globe, LogOut } from 'lucide-react';
import { Language, Student, AdminUser } from '../types';
import { translations } from '../data/translations';

interface HeaderProps {
  currentPortal: 'student' | 'admin';
  setCurrentPortal: (portal: 'student' | 'admin') => void;
  lang: Language;
  setLang: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  student: Student | null;
  admin: AdminUser | null;
  onOpenStudentAuth: () => void;
  onOpenAdminAuth: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPortal,
  setCurrentPortal,
  lang,
  setLang,
  darkMode,
  setDarkMode,
  student,
  admin,
  onOpenStudentAuth,
  onOpenAdminAuth,
  onLogout,
}) => {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A2D35] bg-[#0F1115]/95 backdrop-blur-md transition-colors text-[#E0E0E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentPortal('student')}>
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>
              {t.appTitle}
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 font-mono font-bold border border-blue-500/30">
                LMS PORTAL
              </span>
            </h1>
            <p className="text-[10px] text-gray-400 hidden sm:block uppercase tracking-wider">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Portal Switcher & User Profile Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">

          {/* Language Toggle */}
          <button
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C1F26] border border-[#2A2D35] hover:border-blue-500/50 text-gray-300 transition"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span>{t.switchLanguage}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-1.5 rounded-lg bg-[#1C1F26] border border-[#2A2D35] text-gray-300 hover:text-white transition"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-400" />}
          </button>

          {/* Portal Segmented Switch */}
          <div className="bg-[#1C1F26] p-1 rounded-lg flex items-center border border-[#2A2D35]">
            <button
              onClick={() => setCurrentPortal('student')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                currentPortal === 'student'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.studentPortal}</span>
            </button>

            <button
              onClick={() => setCurrentPortal('admin')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                currentPortal === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{t.adminPortal}</span>
            </button>
          </div>

          {/* User Status / Login Buttons */}
          {currentPortal === 'student' ? (
            student ? (
              <div className="flex items-center space-x-2 bg-[#15171C] border border-[#2A2D35] pl-3 pr-2 py-1 rounded-lg">
                <div className="text-right hidden md:block">
                  <div className="text-xs font-bold text-white">{student.name}</div>
                  <div className="text-[10px] text-emerald-400 font-mono">{student.class} ({student.stream})</div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1 text-gray-400 hover:text-red-400 hover:bg-[#1C1F26] rounded transition"
                  title={t.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenStudentAuth}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition flex items-center space-x-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>{t.login} / {t.register}</span>
              </button>
            )
          ) : admin ? (
            <div className="flex items-center space-x-2 bg-[#15171C] border border-[#2A2D35] pl-3 pr-2 py-1 rounded-lg">
              <div className="text-right hidden md:block">
                <div className="text-xs font-bold text-white">{admin.name}</div>
                <div className="text-[10px] text-indigo-400 font-mono capitalize">{admin.role} ({admin.operatorId})</div>
              </div>
              <button
                onClick={onLogout}
                className="p-1 text-gray-400 hover:text-red-400 hover:bg-[#1C1F26] rounded transition"
                title={t.logout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAdminAuth}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition flex items-center space-x-1"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.operatorId} Login</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
};
