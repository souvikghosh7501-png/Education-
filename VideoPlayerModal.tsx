import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, ShieldAlert, Eye, Clock, CheckCircle2, Maximize2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Video, Student, Language } from '../types';
import { translations } from '../data/translations';

interface VideoPlayerModalProps {
  video: Video | null;
  student: Student | null;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onOpenAuth?: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  student,
  isOpen,
  onClose,
  lang,
  onOpenAuth,
}) => {
  const t = translations[lang];

  const [verifying, setVerifying] = useState(true);
  const [accessAllowed, setAccessAllowed] = useState(false);
  const [deniedInfo, setDeniedInfo] = useState<{ title: string; message: string; reason: string } | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [watermarkText, setWatermarkText] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!isOpen || !video) return;

    if (!student) {
      setVerifying(false);
      setAccessAllowed(false);
      setStreamUrl(null);
      setDeniedInfo({
        title: '🔒 Login Required / লগইন আবশ্যক',
        message: 'ভিডিওটি প্লে করতে অনুগ্রহ করে আপনার স্টুডেন্ট অ্যাকাউন্টে মোবাইল ও ওটিপি (OTP) দিয়ে লগইন করুন।',
        reason: 'User not logged in as a student',
      });
      return;
    }

    setVerifying(true);
    setAccessAllowed(false);
    setDeniedInfo(null);
    setStreamUrl(null);

    // Call server authorization endpoint to verify permissions
    fetch(`/api/videos/${video.id}/verify-access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: student.id }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.accessAllowed) {
          setAccessAllowed(true);
          setStreamUrl(data.videoUrl);
          setWatermarkText(data.watermarkText || `${student.name} | ${student.mobile} | ${new Date().toLocaleDateString()}`);
        } else {
          setAccessAllowed(false);
          setDeniedInfo({
            title: data.deniedTitle || t.accessDeniedTitle,
            message: data.deniedMessage || t.accessDeniedMsg,
            reason: data.reason || 'Restricted Video Access',
          });
        }
      })
      .catch((err) => {
        setAccessAllowed(false);
        setDeniedInfo({
          title: t.accessDeniedTitle,
          message: t.accessDeniedMsg,
          reason: 'Authorization network check failed',
        });
      })
      .finally(() => {
        setVerifying(false);
      });
  }, [isOpen, video, student]);

  // Periodic watch progress saver (every 5 seconds)
  useEffect(() => {
    if (!accessAllowed || !student || !video) return;

    const interval = setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) {
        const currentPos = videoRef.current.currentTime;
        const totalDur = videoRef.current.duration || 600;

        fetch('/api/watch-history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: student.id,
            videoId: video.id,
            lastPositionSeconds: currentPos,
            totalDurationSeconds: totalDur,
          }),
        }).catch(() => {});
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [accessAllowed, student, video]);

  if (!isOpen || !video) return null;

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault(); // Disable right-click anti-download!
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#15171C] border border-[#2A2D35] rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden text-white flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="p-4 bg-[#0F1115] border-b border-[#2A2D35] flex items-center justify-between">
          <div className="flex items-center space-x-2.5 truncate">
            {accessAllowed ? (
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-5 h-5" />
              </span>
            ) : (
              <span className="p-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30">
                <Lock className="w-5 h-5" />
              </span>
            )}
            <div className="truncate">
              <h3 className="text-sm sm:text-base font-bold truncate text-white">{video.title}</h3>
              <p className="text-xs text-gray-400 flex items-center gap-2 mt-0.5 font-mono">
                <span>{video.class}</span> • <span>{video.stream}</span> • <span>Duration: {video.duration}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#1C1F26] border border-[#2A2D35] hover:bg-[#252932] text-gray-300 transition shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player / Security Body */}
        <div className="relative bg-black flex-1 flex items-center justify-center min-h-[300px] sm:min-h-[420px] select-none" onContextMenu={handleContextMenu}>

          {verifying ? (
            <div className="text-center p-8 space-y-3">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-gray-400 font-mono">Verifying Server Security Authorization...</p>
            </div>
          ) : accessAllowed && streamUrl ? (
            /* AUTHORIZED STREAMING VIDEO PLAYER WITH DYNAMIC FLOATING WATERMARK */
            <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden group">
              
              <video
                ref={videoRef}
                src={streamUrl}
                controls
                controlsList="nodownload" // Disable standard download button
                className="w-full max-h-[60vh] object-contain"
                onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
                onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
              />

              {/* DYNAMIC FLOATING WATERMARK (Student Name, Mobile, Date) OVERLAY */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
                <div className="text-[11px] sm:text-xs font-mono font-bold text-white/35 bg-black/50 backdrop-blur-[1px] px-3 py-1.5 rounded-md border border-white/10 tracking-wider shadow-lg animate-pulse transform -rotate-12 select-none">
                  🔒 {watermarkText} • {new Date().toLocaleTimeString()}
                </div>
              </div>

              {/* Top Security Banner Badge */}
              <div className="absolute top-3 left-3 bg-[#0F1115]/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-mono text-emerald-400 border border-emerald-500/30 flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.watermarkActive} ({student?.name})</span>
              </div>

            </div>
          ) : (
            /* UNAUTHORIZED / ACCESS DENIED HIGH SECURITY SCREEN */
            <div className="p-6 sm:p-10 text-center max-w-xl mx-auto space-y-5 animate-in zoom-in-95 duration-200">
              
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto shadow-lg shadow-red-500/10">
                <ShieldAlert className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-red-400 flex items-center justify-center gap-2">
                  <Lock className="w-6 h-6" />
                  {deniedInfo?.title || '🔒 Access Denied'}
                </h2>
                <p className="text-sm sm:text-base text-gray-200 font-medium mt-3 leading-relaxed bg-red-950/40 p-4 rounded-xl border border-red-900/50">
                  "{deniedInfo?.message || t.accessDeniedMsg}"
                </p>
              </div>

              <div className="bg-[#0F1115] p-3 rounded-xl border border-[#2A2D35] text-left text-xs text-gray-400 space-y-1">
                <div className="font-semibold text-gray-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Security Notice:
                </div>
                <p>{t.accessDeniedNote}</p>
                <div className="text-[11px] font-mono text-red-400/80 pt-1">
                  Server Log Reason: {deniedInfo?.reason}
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                {!student && onOpenAuth && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition"
                  >
                    {t.login} / {t.register}
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-[#1C1F26] hover:bg-[#252932] border border-[#2A2D35] text-white font-bold text-xs transition"
                >
                  {t.close}
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Video Description & Metadata Footer */}
        <div className="p-4 bg-[#0F1115] border-t border-[#2A2D35] text-xs space-y-2">
          <div className="flex items-center justify-between text-gray-400 font-mono">
            <span>Uploaded by: <strong className="text-gray-200">{video.createdBy}</strong></span>
            <span>Views: <strong className="text-gray-200">{video.viewsCount}</strong></span>
          </div>
          <p className="text-gray-300 leading-relaxed">{video.description}</p>
        </div>

      </div>
    </div>
  );
};
