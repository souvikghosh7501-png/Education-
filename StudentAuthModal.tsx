import React, { useState, useEffect } from 'react';
import { X, Smartphone, Mail, ShieldCheck, Lock, AlertCircle, KeyRound, ArrowRight, RefreshCw, CheckCircle } from 'lucide-react';
import { Language, StudentClass, StudentStream, Student } from '../types';
import { translations } from '../data/translations';

interface StudentAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onLoginSuccess: (student: Student, token: string) => void;
}

export const StudentAuthModal: React.FC<StudentAuthModalProps> = ({
  isOpen,
  onClose,
  lang,
  onLoginSuccess,
}) => {
  const t = translations[lang];

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'input' | 'otp'>('input');

  // Form Fields
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentClass, setStudentClass] = useState<StudentClass>('Class 12');
  const [stream, setStream] = useState<StudentStream>('Science');
  const [otp, setOtp] = useState('');

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [timer, setTimer] = useState(90); // 90 seconds countdown (within 60-120s)
  const [resendCooldown, setResendCooldown] = useState(90);

  // Web OTP API integration for browser Auto-Fill (if supported)
  useEffect(() => {
    if (step === 'otp' && typeof window !== 'undefined' && 'OTPCredential' in window) {
      const ac = new AbortController();
      (navigator.credentials as any)
        .get({
          otp: { transport: ['sms', 'email'] },
          signal: ac.signal,
        })
        .then((content: any) => {
          if (content && content.code) {
            setOtp(content.code);
          }
        })
        .catch(() => {});
      return () => {
        ac.abort();
      };
    }
  }, [step]);

  useEffect(() => {
    let interval: any;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  if (!isOpen) return null;

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/student/request-registration-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, mobile, email, studentClass, stream }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

        if (data.demoCode) {
          setDemoCode(data.demoCode);
          setOtp(data.demoCode);
        }
        setSuccessMsg('✅ OTP কোড পাঠানো হয়েছে!');
        setStep('otp');
        setTimer(90);
        setResendCooldown(90);
      } else {
        const res = await fetch('/api/auth/student/request-login-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

        if (data.demoCode) {
          setDemoCode(data.demoCode);
          setOtp(data.demoCode);
        }
        setSuccessMsg('✅ OTP কোড পাঠানো হয়েছে!');
        setStep('otp');
        setTimer(90);
        setResendCooldown(90);
      }
    } catch (err: any) {
      setError(err.message || 'OTP পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/student/verify-registration-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, mobile, email, studentClass, stream, otp }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'OTP verification failed');

        onLoginSuccess(data.student, data.token);
        onClose();
      } else {
        const res = await fetch('/api/auth/student/login-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile, otp }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid OTP code');

        onLoginSuccess(data.student, data.token);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#15171C] rounded-2xl shadow-2xl border border-[#2A2D35] w-full max-w-md overflow-hidden relative text-white">
        
        {/* Header */}
        <div className="bg-[#0F1115] p-5 border-b border-[#2A2D35] relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-[#1C1F26] border border-[#2A2D35] hover:bg-[#252932] text-gray-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {mode === 'login' ? t.studentLoginTitle : t.studentRegisterTitle}
              </h2>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                {step === 'input' ? 'MOBILE & EMAIL OTP AUTHENTICATION' : 'ENTER VERIFICATION CODE'}
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selector (Login / Register) */}
        {step === 'input' && (
          <div className="flex border-b border-[#2A2D35] bg-[#0F1115]">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-2.5 text-xs font-bold text-center transition border-b-2 ${
                mode === 'login'
                  ? 'border-blue-500 text-blue-400 bg-[#15171C]'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {t.login} (Registered)
            </button>
            <button
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-2.5 text-xs font-bold text-center transition border-b-2 ${
                mode === 'register'
                  ? 'border-blue-500 text-blue-400 bg-[#15171C]'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {t.register} (New Student)
            </button>
          </div>
        )}

        {/* Form Body */}
        <div className="p-5 space-y-4">

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start space-x-2">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {step === 'input' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">
                      {t.enterName} *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Souren Chakraborty"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1">
                      {t.enterEmail} * (OTP Target)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        placeholder="student@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs font-mono focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-300 mb-1">
                        {t.selectClass}
                      </label>
                      <select
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value as StudentClass)}
                        className="w-full px-3 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs outline-none"
                      >
                        <option value="Class 11">Class 11</option>
                        <option value="Class 12">Class 12</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-300 mb-1">
                        {t.selectStream}
                      </label>
                      <select
                        value={stream}
                        onChange={(e) => setStream(e.target.value as StudentStream)}
                        className="w-full px-3 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs outline-none"
                      >
                        <option value="Science">Science (বিজ্ঞান)</option>
                        <option value="Arts">Arts (কলা বিভাগ)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  {t.enterMobile} *
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs font-mono focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{t.sendOtp}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              
              <div className="text-center py-2">
                <div className="w-10 h-10 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto mb-2 border border-blue-500/30">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  {t.enterOtp}
                </div>
                <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                  {t.otpSentTo} ({mobile})
                </div>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-[0.5em] text-2xl font-mono font-bold py-3 rounded-xl border border-[#2A2D35] bg-[#1C1F26] text-white focus:border-blue-500 outline-none"
                />
              </div>

              {/* OTP Auto-Fill Helper Box */}
              {demoCode && (
                <div className="p-3 bg-blue-950/40 border border-blue-500/40 rounded-xl space-y-1 text-xs">
                  <div className="font-bold text-blue-300 flex items-center justify-between text-[11px]">
                    <span className="flex items-center space-x-1">
                      <span>🔑 আপনার OTP গোপন কোড:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtp(demoCode)}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[11px] shadow transition"
                    >
                      অটো-ফিল করুন
                    </button>
                  </div>
                  <div className="text-blue-200 font-mono text-xl tracking-[0.25em] font-bold text-center py-1">
                    {demoCode}
                  </div>
                </div>
              )}

              {/* Timer & Resend OTP */}
              <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 bg-[#0F1115] p-3 rounded-xl border border-[#2A2D35]">
                <div className="flex items-center space-x-1.5">
                  <span>⏱️ সময় বাকি:</span>
                  <span className={`font-bold font-mono ${timer < 20 ? 'text-red-400 animate-pulse' : 'text-blue-400'}`}>
                    {formatTime(timer)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={() => handleSendOtp()}
                  className="text-blue-400 hover:text-blue-300 font-bold disabled:opacity-40 disabled:hover:text-blue-400 transition"
                >
                  {resendCooldown > 0 ? `${t.resendOtp} (${resendCooldown}s)` : t.resendOtp}
                </button>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setStep('input')}
                  className="w-1/3 py-2.5 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-gray-300 hover:text-white text-xs font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow transition flex items-center justify-center space-x-1"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>{mode === 'register' ? t.verifyAndActivate : t.verifyAndLogin}</span>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
