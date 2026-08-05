import React, { useState, useEffect } from 'react';
import {
  Users, Video as VideoIcon, Folder as FolderIcon, FileText, ShieldAlert, Settings,
  Plus, Search, Edit3, Trash2, Lock, Unlock, CheckCircle2, AlertTriangle, Shield, RefreshCw, X, Save, LogOut, Laptop, Bell, Upload, Link, FileVideo
} from 'lucide-react';
import { AdminUser, Student, Video, Folder, PdfNote, Announcement, UnauthorizedAccessLog, AuditLog, Language, StudentClass, StudentStream, PermissionType } from '../types';
import { translations } from '../data/translations';

interface AdminPortalProps {
  admin: AdminUser | null;
  lang: Language;
  onOpenAuth: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  admin,
  lang,
  onOpenAuth,
}) => {
  const t = translations[lang];

  // Active Tab inside Admin Portal
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'videos' | 'folders' | 'pdfs' | 'announcements' | 'security'>('overview');

  // Backend Data
  const [reports, setReports] = useState<any>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [pdfNotes, setPdfNotes] = useState<PdfNote[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [unauthorizedLogs, setUnauthorizedLogs] = useState<UnauthorizedAccessLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // New Announcement Form Fields
  const [ancTitle, setAncTitle] = useState('');
  const [ancMessage, setAncMessage] = useState('');
  const [ancTargetClass, setAncTargetClass] = useState<string>('All');
  const [ancPriority, setAncPriority] = useState<'info' | 'warning' | 'urgent'>('info');

  // Search & Filter
  const [searchStudent, setSearchStudent] = useState('');
  const [filterClass, setFilterClass] = useState<string>('All');

  // Modals & Opened Folder State
  const [openedFolder, setOpenedFolder] = useState<Folder | null>(null);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);
  const [showAddFolderModal, setShowAddFolderModal] = useState(false);
  const [showAddPdfModal, setShowAddPdfModal] = useState(false);
  const [selectedVideoForAccess, setSelectedVideoForAccess] = useState<Video | null>(null);

  // Edit Permission Modal Fields
  const [permType, setPermType] = useState<PermissionType>('1 Year');
  const [permStart, setPermStart] = useState('');
  const [permExpiry, setPermExpiry] = useState('');
  const [isBlocked, setIsBlocked] = useState(false);

  // New Video Form Fields
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidDesc, setNewVidDesc] = useState('');
  const [newVidThumb, setNewVidThumb] = useState('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop');
  const [newVidUrl, setNewVidUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [newVidClass, setNewVidClass] = useState<StudentClass>('Class 12');
  const [newVidStream, setNewVidStream] = useState<StudentStream>('Science');
  const [newVidFolder, setNewVidFolder] = useState('');
  const [newVidDuration, setNewVidDuration] = useState('20:00');
  const [accessMode, setAccessMode] = useState<'all' | 'selected'>('all');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  // New Folder Form Fields
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderClass, setNewFolderClass] = useState<StudentClass>('Class 12');
  const [newFolderSubject, setNewFolderSubject] = useState('');

  // New PDF Form Fields
  const [newPdfTitle, setNewPdfTitle] = useState('');
  const [newPdfUrl, setNewPdfUrl] = useState('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
  const [newPdfClass, setNewPdfClass] = useState<StudentClass>('Class 12');
  const [newPdfStream, setNewPdfStream] = useState<StudentStream>('Science');
  const [newPdfFolder, setNewPdfFolder] = useState('');
  const [newPdfDownloadAllowed, setNewPdfDownloadAllowed] = useState(true);

  // Storage Video & PDF Upload States
  const [vidSourceType, setVidSourceType] = useState<'storage' | 'url'>('storage');
  const [uploadedVidFileName, setUploadedVidFileName] = useState('');
  const [uploadedVidFileSize, setUploadedVidFileSize] = useState('');
  const [isVidUploading, setIsVidUploading] = useState(false);

  const [pdfSourceType, setPdfSourceType] = useState<'storage' | 'url'>('storage');
  const [uploadedPdfFileName, setUploadedPdfFileName] = useState('');
  const [uploadedPdfFileSize, setUploadedPdfFileSize] = useState('');
  const [isPdfUploading, setIsPdfUploading] = useState(false);

  // Video File Upload Handler from Device Storage
  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsVidUploading(true);
    setUploadedVidFileName(file.name);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    setUploadedVidFileSize(`${sizeInMB} MB`);

    if (!newVidTitle) {
      setNewVidTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setNewVidUrl(result);
      }
      setIsVidUploading(false);
    };
    reader.readAsDataURL(file);

    // Auto-detect video duration
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = URL.createObjectURL(file);
    tempVideo.onloadedmetadata = () => {
      URL.revokeObjectURL(tempVideo.src);
      const mins = Math.floor(tempVideo.duration / 60);
      const secs = Math.floor(tempVideo.duration % 60);
      setNewVidDuration(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
    };
  };

  // PDF File Upload Handler from Device Storage
  const handlePdfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsPdfUploading(true);
    setUploadedPdfFileName(file.name);
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    setUploadedPdfFileSize(`${sizeInMB} MB`);

    if (!newPdfTitle) {
      setNewPdfTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setNewPdfUrl(result);
      }
      setIsPdfUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // Access Control Modal State
  const [editAccessMode, setEditAccessMode] = useState<'all' | 'selected'>('all');
  const [editAccessStudentIds, setEditAccessStudentIds] = useState<string[]>([]);

  // Refresh data
  const fetchData = () => {
    fetch('/api/admin/reports').then((res) => res.json()).then((d) => setReports(d)).catch(() => {});
    fetch('/api/students').then((res) => res.json()).then((d) => setStudents(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/videos').then((res) => res.json()).then((d) => setVideos(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/folders').then((res) => res.json()).then((d) => setFolders(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/pdf-notes').then((res) => res.json()).then((d) => setPdfNotes(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/announcements').then((res) => res.json()).then((d) => setAnnouncements(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/admin/unauthorized-logs').then((res) => res.json()).then((d) => setUnauthorizedLogs(Array.isArray(d) ? d : [])).catch(() => {});
    fetch('/api/admin/audit-logs').then((res) => res.json()).then((d) => setAuditLogs(Array.isArray(d) ? d : [])).catch(() => {});
  };

  useEffect(() => {
    if (admin) {
      fetchData();
    }
  }, [admin]);

  if (!admin) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center shadow-xl space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.adminPortal} Restricted Access</h2>
        <p className="text-xs text-slate-500">
          শিক্ষার্থী তথ্য, ভিডিও অ্যাক্সেস কন্ট্রোল এবং সিকিউরিটি লগ দেখতে আপনার Operator ID দিয়ে লগইন করুন।
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition"
        >
          {t.operatorId} Login
        </button>
      </div>
    );
  }

  // Save Student Permission
  const handleSaveStudentPermission = async () => {
    if (!selectedStudentForEdit) return;

    try {
      const res = await fetch(`/api/students/${selectedStudentForEdit.id}/permission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          permissionType: permType,
          permissionStart: permStart,
          permissionExpiry: permExpiry,
          isBlocked,
        }),
      });
      if (res.ok) {
        setSelectedStudentForEdit(null);
        fetchData();
      }
    } catch (err) {}
  };

  // Toggle Block Student
  const handleToggleBlock = async (student: Student) => {
    try {
      await fetch(`/api/students/${student.id}/permission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBlocked: !student.isBlocked }),
      });
      fetchData();
    } catch (err) {}
  };

  // Create Video
  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newVidTitle,
          description: newVidDesc,
          thumbnail: newVidThumb,
          videoUrl: newVidUrl,
          studentClass: newVidClass,
          stream: newVidStream,
          folderId: newVidFolder || folders[0]?.id || 'fld-12-ca',
          duration: newVidDuration,
          allowedStudentIds: accessMode === 'all' ? 'all' : selectedStudentIds,
        }),
      });
      if (res.ok) {
        setShowAddVideoModal(false);
        setNewVidTitle('');
        setNewVidDesc('');
        setNewVidUrl('');
        setUploadedVidFileName('');
        setUploadedVidFileSize('');
        setIsVidUploading(false);
        fetchData();
      }
    } catch (err) {}
  };

  // Create Folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newFolderName,
          studentClass: newFolderClass,
          subject: newFolderSubject || newFolderName,
        }),
      });
      if (res.ok) {
        setShowAddFolderModal(false);
        setNewFolderName('');
        fetchData();
      }
    } catch (err) {}
  };

  // Delete Student
  const handleDeleteStudent = async (studentId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete student "${name}"? All access records for this student will be removed.`)) return;
    try {
      const res = await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete student.');
      }
    } catch (err) {
      alert('Error deleting student account.');
    }
  };

  // Delete Folder
  const handleDeleteFolder = async (folderId: string, name: string) => {
    if (!confirm(`Are you sure you want to delete folder "${name}"? All files and videos inside will also be removed.`)) return;
    try {
      const res = await fetch(`/api/folders/${folderId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        if (openedFolder?.id === folderId) {
          setOpenedFolder(null);
        }
        fetchData();
      } else {
        alert(data.error || 'Failed to delete folder.');
      }
    } catch (err) {
      alert('Error deleting folder.');
    }
  };

  // Create Announcement
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ancTitle || !ancMessage) return;
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: ancTitle,
          message: ancMessage,
          targetClass: ancTargetClass,
          priority: ancPriority,
        }),
      });
      if (res.ok) {
        setAncTitle('');
        setAncMessage('');
        fetchData();
      }
    } catch (err) {}
  };

  // Delete Announcement
  const handleDeleteAnnouncement = async (announcementId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete announcement "${title}"?`)) return;
    try {
      const res = await fetch(`/api/announcements/${announcementId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete announcement.');
      }
    } catch (err) {
      alert('Error deleting announcement.');
    }
  };

  // Delete Video
  const handleDeleteVideo = async (videoId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete video "${title}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/videos/${videoId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete video.');
      }
    } catch (err) {
      alert('Error deleting video.');
    }
  };

  // Delete PDF Note
  const handleDeletePdf = async (pdfId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete file/note "${title}"?`)) return;
    try {
      const res = await fetch(`/api/pdf-notes/${pdfId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        fetchData();
      } else {
        alert(data.error || 'Failed to delete PDF Note.');
      }
    } catch (err) {
      alert('Error deleting PDF Note.');
    }
  };

  // Create PDF Note
  const handleCreatePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetFolder = newPdfFolder || openedFolder?.id || folders[0]?.id || 'fld-12-ca';
      const res = await fetch('/api/pdf-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newPdfTitle,
          fileUrl: newPdfUrl,
          studentClass: newPdfClass,
          stream: newPdfStream,
          folderId: targetFolder,
          downloadAllowed: newPdfDownloadAllowed,
        }),
      });
      if (res.ok) {
        setShowAddPdfModal(false);
        setNewPdfTitle('');
        setNewPdfUrl('');
        setUploadedPdfFileName('');
        setUploadedPdfFileSize('');
        setIsPdfUploading(false);
        fetchData();
      }
    } catch (err) {}
  };

  // Save Video Access Control / Whitelist
  const handleSaveVideoAccess = async () => {
    if (!selectedVideoForAccess) return;
    try {
      const res = await fetch(`/api/videos/${selectedVideoForAccess.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          allowedStudentIds: editAccessMode === 'all' ? 'all' : editAccessStudentIds,
        }),
      });
      if (res.ok) {
        setSelectedVideoForAccess(null);
        fetchData();
      }
    } catch (err) {}
  };

  // Emergency Logout
  const handleEmergencyLogout = async () => {
    if (confirm('🚨 Are you sure you want to forcibly logout all active student sessions across all devices?\n\nআপনি কি নিশ্চিত যে এক ক্লিকে সকল শিক্ষার্থীর সক্রিয় সেশন ফোর্স লগআউট করতে চান?')) {
      try {
        const res = await fetch('/api/admin/emergency-logout-all', { method: 'POST' });
        const data = await res.json();
        if (res.ok) {
          alert('🚨 ' + (data.message || 'সকল শিক্ষার্থী অ্যাকাউন্ট সফলভাবে ফোর্স লগআউট করা হয়েছে!'));
          fetchData();
        } else {
          alert(data.error || 'Emergency logout failed.');
        }
      } catch (err) {
        alert('Error executing emergency logout.');
      }
    }
  };

  const filteredStudentsList = students.filter((s) => {
    const searchMatch =
      s.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
      s.mobile.includes(searchStudent) ||
      s.email.toLowerCase().includes(searchStudent.toLowerCase());
    const classMatch = filterClass === 'All' || s.class === filterClass;
    return searchMatch && classMatch;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-[#15171C] rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#2A2D35]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-blue-400">
            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>
            <Shield className="w-4 h-4 text-blue-400" />
            <span>{admin.role.toUpperCase()} LMS CONTROL CONSOLE</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold mt-1 tracking-tight text-white">{t.adminPortal} Dashboard</h2>
          <p className="text-xs text-gray-400 mt-1 font-mono">Operator ID: {admin.operatorId} | Session: SSL SECURE</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleEmergencyLogout}
            className="px-4 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-400 font-bold text-xs shadow transition flex items-center space-x-1.5"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{t.emergencyLogoutBtn}</span>
          </button>

          <button
            onClick={fetchData}
            className="p-2.5 rounded-lg bg-[#1C1F26] border border-[#2A2D35] hover:bg-[#252932] text-gray-300 transition"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex overflow-x-auto space-x-2 p-1.5 bg-[#15171C] rounded-xl border border-[#2A2D35]">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'overview'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Laptop className="w-4 h-4" />
          <span>{t.overview}</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'students'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t.studentMgmt} ({students.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('videos')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'videos'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <VideoIcon className="w-4 h-4" />
          <span>{t.videoMgmt} ({videos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('folders')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'folders'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <FolderIcon className="w-4 h-4" />
          <span>{t.folderMgmt} ({folders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pdfs')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'pdfs'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>PDF Study Notes ({pdfNotes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'announcements'
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Notices & Announcements ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center space-x-2 shrink-0 ${
            activeTab === 'security'
              ? 'bg-red-600/20 text-red-400 border border-red-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-red-400" />
          <span>{t.securityLogs} ({unauthorizedLogs.length})</span>
        </button>
      </div>

      {/* OVERVIEW STATS TAB */}
      {activeTab === 'overview' && reports && (
        <div className="space-y-6">
          {/* Emergency Admin Session Control Banner */}
          <div className="p-4 bg-red-950/30 rounded-xl border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-red-950/20">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
                <span>Emergency Admin Session Control</span>
              </h3>
              <p className="text-xs text-gray-300">
                জরুরি প্রয়োজনে ১-ক্লিকে সব শিক্ষার্থীর সক্রিয় সেশন তাৎক্ষণিক বাতিল (Logout) করুন।
              </p>
            </div>
            <button
              onClick={handleEmergencyLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg shadow-md transition flex items-center space-x-2 shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>এক ক্লিকে সব Student-এর Session Logout</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#15171C] border border-[#2A2D35] p-4 rounded-xl">
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{t.totalStudents}</div>
              <div className="text-2xl font-bold mt-1 text-white">{reports.totalStudents}</div>
              <div className="text-[10px] text-green-500 mt-1 font-mono">Active: {reports.activeStudents}</div>
            </div>

            <div className="bg-[#15171C] border border-[#2A2D35] p-4 rounded-xl">
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{t.totalVideos}</div>
              <div className="text-2xl font-bold mt-1 text-blue-400">{reports.totalVideos}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">Folders: {reports.totalFolders}</div>
            </div>

            <div className="bg-[#15171C] border border-[#2A2D35] p-4 rounded-xl">
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{t.totalViews}</div>
              <div className="text-2xl font-bold mt-1 text-indigo-400">{reports.totalViews}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">Playback Requests</div>
            </div>

            <div className="bg-[#15171C] border border-[#2A2D35] p-4 rounded-xl">
              <div className="text-[10px] text-red-400 uppercase font-bold tracking-wider">{t.unauthorizedAttempts}</div>
              <div className="text-2xl font-bold mt-1 text-red-500">{reports.unauthorizedAttemptsCount}</div>
              <div className="text-[10px] text-red-400/80 mt-1 font-mono">Violations Logged</div>
            </div>
          </div>

          {/* Audit Logs Feed & Security Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Security Alerts Stream */}
            <div className="lg:col-span-2 bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between border-b border-[#2A2D35] pb-3">
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  <span>Security Violation Log Feed</span>
                </span>
                <span className="text-[10px] font-mono text-gray-500">REAL-TIME MONITOR</span>
              </h3>

              <div className="space-y-2.5 font-mono text-[11px]">
                {unauthorizedLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="p-3 bg-[#0F1115] border-l-2 border-red-500 rounded-r border-t border-b border-r border-[#2A2D35]">
                    <div className="text-red-400 font-bold flex justify-between">
                      <span>UNAUTHORIZED ATTEMPT — {log.studentName} ({log.mobile})</span>
                      <span className="text-gray-500">{log.timestamp}</span>
                    </div>
                    <div className="text-gray-300 mt-1">Target Video: {log.videoTitle}</div>
                    <div className="text-gray-500 mt-0.5">Reason: {log.reason} | Device: {log.device} (IP: {log.ip})</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Log Activities */}
            <div className="bg-[#15171C] border border-[#2A2D35] rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-[#2A2D35] pb-3 flex items-center justify-between">
                <span>System Audit Logs</span>
                <span className="text-[10px] text-blue-400 font-mono">ACTIVE</span>
              </h3>

              <div className="space-y-2.5 font-mono text-[11px]">
                {auditLogs.slice(0, 5).map((aLog) => (
                  <div key={aLog.id} className="p-2.5 bg-[#0F1115] border-l-2 border-blue-500 rounded-r border-t border-b border-r border-[#2A2D35]">
                    <div className="text-blue-400 font-bold flex justify-between">
                      <span>{aLog.action.toUpperCase()}</span>
                      <span className="text-gray-500">{aLog.timestamp}</span>
                    </div>
                    <div className="text-gray-300 mt-0.5">Operator: {aLog.operatorId}</div>
                    <div className="text-gray-500 mt-0.5">{aLog.details}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* STUDENT MANAGEMENT TAB */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search Student Name, Mobile, Email or ID..."
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs focus:border-blue-500 outline-none"
              />
            </div>

            <div className="flex space-x-1 bg-[#1C1F26] p-1 rounded-lg border border-[#2A2D35]">
              <button
                onClick={() => setFilterClass('All')}
                className={`px-3 py-1 rounded text-xs font-bold ${filterClass === 'All' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterClass('Class 11')}
                className={`px-3 py-1 rounded text-xs font-bold ${filterClass === 'Class 11' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Class 11
              </button>
              <button
                onClick={() => setFilterClass('Class 12')}
                className={`px-3 py-1 rounded text-xs font-bold ${filterClass === 'Class 12' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Class 12
              </button>
            </div>
          </div>

          {/* High Density Students Table */}
          <div className="bg-[#15171C] rounded-xl border border-[#2A2D35] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0F1115] border-b border-[#2A2D35] text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-4 py-3">{t.studentName}</th>
                    <th className="px-4 py-3">{t.mobileNumber}</th>
                    <th className="px-4 py-3">{t.classAndStream}</th>
                    <th className="px-4 py-3">{t.permissionType}</th>
                    <th className="px-4 py-3">{t.permissionExpiry}</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">{t.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2D35]">
                  {filteredStudentsList.map((st) => (
                    <tr key={st.id} className="hover:bg-[#1C1F26] transition-colors">
                      <td className="px-4 py-3 font-semibold text-white">
                        <div>{st.name}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{st.email}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-300">{st.mobile}</td>
                      <td className="px-4 py-3">
                        <span className="bg-[#1C1F26] border border-[#2A2D35] text-gray-300 px-2 py-0.5 rounded text-[10px] font-mono">
                          {st.class} - {st.stream}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-emerald-400 font-semibold font-mono">
                          {st.permissionType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-400">{st.permissionExpiry}</td>
                      <td className="px-4 py-3">
                        {st.isBlocked ? (
                          <span className="text-red-500 font-bold text-[11px] flex items-center space-x-1">
                            <Lock className="w-3 h-3" />
                            <span>BLOCKED</span>
                          </span>
                        ) : (
                          <span className="text-green-500 font-bold text-[11px] flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>ACTIVE</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSelectedStudentForEdit(st);
                            setPermType(st.permissionType);
                            setPermStart(st.permissionStart);
                            setPermExpiry(st.permissionExpiry);
                            setIsBlocked(st.isBlocked);
                          }}
                          className="text-blue-400 hover:underline font-semibold text-xs"
                        >
                          Permission
                        </button>

                        <button
                          onClick={() => handleToggleBlock(st)}
                          className={`font-semibold text-xs ${
                            st.isBlocked ? 'text-emerald-400 hover:underline' : 'text-amber-400 hover:underline'
                          }`}
                        >
                          {st.isBlocked ? t.unblockStudent : t.blockStudent}
                        </button>

                        <button
                          onClick={() => handleDeleteStudent(st.id, st.name)}
                          className="text-red-400 hover:underline font-semibold text-xs"
                          title="Delete Student Account"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIDEO MANAGEMENT TAB */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">{t.videoMgmt}</h3>
            <button
              onClick={() => {
                setNewVidFolder(folders[0]?.id || '');
                setShowAddVideoModal(true);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t.uploadNewVideo}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((vid) => {
              const fld = folders.find((f) => f.id === vid.folderId);
              return (
                <div key={vid.id} className="p-4 bg-[#15171C] rounded-xl border border-[#2A2D35] flex flex-col justify-between space-y-3 shadow-sm">
                  <div className="flex space-x-3">
                    <img src={vid.thumbnail} alt={vid.title} className="w-32 h-20 object-cover rounded-lg bg-[#0F1115] border border-[#2A2D35] shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="text-xs font-bold text-white truncate">{vid.title}</h4>
                      <p className="text-[10px] text-gray-400 font-mono">{vid.class} ({vid.stream}) • Folder: {fld?.name || 'General'}</p>
                      
                      <div className="text-[10px] font-semibold text-blue-400">
                        Access: {vid.allowedStudentIds === 'all' ? 'All Class Students' : `Whitelisted (${vid.allowedStudentIds.length} Students)`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2D35]">
                    <button
                      onClick={() => {
                        setSelectedVideoForAccess(vid);
                        if (vid.allowedStudentIds === 'all') {
                          setEditAccessMode('all');
                          setEditAccessStudentIds([]);
                        } else {
                          setEditAccessMode('selected');
                          setEditAccessStudentIds(Array.isArray(vid.allowedStudentIds) ? vid.allowedStudentIds : []);
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-[#1C1F26] border border-[#2A2D35] text-blue-400 hover:text-white text-[11px] font-bold transition flex items-center space-x-1"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Video Access Control</span>
                    </button>

                    <button
                      onClick={() => handleDeleteVideo(vid.id, vid.title)}
                      className="px-2.5 py-1 rounded bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-[11px] font-bold transition flex items-center space-x-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete Video</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FOLDERS TAB */}
      {activeTab === 'folders' && (
        <div className="space-y-4">
          
          {/* If NO folder is currently opened: Show Folders Grid */}
          {!openedFolder ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">{t.folderMgmt}</h3>
                  <p className="text-[11px] text-gray-400">ফোল্ডার ওপেন করতে যেকোনো ফোল্ডারে ক্লিক করুন।</p>
                </div>
                <button
                  onClick={() => setShowAddFolderModal(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Folder</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {folders.map((f) => {
                  const folderVidCount = videos.filter((v) => v.folderId === f.id).length;
                  const folderPdfCount = pdfNotes.filter((p) => p.folderId === f.id).length;

                  return (
                    <div
                      key={f.id}
                      onClick={() => setOpenedFolder(f)}
                      className="p-5 bg-[#15171C] rounded-2xl border border-[#2A2D35] hover:border-blue-500/60 hover:bg-[#1C1F26] transition-all cursor-pointer space-y-3 group shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center group-hover:scale-105 transition">
                          <FolderIcon className="w-5 h-5" />
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0F1115] text-gray-400 border border-[#2A2D35]">
                            {f.class}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFolder(f.id, f.name);
                            }}
                            className="p-1 rounded bg-red-600/10 hover:bg-red-600/30 text-red-400 transition"
                            title="Delete Folder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-white group-hover:text-blue-400 transition">{f.name}</h4>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{f.subject}</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono pt-2 border-t border-[#2A2D35]">
                        <span>{folderVidCount} Videos</span>
                        <span>{folderPdfCount} Files/Notes</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* OPENED FOLDER VIEW */
            <div className="space-y-6 bg-[#15171C] p-6 rounded-2xl border border-[#2A2D35] shadow-lg">
              
              {/* Folder Detail Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A2D35] pb-4">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setOpenedFolder(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#1C1F26] border border-[#2A2D35] text-gray-300 hover:text-white text-xs font-bold transition flex items-center space-x-1"
                  >
                    <span>← Back to Folders List</span>
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <FolderIcon className="w-5 h-5 text-blue-400" />
                      <span>{openedFolder.name}</span>
                    </h3>
                    <p className="text-xs text-gray-400 font-mono">
                      {openedFolder.class} • Subject: {openedFolder.subject}
                    </p>
                  </div>
                </div>

                {/* Actions inside opened folder */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setNewVidFolder(openedFolder.id);
                      setNewVidClass(openedFolder.class);
                      setNewVidStream(openedFolder.stream);
                      setShowAddVideoModal(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Video / Link</span>
                  </button>

                  <button
                    onClick={() => {
                      setNewPdfFolder(openedFolder.id);
                      setShowAddPdfModal(true);
                    }}
                    className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload File / PDF Note</span>
                  </button>

                  <button
                    onClick={() => handleDeleteFolder(openedFolder.id, openedFolder.name)}
                    className="px-3 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 font-bold text-xs transition flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Folder</span>
                  </button>
                </div>
              </div>

              {/* Videos inside Opened Folder */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                  <span>Folder Videos ({videos.filter((v) => v.folderId === openedFolder.id).length})</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videos
                    .filter((v) => v.folderId === openedFolder.id)
                    .map((vid) => (
                      <div key={vid.id} className="p-4 bg-[#0F1115] rounded-xl border border-[#2A2D35] flex flex-col justify-between space-y-3">
                        <div className="flex space-x-3">
                          <img src={vid.thumbnail} alt={vid.title} className="w-28 h-18 object-cover rounded-lg bg-[#15171C] border border-[#2A2D35] shrink-0" />
                          <div className="flex-1 min-w-0 space-y-1">
                            <h5 className="text-xs font-bold text-white truncate">{vid.title}</h5>
                            <p className="text-[10px] text-gray-400 font-mono">Duration: {vid.duration} • Views: {vid.viewsCount}</p>
                            <div className="text-[10px] font-semibold text-blue-400">
                              Access: {vid.allowedStudentIds === 'all' ? 'All Class Students' : `Whitelisted (${vid.allowedStudentIds.length} Students)`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#2A2D35]">
                          <button
                            onClick={() => {
                              setSelectedVideoForAccess(vid);
                              if (vid.allowedStudentIds === 'all') {
                                setEditAccessMode('all');
                                setEditAccessStudentIds([]);
                              } else {
                                setEditAccessMode('selected');
                                setEditAccessStudentIds(Array.isArray(vid.allowedStudentIds) ? vid.allowedStudentIds : []);
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-[#1C1F26] border border-[#2A2D35] text-blue-400 hover:text-white text-[11px] font-bold transition flex items-center space-x-1"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Video Access Control</span>
                          </button>

                          <button
                            onClick={() => handleDeleteVideo(vid.id, vid.title)}
                            className="px-2.5 py-1 rounded bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-[11px] font-bold transition flex items-center space-x-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete Video</span>
                          </button>
                        </div>
                      </div>
                    ))}

                  {videos.filter((v) => v.folderId === openedFolder.id).length === 0 && (
                    <div className="col-span-2 text-center py-8 bg-[#0F1115] rounded-xl border border-[#2A2D35] text-gray-400 text-xs">
                      এই ফোল্ডারে কোনো ভিডিও পাওয়া যায়নি। উপরের "Add Video / Link" বাটনে ক্লিক করে নতুন ভিডিও যুক্ত করুন।
                    </div>
                  )}
                </div>
              </div>

              {/* Files / PDF Notes inside Opened Folder */}
              <div className="space-y-3 pt-4 border-t border-[#2A2D35]">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Folder Files & Study Materials ({pdfNotes.filter((p) => p.folderId === openedFolder.id).length})
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pdfNotes
                    .filter((p) => p.folderId === openedFolder.id)
                    .map((pdf) => (
                      <div key={pdf.id} className="p-3.5 bg-[#0F1115] rounded-xl border border-[#2A2D35] flex items-center justify-between space-x-3">
                        <div className="flex items-center space-x-3 min-w-0">
                          <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-white truncate">{pdf.title}</h5>
                            <p className="text-[10px] text-gray-400 font-mono">Uploaded: {pdf.uploadedAt}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          <a
                            href={pdf.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded bg-blue-600/20 border border-blue-500/30 text-blue-400 text-[11px] font-bold hover:bg-blue-600 hover:text-white transition"
                          >
                            View
                          </a>

                          <button
                            onClick={() => handleDeletePdf(pdf.id, pdf.title)}
                            className="p-1.5 rounded bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 transition"
                            title="Delete File"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                  {pdfNotes.filter((p) => p.folderId === openedFolder.id).length === 0 && (
                    <div className="col-span-2 text-center py-6 bg-[#0F1115] rounded-xl border border-[#2A2D35] text-gray-400 text-xs">
                      এই ফোল্ডারে কোনো পিডিএফ স্টাডি মেটেরিয়াল ফাইল পাওয়া যায়নি।
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* PDF NOTES MANAGEMENT TAB */}
      {activeTab === 'pdfs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">PDF Study Notes & Materials</h3>
              <p className="text-[11px] text-gray-400">ম্যানেজ করুন এবং অপ্রয়োজনীয় যেকোনো পিডিএফ স্টাডি ফাইল ডিলিট করুন।</p>
            </div>
            <button
              onClick={() => {
                setNewPdfFolder(folders[0]?.id || '');
                setShowAddPdfModal(true);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Upload PDF Note</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pdfNotes.map((pdf) => {
              const fld = folders.find((f) => f.id === pdf.folderId);
              return (
                <div key={pdf.id} className="p-4 bg-[#15171C] rounded-xl border border-[#2A2D35] flex items-center justify-between space-x-3 shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h4 className="text-xs font-bold text-white truncate">{pdf.title}</h4>
                      <p className="text-[10px] text-gray-400 font-mono">
                        {pdf.class} • Folder: <span className="text-blue-400">{fld?.name || 'General'}</span>
                      </p>
                      <p className="text-[10px] text-gray-500 font-mono">Uploaded: {pdf.uploadedAt}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <a
                      href={pdf.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1.5 rounded bg-blue-600/20 border border-blue-500/30 text-blue-400 text-xs font-bold hover:bg-blue-600 hover:text-white transition"
                    >
                      View
                    </a>

                    <button
                      onClick={() => handleDeletePdf(pdf.id, pdf.title)}
                      className="px-2.5 py-1.5 rounded bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 text-xs font-bold transition flex items-center space-x-1"
                      title="Delete File"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {pdfNotes.length === 0 && (
              <div className="col-span-2 text-center py-10 bg-[#15171C] rounded-xl border border-[#2A2D35] text-gray-400 text-xs">
                কোনো পিডিএফ স্টাডি মেটেরিয়াল আপলোড করা হয়নি।
              </div>
            )}
          </div>
        </div>
      )}

      {/* NOTICES & ANNOUNCEMENTS TAB */}
      {activeTab === 'announcements' && (
        <div className="space-y-6">
          {/* Post New Announcement Form */}
          <div className="p-5 bg-[#15171C] rounded-xl border border-[#2A2D35] space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Bell className="w-4 h-4 text-blue-400" />
              <span>Post New Notice / Announcement</span>
            </h3>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-gray-400 mb-1">Notice Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Next Class Routine & Test Schedule"
                    value={ancTitle}
                    onChange={(e) => setAncTitle(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Target Class</label>
                  <select
                    value={ancTargetClass}
                    onChange={(e) => setAncTargetClass(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                  >
                    <option value="All">All Classes</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Notice Details / Message *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Type announcement details for students..."
                  value={ancMessage}
                  onChange={(e) => setAncMessage(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-400 font-semibold text-[11px]">Priority:</span>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="priority"
                      checked={ancPriority === 'info'}
                      onChange={() => setAncPriority('info')}
                    />
                    <span className="text-blue-400 font-bold">Info</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="priority"
                      checked={ancPriority === 'warning'}
                      onChange={() => setAncPriority('warning')}
                    />
                    <span className="text-amber-400 font-bold">Warning</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="priority"
                      checked={ancPriority === 'urgent'}
                      onChange={() => setAncPriority('urgent')}
                    />
                    <span className="text-red-400 font-bold">Urgent</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow transition"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>

          {/* List of Active Announcements */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Active Announcements ({announcements.length})
            </h3>

            <div className="space-y-3">
              {announcements.map((anc) => (
                <div
                  key={anc.id}
                  className={`p-4 rounded-xl border flex items-start justify-between space-x-4 ${
                    anc.priority === 'urgent'
                      ? 'bg-red-950/20 border-red-500/40 text-red-200'
                      : anc.priority === 'warning'
                      ? 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                      : 'bg-[#15171C] border-[#2A2D35] text-gray-200'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-white truncate">{anc.title}</h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#0F1115] border border-[#2A2D35] text-gray-400">
                        {anc.targetClass}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">{anc.date}</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line">{anc.message}</p>
                  </div>

                  <button
                    onClick={() => handleDeleteAnnouncement(anc.id, anc.title)}
                    className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 text-xs font-bold transition flex items-center space-x-1 shrink-0"
                    title="Delete Notice"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              ))}

              {announcements.length === 0 && (
                <div className="text-center py-8 bg-[#15171C] rounded-xl border border-[#2A2D35] text-gray-400 text-xs">
                  কোনো নোটিশ প্রকাশিত নেই।
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECURITY LOGS TAB */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Emergency Session Termination Card */}
          <div className="p-5 bg-red-950/30 rounded-xl border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-red-950/20">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                <span>Emergency Admin Session Control</span>
              </h3>
              <p className="text-xs text-gray-300">
                নিরাপত্তা নিশ্চিত করতে ১-ক্লিকে সব সক্রিয় Student অ্যাকাউন্ট সেশন সার্ভার থেকে তাৎক্ষণিক ফোর্স লগআউট করুন।
              </p>
            </div>
            <button
              onClick={handleEmergencyLogout}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center space-x-2 shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>এক ক্লিকে সব Student-এর Session Logout</span>
            </button>
          </div>

          <div className="p-5 bg-[#15171C] rounded-xl border border-[#2A2D35] space-y-4">
            <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>{t.securityAlertsTitle}</span>
            </h3>

            <div className="space-y-2.5 font-mono text-[11px]">
              {unauthorizedLogs.map((log) => (
                <div key={log.id} className="p-3 bg-[#0F1115] border-l-2 border-red-500 rounded-r border-t border-b border-r border-[#2A2D35]">
                  <div className="flex justify-between font-bold text-white">
                    <span>{log.studentName} ({log.mobile})</span>
                    <span className="text-gray-500">{log.timestamp}</span>
                  </div>
                  <p className="text-gray-300 mt-1">Attempted Video: <strong className="text-red-400">{log.videoTitle}</strong></p>
                  <p className="text-red-400/80 mt-0.5">Reason: {log.reason} • Device: {log.device} (IP: {log.ip})</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EDIT STUDENT PERMISSION MODAL */}
      {selectedStudentForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#15171C] rounded-xl p-6 border border-[#2A2D35] max-w-md w-full space-y-4 text-white">
            <div className="flex justify-between items-center border-b border-[#2A2D35] pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Permission: {selectedStudentForEdit.name}
              </h3>
              <button onClick={() => setSelectedStudentForEdit(null)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">{t.permissionType}</label>
                <select
                  value={permType}
                  onChange={(e) => {
                    const val = e.target.value as PermissionType;
                    setPermType(val);
                    if (val === '1 Day') {
                      setPermExpiry(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
                    } else if (val === '2 Days') {
                      setPermExpiry(new Date(Date.now() + 172800000).toISOString().split('T')[0]);
                    } else if (val === '1 Year') {
                      setPermExpiry('2027-08-01');
                    } else if (val === 'Unlimited') {
                      setPermExpiry('2030-12-31');
                    }
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                >
                  <option value="Unlimited">Unlimited</option>
                  <option value="1 Year">1 Year</option>
                  <option value="1 Day">1 Day</option>
                  <option value="2 Days">2 Days</option>
                  <option value="Custom">Custom Dates</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">{t.expiryDate}</label>
                <input
                  type="date"
                  value={permExpiry}
                  onChange={(e) => setPermExpiry(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="blockCheck"
                  checked={isBlocked}
                  onChange={(e) => setIsBlocked(e.target.checked)}
                  className="w-4 h-4 text-red-600 rounded bg-[#1C1F26] border-[#2A2D35]"
                />
                <label htmlFor="blockCheck" className="font-bold text-red-400">
                  Block Student Account (Disable Login & Video Playback)
                </label>
              </div>
            </div>

            <button
              onClick={handleSaveStudentPermission}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow transition"
            >
              {t.savePermission}
            </button>
          </div>
        </div>
      )}

      {/* CREATE / UPLOAD VIDEO MODAL */}
      {showAddVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#15171C] rounded-xl p-6 border border-[#2A2D35] max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto text-white">
            <div className="flex justify-between items-center border-b border-[#2A2D35] pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                <FileVideo className="w-4 h-4 text-blue-400" />
                <span>Upload New Class Video</span>
              </h3>
              <button onClick={() => setShowAddVideoModal(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreateVideo} className="space-y-4 text-xs">
              {/* VIDEO SOURCE TYPE SELECTOR */}
              <div>
                <label className="block text-gray-400 mb-1.5 font-bold">Video Source Option *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVidSourceType('storage')}
                    className={`p-2.5 rounded-lg border font-bold flex items-center justify-center space-x-2 transition ${
                      vidSourceType === 'storage'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'bg-[#1C1F26] border-[#2A2D35] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Device Video</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVidSourceType('url')}
                    className={`p-2.5 rounded-lg border font-bold flex items-center justify-center space-x-2 transition ${
                      vidSourceType === 'url'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'bg-[#1C1F26] border-[#2A2D35] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Link className="w-4 h-4" />
                    <span>Video URL / Link</span>
                  </button>
                </div>
              </div>

              {/* OPTION 1: DEVICE STORAGE VIDEO FILE UPLOAD */}
              {vidSourceType === 'storage' && (
                <div className="p-4 rounded-xl bg-[#0F1115] border-2 border-dashed border-[#2A2D35] hover:border-blue-500/50 transition text-center space-y-2">
                  <Upload className="w-8 h-8 text-blue-400 mx-auto animate-bounce" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">Select Video File from Phone / Computer Storage</p>
                    <p className="text-[10px] text-gray-400">Supports MP4, MKV, WebM, MOV video formats</p>
                  </div>

                  <input
                    type="file"
                    accept="video/*,.mp4,.mkv,.webm,.mov"
                    onChange={handleVideoFileChange}
                    className="hidden"
                    id="videoStorageInput"
                  />

                  <label
                    htmlFor="videoStorageInput"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg cursor-pointer transition shadow"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse Video File</span>
                  </label>

                  {isVidUploading && (
                    <div className="text-xs font-bold text-amber-400 animate-pulse pt-2">
                      Uploading video file to server storage...
                    </div>
                  )}

                  {uploadedVidFileName && !isVidUploading && (
                    <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-300 text-[11px] font-mono flex items-center justify-between">
                      <div className="truncate min-w-0 font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate">{uploadedVidFileName}</span>
                      </div>
                      <span className="shrink-0 text-[10px] text-gray-400 ml-2">({uploadedVidFileSize})</span>
                    </div>
                  )}
                </div>
              )}

              {/* OPTION 2: VIDEO URL / EMBED LINK */}
              {vidSourceType === 'url' && (
                <div>
                  <label className="block text-gray-400 mb-1">Direct Video URL / Stream Link *</label>
                  <input
                    type="text"
                    required={vidSourceType === 'url'}
                    placeholder="e.g. https://commondatastorage.googleapis.com/.../video.mp4 or YouTube Link"
                    value={newVidUrl}
                    onChange={(e) => setNewVidUrl(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white font-mono"
                  />
                </div>
              )}

              {/* VIDEO TITLE & DESCRIPTION */}
              <div>
                <label className="block text-gray-400 mb-1">{t.videoTitle} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 3: Data Structures & Algorithms"
                  value={newVidTitle}
                  onChange={(e) => setNewVidTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">{t.videoDescription}</label>
                <textarea
                  value={newVidDesc}
                  onChange={(e) => setNewVidDesc(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                  rows={2}
                  placeholder="Enter video summary or topic breakdown..."
                ></textarea>
              </div>

              {/* FOLDER SELECTION */}
              <div>
                <label className="block text-gray-400 mb-1">Target Subject Folder *</label>
                <select
                  value={newVidFolder}
                  onChange={(e) => {
                    const selectedFldId = e.target.value;
                    setNewVidFolder(selectedFldId);
                    const selectedFld = folders.find((f) => f.id === selectedFldId);
                    if (selectedFld) {
                      setNewVidClass(selectedFld.class);
                      setNewVidStream(selectedFld.stream);
                    }
                  }}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                >
                  <option value="">Select Folder...</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.class})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">{t.targetClass}</label>
                  <select
                    value={newVidClass}
                    onChange={(e) => setNewVidClass(e.target.value as StudentClass)}
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                  >
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Duration (MM:SS)</label>
                  <input
                    type="text"
                    value={newVidDuration}
                    onChange={(e) => setNewVidDuration(e.target.value)}
                    placeholder="e.g. 25:00"
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white font-mono"
                  />
                </div>
              </div>

              {/* STUDENT-WISE VIDEO ACCESS CONTROL */}
              <div className="p-3 bg-[#0F1115] rounded-xl border border-[#2A2D35] space-y-2">
                <label className="block font-bold text-blue-400">
                  {t.allowedStudentsSetting}
                </label>
                
                <div className="space-y-1">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="accessMode"
                      checked={accessMode === 'all'}
                      onChange={() => setAccessMode('all')}
                    />
                    <span>{t.allowedAll}</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="accessMode"
                      checked={accessMode === 'selected'}
                      onChange={() => setAccessMode('selected')}
                    />
                    <span>{t.allowedSelectedOnly}</span>
                  </label>
                </div>

                {accessMode === 'selected' && (
                  <div className="p-2 bg-[#1C1F26] rounded-lg max-h-32 overflow-y-auto space-y-1 border border-[#2A2D35]">
                    <div className="font-semibold text-[10px] text-gray-400">{t.selectStudentsWhitelist}</div>
                    {students.map((st) => (
                      <label key={st.id} className="flex items-center space-x-2 text-[11px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.includes(st.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStudentIds([...selectedStudentIds, st.id]);
                            } else {
                              setSelectedStudentIds(selectedStudentIds.filter((id) => id !== st.id));
                            }
                          }}
                        />
                        <span>{st.name} ({st.mobile})</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isVidUploading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white font-bold rounded-lg shadow transition flex items-center justify-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{isVidUploading ? 'Uploading Video...' : t.createVideoBtn}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE FOLDER MODAL */}
      {showAddFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#15171C] rounded-xl p-6 border border-[#2A2D35] max-w-md w-full space-y-4 text-white">
            <div className="flex justify-between items-center border-b border-[#2A2D35] pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Create Subject Folder</h3>
              <button onClick={() => setShowAddFolderModal(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Folder Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Application or Nutrition"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Target Class</label>
                <select
                  value={newFolderClass}
                  onChange={(e) => setNewFolderClass(e.target.value as StudentClass)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                >
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow transition"
              >
                Save Folder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / UPLOAD FILE / PDF NOTE MODAL */}
      {showAddPdfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#15171C] rounded-xl p-6 border border-[#2A2D35] max-w-md w-full space-y-4 text-white">
            <div className="flex justify-between items-center border-b border-[#2A2D35] pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Upload PDF Note / Study Material</span>
              </h3>
              <button onClick={() => setShowAddPdfModal(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreatePdf} className="space-y-4 text-xs">
              {/* PDF SOURCE SELECTOR */}
              <div>
                <label className="block text-gray-400 mb-1.5 font-bold">PDF Source Option *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPdfSourceType('storage')}
                    className={`p-2.5 rounded-lg border font-bold flex items-center justify-center space-x-2 transition ${
                      pdfSourceType === 'storage'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                        : 'bg-[#1C1F26] border-[#2A2D35] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload PDF File</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPdfSourceType('url')}
                    className={`p-2.5 rounded-lg border font-bold flex items-center justify-center space-x-2 transition ${
                      pdfSourceType === 'url'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                        : 'bg-[#1C1F26] border-[#2A2D35] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Link className="w-4 h-4" />
                    <span>PDF Link / URL</span>
                  </button>
                </div>
              </div>

              {/* STORAGE PDF FILE UPLOAD */}
              {pdfSourceType === 'storage' && (
                <div className="p-4 rounded-xl bg-[#0F1115] border-2 border-dashed border-[#2A2D35] hover:border-emerald-500/50 transition text-center space-y-2">
                  <FileText className="w-8 h-8 text-emerald-400 mx-auto animate-bounce" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">Select PDF Document from Storage</p>
                    <p className="text-[10px] text-gray-400">Supports .pdf study files</p>
                  </div>

                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handlePdfFileChange}
                    className="hidden"
                    id="pdfStorageInput"
                  />

                  <label
                    htmlFor="pdfStorageInput"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg cursor-pointer transition shadow"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse PDF File</span>
                  </label>

                  {isPdfUploading && (
                    <div className="text-xs font-bold text-amber-400 animate-pulse pt-2">
                      Uploading PDF to storage...
                    </div>
                  )}

                  {uploadedPdfFileName && !isPdfUploading && (
                    <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-300 text-[11px] font-mono flex items-center justify-between">
                      <div className="truncate min-w-0 font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate">{uploadedPdfFileName}</span>
                      </div>
                      <span className="shrink-0 text-[10px] text-gray-400 ml-2">({uploadedPdfFileSize})</span>
                    </div>
                  )}
                </div>
              )}

              {/* PDF URL / LINK */}
              {pdfSourceType === 'url' && (
                <div>
                  <label className="block text-gray-400 mb-1">PDF File URL / Link *</label>
                  <input
                    type="url"
                    required={pdfSourceType === 'url'}
                    value={newPdfUrl}
                    onChange={(e) => setNewPdfUrl(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-gray-400 mb-1">File Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 1 Notes & Suggestions"
                  value={newPdfTitle}
                  onChange={(e) => setNewPdfTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Folder *</label>
                <select
                  value={newPdfFolder}
                  onChange={(e) => setNewPdfFolder(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white"
                >
                  <option value="">Select Folder...</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.class})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="pdfDownloadCheck"
                  checked={newPdfDownloadAllowed}
                  onChange={(e) => setNewPdfDownloadAllowed(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded bg-[#1C1F26] border-[#2A2D35]"
                />
                <label htmlFor="pdfDownloadCheck" className="text-xs text-gray-300">
                  Allow PDF Download (When unchecked, PDF is Read-Only on screen)
                </label>
              </div>

              <button
                type="submit"
                disabled={isPdfUploading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white font-bold rounded-lg shadow transition flex items-center justify-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{isPdfUploading ? 'Uploading PDF...' : 'Save & Publish PDF Note'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VIDEO ACCESS CONTROL / WHITELIST MODAL */}
      {selectedVideoForAccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#15171C] rounded-xl p-6 border border-[#2A2D35] max-w-md w-full space-y-4 text-white">
            <div className="flex justify-between items-center border-b border-[#2A2D35] pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Access Control: {selectedVideoForAccess.title}
              </h3>
              <button onClick={() => setSelectedVideoForAccess(null)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-gray-400">
                এই ভিডিওটি কে কে দেখতে পারবে তা নির্বাচন করুন:
              </p>

              <div className="space-y-2 bg-[#0F1115] p-3 rounded-xl border border-[#2A2D35]">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="editAccessRadio"
                    checked={editAccessMode === 'all'}
                    onChange={() => setEditAccessMode('all')}
                    className="text-blue-600"
                  />
                  <span className="font-bold text-white">All Class Students (সকল শিক্ষার্থী দেখতে পারবে)</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="editAccessRadio"
                    checked={editAccessMode === 'selected'}
                    onChange={() => setEditAccessMode('selected')}
                    className="text-blue-600"
                  />
                  <span className="font-bold text-white">Individual Student Whitelist (নির্দিষ্ট শিক্ষার্থীরা দেখবে)</span>
                </label>
              </div>

              {editAccessMode === 'selected' && (
                <div className="p-3 bg-[#1C1F26] rounded-xl border border-[#2A2D35] max-h-48 overflow-y-auto space-y-1.5">
                  <div className="font-semibold text-[10px] text-gray-400 uppercase tracking-wider mb-2">
                    অনুমোদিত শিক্ষার্থীদের টিক চিহ্ন দিন:
                  </div>
                  {students.map((st) => (
                    <label key={st.id} className="flex items-center space-x-2 text-xs text-gray-300 hover:text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editAccessStudentIds.includes(st.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditAccessStudentIds([...editAccessStudentIds, st.id]);
                          } else {
                            setEditAccessStudentIds(editAccessStudentIds.filter((id) => id !== st.id));
                          }
                        }}
                        className="w-4 h-4 text-blue-600 rounded bg-[#0F1115] border-[#2A2D35]"
                      />
                      <span>{st.name} ({st.mobile}) — {st.class}</span>
                    </label>
                  ))}
                </div>
              )}

              <button
                onClick={handleSaveVideoAccess}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow transition"
              >
                Save Video Access Permissions
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
