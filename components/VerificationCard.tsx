'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  User,
  Mail,
  Calendar,
  Key,
  Code2,
  Download,
  Sparkles,
  Award,
} from 'lucide-react';
import {Words} from './words';

interface VerificationCardProps {
  email: string;
  userData: any;
  raw: any;
  cookie: string;
}

export default function VerificationCard({
  email,
  userData,
  raw,
  cookie,
}: VerificationCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const downloadJSON = () => {
    const payload = {
      verifiedAt: new Date().toISOString(),
      email,
      cookie,
      userData,
      raw,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `am-account-${email.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const userObj = userData || raw?.data?.user || raw?.data || {};
  const isPremiumActive =
    userObj.status === 'ACTIVE' ||
    userObj.membershipStatus === 'PREMIUM_ACTIVE' ||
    raw?.raw?.premium?.ok;

  return (
    <div data-card className="rounded-2xl w-full bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[7px_7px_0px_0px_#20201c] p-4 sm:p-6 space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl bg-[#1f9d73] border-[3px] border-[#20201c] p-3.5 shadow-[4px_4px_0px_0px_#20201c] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl w-10 h-10 bg-[#20201c] text-[#36d6a6] border-[3px] border-[#20201c] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider bg-[#20201c] text-[#f5f1e6] px-2 py-0.5 inline-block">
                SUCCESS VERIFIED
              </span>
              {isPremiumActive && (
                <span className="text-[11px] font-black uppercase tracking-wider bg-[#36d6a6] border border-[#20201c] text-[#20201c] px-2 py-0.5 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#20201c]" />
                  PREMIUM AKTIF
                </span>
              )}
            </div>
            <h3 data-words className="text-lg font-black tracking-tight text-[#20201c] uppercase mt-0.5">
              <Words text="Akun Berhasil Diverifikasi & Premium Aktif!" />
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={downloadJSON}
            className="rounded-xl flex-1 sm:flex-none px-3 py-1.5 bg-[#f4b740] hover:bg-[#f7c968] border-[3px] border-[#20201c] font-mono font-bold text-xs shadow-[3px_3px_0px_0px_#20201c] flex items-center justify-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            title="Download JSON record backup"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JSON</span>
          </button>
          <button
            onClick={() => setShowRaw(!showRaw)}
            className="rounded-xl flex-1 sm:flex-none px-3 py-1.5 bg-[#fffdf9] hover:bg-neutral-100 border-[3px] border-[#20201c] font-mono font-bold text-xs shadow-[3px_3px_0px_0px_#20201c] flex items-center justify-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{showRaw ? 'Tutup JSON' : 'Raw JSON'}</span>
          </button>
        </div>
      </div>

      {/* Account Info Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
        {/* Email Card */}
        <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-600 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#20201c]" />
              Email Target
            </span>
            <button
              onClick={() => copyToClipboard(email, 'email')}
              className="text-[#20201c] hover:text-neutral-600 font-bold flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'email' ? <Check className="w-3 h-3 text-[#166d50]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey === 'email' ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
          <p className="font-bold text-[#20201c] text-sm break-all">{email}</p>
        </div>

        {/* User ID / Account UID */}
        <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-600 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#20201c]" />
              UID Firebase
            </span>
            {userObj.uid && (
              <button
                onClick={() => copyToClipboard(String(userObj.uid), 'userid')}
                className="text-[#20201c] hover:text-neutral-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'userid' ? <Check className="w-3 h-3 text-[#166d50]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'userid' ? 'Tersalin' : 'Salin'}</span>
              </button>
            )}
          </div>
          <p className="font-bold text-[#20201c] text-xs break-all">
            {userObj.uid || userObj.id || 'Verified User'}
          </p>
        </div>

        {/* Status / Membership Tier */}
        <div className="rounded-xl p-3 bg-[#e3ebfb] border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-700 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#20201c]" />
              Status Akun & Paket
            </span>
            <span className="bg-[#36d6a6] border border-[#20201c] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#20201c]">
              {userObj.status || 'ACTIVE'}
            </span>
          </div>
          <p className="font-black text-[#20201c] text-sm">
            {userObj.tier || userObj.planName || 'Alight Motion Pro / Member'}
          </p>
        </div>

        {/* Subscription / Order ID */}
        <div className="rounded-xl p-3 bg-[#fff3d6] border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-600 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#20201c]" />
              Order ID Aktivasi
            </span>
            {userObj.orderId && (
              <button
                onClick={() => copyToClipboard(String(userObj.orderId), 'order')}
                className="text-[#20201c] hover:text-neutral-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'order' ? <Check className="w-3 h-3 text-[#166d50]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'order' ? 'Tersalin' : 'Salin'}</span>
              </button>
            )}
          </div>
          <p className="font-mono text-xs font-bold text-[#20201c] break-all">
            {userObj.orderId || 'neo-verified'}
          </p>
        </div>

        {/* Masa Berlaku */}
        <div className="rounded-xl p-3 bg-[#e4f7f0] border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-600 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#20201c]" />
              Masa Berlaku VIP
            </span>
            <span className="text-[10px] font-bold text-neutral-700">1 Tahun</span>
          </div>
          <p className="font-bold text-[#20201c] text-sm">
            {userObj.validUntil || '1 Tahun (Yearly VIP License)'}
          </p>
        </div>

        {/* Cookie Session string */}
        <div className="rounded-xl p-3 bg-neutral-100 border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c]">
          <div className="flex items-center justify-between text-neutral-600 mb-1">
            <span className="font-bold uppercase flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#20201c]" />
              Token Type / Cookie
            </span>
            {cookie && (
              <button
                onClick={() => copyToClipboard(cookie, 'cookie')}
                className="text-[#20201c] hover:text-neutral-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'cookie' ? <Check className="w-3 h-3 text-[#166d50]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'cookie' ? 'Tersalin' : 'Salin'}</span>
              </button>
            )}
          </div>
          <p className="font-mono text-xs text-neutral-800 truncate" title={cookie || 'Bearer Token Verified'}>
            {cookie ? `${cookie.slice(0, 24)}...` : 'Bearer Token Verified'}
          </p>
        </div>
      </div>

      {/* ID Token Box for direct copy */}
      {userObj.idToken && (
        <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c] font-mono text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase flex items-center gap-1 text-neutral-700">
              <Key className="w-3.5 h-3.5 text-[#20201c]" />
              Firebase ID Token (Auth Session):
            </span>
            <button
              onClick={() => copyToClipboard(userObj.idToken, 'idtok')}
              className="px-2 py-0.5 bg-[#20201c] text-[#36d6a6] hover:bg-neutral-800 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'idtok' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey === 'idtok' ? 'Token Tersalin!' : 'Salin ID Token'}</span>
            </button>
          </div>
          <div className="p-2 bg-neutral-900 text-neutral-300 rounded-xs text-[10px] break-all max-h-16 overflow-y-auto">
            {userObj.idToken}
          </div>
        </div>
      )}

      {/* Raw JSON View */}
      {showRaw && (
        <div className="rounded-xl bg-[#20201c] text-[#36d6a6] p-3.5 border-[3px] border-[#20201c] shadow-[4px_4px_0px_0px_#20201c] font-mono text-xs overflow-hidden">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-800 text-neutral-400">
            <span className="font-bold uppercase text-[#f5f1e6]">Full JSON Response:</span>
            <button
              onClick={() => copyToClipboard(JSON.stringify(raw, null, 2), 'rawjson')}
              className="text-[#f4b740] hover:text-yellow-200 flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'rawjson' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey === 'rawjson' ? 'JSON Tersalin!' : 'Salin JSON'}</span>
            </button>
          </div>
          <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap break-all text-[11px] leading-relaxed">
            {JSON.stringify(raw || userData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
