import React, { useState, useEffect } from 'react';
import { Play, Lock, Search, Folder as FolderIcon, BookOpen, FileText, Bell, Clock, CheckCircle2, User, ShieldCheck, Laptop, Apple, Zap, Calculator, HelpCircle, Download, ExternalLink, Smartphone } from 'lucide-react';
import { Student, Video, Folder, PdfNote, Announcement, Language, StudentClass, StudentStream } from '../types';
import { translations } from '../data/translations';

interface StudentPortalProps {
  student: Student | null;
  lang: Language;
  onOpenAuth: () => void;
  onSelectVideo: (video: Video) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  student,
  lang,
  onOpenAuth,
  onSelectVideo,
}) => {
  const t = translations[lang];

  // State
  const [videos, setVideos] = useState<(Video & { accessAllowed?: boolean })[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [pdfNotes, setPdfNotes] = useState<PdfNote[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [watchHistory, setWatchHistory] = useState<any[]>([]);

  // Filters
  const [selectedClass, setSelectedClass] = useState<StudentClass | 'All'>(student?.class || 'Class 12');
  const [selectedFolder, setSelectedFolder] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'videos' | 'notes' | 'history' | 'profile'>('videos');

  // Load videos and data from Express backend
  const loadData = () => {
    const studentQuery = student ? `?studentId=${student.id}` : '';
    fetch(`/api/videos${studentQuery}`)
      .then((res) => res.json())
      .then((data) => setVideos(data))
      .catch(() => {});

    fetch('/api/folders')
      .then((res) => res.json())
      .then((data) => setFolders(data))
      .catch(() => {});

    fetch('/api/pdf-notes')
      .then((res) => res.json())
      .then((data) => setPdfNotes(data))
      .catch(() => {});

    fetch('/api/announcements')
      .then((res) => res.json())
      .then((data) => setAnnouncements(data))
      .catch(() => {});

    if (student) {
      fetch(`/api/watch-history/${student.id}`)
        .then((res) => res.json())
        .then((data) => setWatchHistory(data))
        .catch(() => {});
    }
  };

  useEffect(() => {
    loadData();
    if (student) {
      setSelectedClass(student.class);
    }
  }, [student]);

  // Filter logic
  const filteredVideos = videos.filter((v) => {
    const classMatch = selectedClass === 'All' || v.class === 'All' || v.class === selectedClass;
    const folderMatch = selectedFolder === 'All' || v.folderId === selectedFolder;
    const searchMatch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase());
    return classMatch && folderMatch && searchMatch;
  });

  const getFolderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Laptop': return <Laptop className="w-5 h-5 text-blue-500" />;
      case 'Apple': return <Apple className="w-5 h-5 text-emerald-500" />;
      case 'Zap': return <Zap className="w-5 h-5 text-amber-500" />;
      case 'Calculator': return <Calculator className="w-5 h-5 text-purple-500" />;
      default: return <BookOpen className="w-5 h-5 text-indigo-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Student Welcome & Permission Banner */}
      {student ? (
        <div className="bg-[#15171C] rounded-2xl p-6 sm:p-8 text-white border border-[#2A2D35] shadow-lg relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{t.welcome}, {student.name}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {student.class} ({student.stream}) LMS Portal
              </h2>
              <p className="text-xs text-gray-400 mt-1 max-w-xl">
                আপনার অনুমোদিত সমস্ত এইচএস ক্লাস ভিডিও, ফোল্ডার এবং পিডিএফ নোটস সহজে একজায়গায় দেখুন।
              </p>
            </div>

            {/* Permission Expiry Badge */}
            <div className="bg-[#1C1F26] border border-[#2A2D35] p-3.5 rounded-xl flex items-center space-x-3 shrink-0">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400">{t.permissionStatus}</div>
                <div className="text-xs font-bold text-white">
                  {student.permissionType === 'Unlimited' ? t.permissionUnlimited : `${student.permissionType} Access`}
                </div>
                <div className="text-[10px] font-mono text-gray-400">
                  {t.permissionExpiry}: {student.permissionExpiry}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Guest Banner calling to login */
        <div className="bg-[#15171C] rounded-2xl p-6 sm:p-8 text-white border border-[#2A2D35] shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">{t.studentPortal} — OTP Login Required</h2>
            <p className="text-xs text-gray-400 mt-1">
              নিজের অনুমোদিত ক্লাসের ভিডিও ও পিডিএফ নোটস দেখতে আপনার রেজিস্টার্ড মোবাইল নম্বর দিয়ে লগইন করুন।
            </p>
          </div>
          <button
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition shrink-0"
          >
            {t.login} / {t.register}
          </button>
        </div>
      )}

      {/* Class Tabs & Navigation Pills */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-[#2A2D35] pb-3">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1.5 bg-[#15171C] p-1.5 rounded-xl border border-[#2A2D35]">
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'videos'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{t.myClassVideos}</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'notes'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.pdfNotes}</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'history'
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{t.watchHistory}</span>
          </button>

          {student && (
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                activeTab === 'profile'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>{t.myProfile}</span>
            </button>
          )}
        </div>

        {/* Class Switcher Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-gray-500 uppercase hidden md:inline">Class:</span>
          <div className="flex bg-[#15171C] p-1 rounded-lg border border-[#2A2D35]">
            <button
              onClick={() => setSelectedClass('Class 11')}
              className={`px-3 py-1 rounded text-xs font-bold transition ${
                selectedClass === 'Class 11' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Class 11
            </button>
            <button
              onClick={() => setSelectedClass('Class 12')}
              className={`px-3 py-1 rounded text-xs font-bold transition ${
                selectedClass === 'Class 12' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Class 12
            </button>
          </div>
        </div>

      </div>

      {/* Announcements Notice Board */}
      {announcements.length > 0 && (
        <div className="bg-[#15171C] border border-amber-500/30 rounded-xl p-4 flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-1">
            <div className="font-bold text-amber-400 flex items-center gap-2">
              <span>{announcements[0].title}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                {announcements[0].date}
              </span>
            </div>
            <p className="text-gray-300 leading-relaxed">{announcements[0].message}</p>
          </div>
        </div>
      )}

      {/* TAB CONTENT: VIDEOS */}
      {activeTab === 'videos' && (
        <div className="space-y-6">
          
          {/* Folders & Subject Filters */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <FolderIcon className="w-3.5 h-3.5 text-blue-400" />
                <span>{t.folders} ({selectedClass})</span>
              </h3>

              {selectedFolder !== 'All' && (
                <button
                  onClick={() => setSelectedFolder('All')}
                  className="text-[11px] font-bold text-blue-400 hover:underline flex items-center space-x-1"
                >
                  <span>← Clear Folder Filter ({folders.find((f) => f.id === selectedFolder)?.name})</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <button
                onClick={() => setSelectedFolder('All')}
                className={`p-3 rounded-xl border text-left transition flex items-center space-x-3 ${
                  selectedFolder === 'All'
                    ? 'border-blue-500 bg-blue-600/10 text-blue-400 font-bold shadow-sm'
                    : 'border-[#2A2D35] bg-[#15171C] text-gray-300 hover:border-gray-600 hover:bg-[#1C1F26]'
                }`}
              >
                <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
                  <FolderIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">{t.allFolders}</div>
                  <div className="text-[10px] text-gray-500 font-mono">{videos.length} Videos</div>
                </div>
              </button>

              {folders
                .filter((f) => f.class === selectedClass)
                .map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedFolder(f.id)}
                    className={`p-3 rounded-xl border text-left transition flex items-center space-x-3 ${
                      selectedFolder === f.id
                        ? 'border-blue-500 bg-blue-600/10 text-blue-400 font-bold shadow-sm'
                        : 'border-[#2A2D35] bg-[#15171C] text-gray-300 hover:border-gray-600 hover:bg-[#1C1F26]'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-[#1C1F26] shrink-0">
                      {getFolderIcon(f.iconName)}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold truncate">{f.name}</div>
                      <div className="text-[10px] text-gray-500 truncate font-mono">{f.subject}</div>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#2A2D35] bg-[#1C1F26] text-white text-xs focus:border-blue-500 outline-none shadow-sm"
            />
          </div>

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredVideos.map((vid) => {
              const isAllowed = vid.accessAllowed !== false;

              return (
                <div
                  key={vid.id}
                  onClick={() => onSelectVideo(vid)}
                  className="group bg-[#15171C] rounded-xl border border-[#2A2D35] overflow-hidden shadow-sm hover:border-blue-500/50 hover:bg-[#1C1F26] transition-all cursor-pointer flex flex-col"
                >
                  {/* Thumbnail Container */}
                  <div className="relative aspect-video bg-[#0F1115] overflow-hidden">
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Access Status Overlay Badge */}
                    <div className="absolute top-2 left-2 z-10">
                      {isAllowed ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600/90 text-white text-[10px] font-bold shadow flex items-center space-x-1 backdrop-blur-md">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Authorized</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-red-600/90 text-white text-[10px] font-bold shadow flex items-center space-x-1 backdrop-blur-md">
                          <Lock className="w-3 h-3" />
                          <span>Restricted</span>
                        </span>
                      )}
                    </div>

                    {/* Duration Pill */}
                    <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 rounded text-[10px] font-mono text-gray-300">
                      {vid.duration}
                    </div>

                    {/* Hover Play / Lock Icon Button */}
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <div className={`p-3 rounded-lg shadow-xl flex items-center space-x-2 font-bold text-xs ${
                        isAllowed ? 'bg-blue-600 text-white' : 'bg-red-600 text-white'
                      }`}>
                        {isAllowed ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-4 h-4" />}
                        <span>{isAllowed ? t.watchNow : 'Attempt Play'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Video Metadata */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-blue-400 transition">
                        {vid.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 line-clamp-2 mt-1">
                        {vid.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 pt-2 border-t border-[#2A2D35] font-mono">
                      <span>By: {vid.createdBy}</span>
                      <span>{vid.viewsCount} {t.views}</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {filteredVideos.length === 0 && (
            <div className="text-center py-12 bg-[#15171C] rounded-xl border border-[#2A2D35] p-6">
              <BookOpen className="w-8 h-8 text-gray-500 mx-auto mb-2" />
              <p className="text-xs font-semibold text-gray-400">{t.noData}</p>
            </div>
          )}

        </div>
      )}

      {/* TAB CONTENT: PDF NOTES */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">{t.pdfNotes}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pdfNotes
              .filter((n) => selectedClass === 'All' || n.class === selectedClass)
              .map((note) => (
                <div key={note.id} className="p-4 bg-[#15171C] rounded-xl border border-[#2A2D35] flex items-start space-x-3 shadow-sm">
                  <div className="p-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">{note.title}</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{note.class} • Uploaded: {note.uploadedAt}</p>
                    
                    <div className="flex items-center space-x-2 mt-3">
                      <a
                        href={note.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-500 transition flex items-center space-x-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{t.readPdf}</span>
                      </a>

                      {note.downloadAllowed ? (
                        <a
                          href={note.fileUrl}
                          download
                          className="px-3 py-1.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-gray-300 text-[11px] font-bold hover:text-white transition flex items-center space-x-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.downloadPdf}</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-amber-400 font-mono px-2 py-1 bg-amber-500/10 rounded border border-amber-500/20">
                          🔒 Download Disabled (Read Only)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: WATCH HISTORY & PROGRESS */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">{t.continueWatching}</h3>

          <div className="space-y-3">
            {watchHistory.map((item, idx) => (
              <div key={idx} className="p-4 bg-[#15171C] rounded-xl border border-[#2A2D35] flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3 truncate">
                  <div className="w-9 h-9 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-white truncate">
                      {item.video?.title || `Video ID: ${item.videoId}`}
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                      Last watched position: {Math.floor(item.lastPositionSeconds / 60)}m {Math.floor(item.lastPositionSeconds % 60)}s
                    </div>
                  </div>
                </div>

                <div className="w-32 text-right shrink-0">
                  <div className="text-xs font-bold text-blue-400 font-mono mb-1">{item.percentage}%</div>
                  <div className="w-full bg-[#1C1F26] h-2 rounded-full overflow-hidden border border-[#2A2D35]">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${item.percentage}%` }}></div>
                  </div>
                </div>
              </div>
            ))}

            {watchHistory.length === 0 && (
              <div className="text-center py-8 bg-[#15171C] rounded-xl border border-[#2A2D35]">
                <p className="text-xs text-gray-400">কোনো ওয়াচ হিস্টোরি পাওয়া যায়নি।</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: STUDENT PROFILE & ACTIVE DEVICES */}
      {activeTab === 'profile' && student && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="p-6 bg-[#15171C] rounded-xl border border-[#2A2D35] space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" />
              <span>{t.myProfile}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.studentName}:</span>
                <strong className="text-white">{student.name}</strong>
              </div>

              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.mobileNumber}:</span>
                <strong className="text-white font-mono">{student.mobile}</strong>
              </div>

              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.enterEmail}:</span>
                <strong className="text-white font-mono">{student.email}</strong>
              </div>

              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.classAndStream}:</span>
                <strong className="text-white">{student.class} ({student.stream})</strong>
              </div>

              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.permissionStatus}:</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold font-mono">
                  {student.permissionType}
                </span>
              </div>

              <div className="flex justify-between py-2 border-b border-[#2A2D35]">
                <span className="text-gray-400">{t.permissionExpiry}:</span>
                <strong className="text-white font-mono">{student.permissionExpiry}</strong>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#15171C] rounded-xl border border-[#2A2D35] space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-400" />
              <span>{t.activeDevices}</span>
            </h3>

            <div className="space-y-3">
              {student.activeDevices?.map((dev) => (
                <div key={dev.id} className="p-3 bg-[#0F1115] rounded-xl border border-[#2A2D35] text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">{dev.deviceName}</div>
                    <div className="text-[10px] text-gray-500 font-mono mt-0.5">IP: {dev.ip} • Logged in: {dev.loginTime}</div>
                  </div>
                  {dev.isCurrent && (
                    <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold rounded font-mono">
                      Current Device
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
