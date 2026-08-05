import React, { useState } from 'react';
import { X, Shield, Lock, UserCheck, AlertCircle, RefreshCw } from 'lucide-react';
import { Language, AdminUser } from '../types';
import { translations } from '../data/translations';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onAdminLoginSuccess: (admin: AdminUser, token: string) => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  lang,
  onAdminLoginSuccess,
}) => {
  const t = translations[lang];

  const [operatorId, setOperatorId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorId, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin login failed');

      onAdminLoginSuccess(data.admin, data.token);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid Operator credentials');
    } finally {
      setLoading(false);
    }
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
            <div className="p-2.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">{t.adminLoginTitle}</h2>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5">OPERATOR ID & PASSWORD AUTH</p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4">

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                {t.operatorId} *
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  placeholder="e.g. admin or teacher"
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs font-mono focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                {t.password} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-[#2A2D35] bg-[#1C1F26] text-white text-xs font-mono focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition flex items-center justify-center space-x-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <span>{t.login}</span>
              )}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
};
