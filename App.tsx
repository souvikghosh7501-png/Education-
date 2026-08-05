import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StudentPortal } from './components/StudentPortal';
import { AdminPortal } from './components/AdminPortal';
import { StudentAuthModal } from './components/StudentAuthModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { Student, AdminUser, Video, Language } from './types';

export default function App() {
  const [currentPortal, setCurrentPortal] = useState<'student' | 'admin'>('student');
  const [lang, setLang] = useState<Language>('bn');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Active Authenticated Users
  const [student, setStudent] = useState<Student | null>(null);
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  // Active Modals
  const [showStudentAuth, setShowStudentAuth] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  // Apply Dark Mode Class to HTML Root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Check current session on mount and poll periodically for active user & global session_version
  useEffect(() => {
    const checkSession = () => {
      const token = localStorage.getItem('vidya_token');
      if (token) {
        fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then(async (res) => {
            if (res.ok) {
              const data = await res.json();
              const storedVersion = localStorage.getItem('vidya_session_version');

              if (data.role === 'student') {
                // If global session_version increased, forcibly log out student
                if (storedVersion && data.session_version > Number(storedVersion)) {
                  localStorage.removeItem('vidya_token');
                  localStorage.removeItem('vidya_session_version');
                  setStudent(null);
                  alert('🚨 Emergency Force Logout: Your session has been terminated by the Admin. Please log in again.');
                  return;
                }
                localStorage.setItem('vidya_session_version', String(data.session_version || 1));
                setStudent(data.user);
              } else {
                setAdmin(data.user);
              }
            } else if (res.status === 401) {
              const data = await res.json().catch(() => ({}));
              if (data.isEmergencyLogout) {
                alert('🚨 Your session has been terminated by the Admin (Emergency Force Logout). Please log in again.');
              }
              setStudent(null);
              setAdmin(null);
              localStorage.removeItem('vidya_token');
              localStorage.removeItem('vidya_session_version');
            }
          })
          .catch(() => {});
      }
    };

    checkSession();
    const interval = setInterval(checkSession, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleStudentLoginSuccess = (st: Student, token: string) => {
    setStudent(st);
    localStorage.setItem('vidya_token', token);
  };

  const handleAdminLoginSuccess = (adm: AdminUser, token: string) => {
    setAdmin(adm);
    localStorage.setItem('vidya_token', token);
    setCurrentPortal('admin');
  };

  const handleLogout = () => {
    const token = localStorage.getItem('vidya_token');
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setStudent(null);
    setAdmin(null);
    localStorage.removeItem('vidya_token');
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#E0E0E0] font-sans transition-colors flex flex-col justify-between">
      
      {/* Navigation Header */}
      <Header
        currentPortal={currentPortal}
        setCurrentPortal={setCurrentPortal}
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        student={student}
        admin={admin}
        onOpenStudentAuth={() => setShowStudentAuth(true)}
        onOpenAdminAuth={() => setShowAdminAuth(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Body */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex-1">
        {currentPortal === 'student' ? (
          <StudentPortal
            student={student}
            lang={lang}
            onOpenAuth={() => setShowStudentAuth(true)}
            onSelectVideo={(video) => setSelectedVideo(video)}
          />
        ) : (
          <AdminPortal
            admin={admin}
            lang={lang}
            onOpenAuth={() => setShowAdminAuth(true)}
          />
        )}
      </main>

      {/* High Density Footer Status Bar */}
      <footer className="h-8 bg-[#15171C] border-t border-[#2A2D35] px-6 flex items-center justify-between text-[10px] text-gray-500 font-mono uppercase mt-8">
        <div className="flex gap-4">
          <span>SSL: SECURE</span>
          <span>DB: CONNECTED</span>
          <span>LATENCY: 42ms</span>
        </div>
        <div className="flex gap-4">
          <span className="text-green-500 font-semibold">● SERVER 01 - ACTIVE</span>
          <span>VER 2.4.0 (STABLE)</span>
        </div>
      </footer>

      {/* Modals */}
      <StudentAuthModal
        isOpen={showStudentAuth}
        onClose={() => setShowStudentAuth(false)}
        lang={lang}
        onLoginSuccess={handleStudentLoginSuccess}
      />

      <AdminAuthModal
        isOpen={showAdminAuth}
        onClose={() => setShowAdminAuth(false)}
        lang={lang}
        onAdminLoginSuccess={handleAdminLoginSuccess}
      />

      <VideoPlayerModal
        video={selectedVideo}
        student={student}
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        lang={lang}
        onOpenAuth={() => setShowStudentAuth(true)}
      />

    </div>
  );
}
