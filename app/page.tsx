'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import {MotionProvider} from '@/components/motion-provider';
import {Words} from '@/components/words';
import DisclaimerModal from '@/components/DisclaimerModal';
import LogTerminal, { LogEntry } from '@/components/LogTerminal';
import VerificationCard from '@/components/VerificationCard';
import HistorySection, { VerifiedRecord } from '@/components/HistorySection';
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ClipboardPaste,
  Mail,
  KeyRound,
  Sparkles,
  HelpCircle,
  Zap,
  TrendingUp,
  Award,
} from 'lucide-react';

const INITIAL_LOGS: LogEntry[] = [
  {
    id: 'init-1',
    timestamp: 'SYSTEM',
    type: 'info',
    text: 'Sistem Verifikasi Alight Motion (am-reverse core) siap digunakan.',
  },
  {
    id: 'init-2',
    timestamp: 'READY',
    type: 'cmd',
    text: 'Silakan masukkan alamat email akun Alight Motion Anda lalu klik "Kirim Link".',
  },
];

export default function Home() {
  const [email, setEmail] = useState('');
  const [cookie, setCookie] = useState('');
  const [magicLink, setMagicLink] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Statistics from /api/stats
  const [stats, setStats] = useState<{ total: number; today: number }>({
    total: 0,
    today: 0,
  });

  // Loading states
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info' | null;
    text: string;
  }>({ type: null, text: '' });

  // Verification result
  const [verificationResult, setVerificationResult] = useState<{
    userData: any;
    raw: any;
  } | null>(null);

  // Activity logs
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);

  // History records (starts empty to ensure server/client HTML match during hydration)
  const [history, setHistory] = useState<VerifiedRecord[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Fetch stats on load and after verification
  const refreshStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats({
          total: Number(data.total) || 0,
          today: Number(data.today) || 0,
        });
      }
    } catch {
      // Ignore stats fetch error
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data) {
          setStats({
            total: Number(data.total) || 0,
            today: Number(data.today) || 0,
          });
        }
      })
      .catch(() => {});

    // Hydrate local history after initial mount
    const timer = setTimeout(() => {
      if (!isMounted) return;
      try {
        const saved = localStorage.getItem('am_verified_history');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setHistory(parsed);
          }
        }
      } catch {
        // Ignore local storage error
      }
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  const addLog = (text: string, type: LogEntry['type'] = 'info') => {
    const timeStr = typeof window !== 'undefined' ? new Date().toLocaleTimeString() : 'LOG';
    const newEntry: LogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: timeStr,
      type,
      text,
    };
    setLogs((prev) => [...prev, newEntry]);
  };

  const clearLogs = () => {
    setLogs([
      {
        id: `clear-${Date.now()}`,
        timestamp: 'CLEARED',
        type: 'info',
        text: 'Log konsol dibersihkan.',
      },
    ]);
  };

  // Step 1: Send verification link using the new logic
  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();

    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setStatusMessage({ type: 'error', text: 'Silakan masukkan alamat email!' });
      addLog('❌ Error: Email tidak boleh kosong', 'error');
      return;
    }

    if (!targetEmail.includes('@') || !targetEmail.includes('.')) {
      setStatusMessage({ type: 'error', text: 'Format alamat email tidak valid!' });
      addLog('❌ Error: Format email tidak valid', 'error');
      return;
    }

    setIsSending(true);
    setStatusMessage({ type: 'info', text: 'Mengirimkan magic link verifikasi ke email...' });
    addLog(`[*] Menghubungi IdentityToolkit untuk ${targetEmail}...`, 'cmd');

    try {
      const res = await fetch('/api/send-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Respons server tidak valid (HTTP ${res.status}). Silakan coba lagi.`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || `Gagal mengirim link verifikasi (${data.code || res.status})`);
      }

      addLog(`✅ Link verifikasi berhasil dikirim ke: ${targetEmail}`, 'success');
      addLog(`💡 Buka email masuk lalu tempelkan link verifikasi di Langkah 2`, 'warn');

      setStatusMessage({
        type: 'success',
        text: data.message || `Link verifikasi dikirim ke ${targetEmail}. Cek inbox atau spam email Anda.`,
      });

      setStep(2);
    } catch (err: any) {
      const msg = err.message || 'Gagal mengirim link verifikasi';
      addLog(`❌ ERROR: ${msg}`, 'error');
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsSending(false);
    }
  };

  // Step 2: Verify magic link & auto-activate 1 Year VIP Pro
  const handleVerifyLink = async (e: React.FormEvent) => {
    e.preventDefault();

    const targetEmail = email.trim().toLowerCase();
    const rawMagicLink = magicLink.trim();

    if (!targetEmail) {
      setStatusMessage({ type: 'error', text: 'Email wajib diisi!' });
      return;
    }

    if (!rawMagicLink) {
      setStatusMessage({ type: 'error', text: 'Silakan tempelkan Magic Link yang didapat dari email Anda!' });
      addLog('❌ Error: Link verifikasi kosong', 'error');
      return;
    }

    setIsVerifying(true);
    setStatusMessage({ type: 'info', text: 'Memverifikasi link & mengaktifkan Alight Motion VIP Pro...' });
    addLog(`[*] Ekstraksi oobCode & autentikasi Android client...`, 'cmd');

    try {
      const res = await fetch('/api/verify-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          magicLink: rawMagicLink,
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Respons server tidak valid (HTTP ${res.status}).`);
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || `Verifikasi gagal (${data.code || res.status})`);
      }

      const verifiedUser = data.data || data.userData;

      addLog(`✅ VERIFIKASI BERHASIL! UID: ${verifiedUser.uid}`, 'success');
      if (verifiedUser.orderId) {
        addLog(`⭐ ALIGHT MOTION PRO VIP AKTIF: Order ${verifiedUser.orderId}`, 'success');
      }
      addLog(`📅 Masa berlaku: ${verifiedUser.validUntil || '1 Tahun'}`, 'info');

      setVerificationResult({
        userData: verifiedUser,
        raw: data,
      });

      if (data.data?.stats) {
        setStats(data.data.stats);
      } else {
        refreshStats();
      }

      setStatusMessage({
        type: 'success',
        text: data.message || 'Akun Alight Motion berhasil diverifikasi dan Premium aktif!',
      });

      // Simpan ke riwayat akun terverifikasi
      const newRecord: VerifiedRecord = {
        id: `rec-${Date.now()}`,
        email: targetEmail,
        cookie: cookie.trim() || verifiedUser.orderId || 'verified_token',
        timestamp: new Date().toLocaleString('id-ID'),
        userData: verifiedUser,
        raw: data,
      };

      const updatedHistory = [newRecord, ...history.slice(0, 19)];
      setHistory(updatedHistory);
      try {
        localStorage.setItem('am_verified_history', JSON.stringify(updatedHistory));
      } catch {
        // ignore
      }

      setStep(3);
    } catch (err: any) {
      const msg = err.message || 'Verifikasi gagal';
      addLog(`❌ ERROR: ${msg}`, 'error');
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsVerifying(false);
    }
  };

  // Paste from clipboard helper
  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMagicLink(text.trim());
        addLog(`📋 Link ditempel dari clipboard (${text.slice(0, 30)}...)`, 'info');
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Tidak dapat mengakses clipboard browser. Silakan tempel secara manual.',
      });
    }
  };

  const handleClearHistory = () => {
    if (typeof window !== 'undefined' && window.confirm('Hapus seluruh riwayat akun terverifikasi?')) {
      setHistory([]);
      localStorage.removeItem('am_verified_history');
      addLog('Riwayat verifikasi dibersihkan.', 'info');
    }
  };

  const handleSelectHistory = (rec: VerifiedRecord) => {
    setEmail(rec.email);
    setCookie(rec.cookie);
    setVerificationResult({
      userData: rec.userData,
      raw: rec.raw,
    });
    setStep(3);
    addLog(`Memuat data akun riwayat: ${rec.email}`, 'info');
  };

  const resetFlow = () => {
    setStep(1);
    setMagicLink('');
    setVerificationResult(null);
    setStatusMessage({ type: null, text: '' });
    addLog('Formulir direset. Siap untuk proses baru.', 'cmd');
  };

  return (
    <div className="min-h-screen bg-[#f0ece2] text-[#20201c] flex flex-col font-sans selection:bg-[#f4b740] selection:text-[#20201c]">
      <MotionProvider />
      {/* Disclaimer Popup Modal on entry */}
      <DisclaimerModal />

      {/* Navigation & Header */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        {/* Brutalist Intro Hero Card */}
        <div data-card className="rounded-2xl bg-[#f4b740] border-[4px] border-[#20201c] shadow-[7px_7px_0px_0px_#20201c] p-4 sm:p-6 relative overflow-hidden">
          <div data-parallax="0.4" className="pointer-events-none absolute -right-10 -top-16 w-56 h-56 rounded-full bg-[#fffdf9]/25 blur-2xl" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-[#20201c] text-[#f5f1e6] px-2.5 py-1 font-mono font-bold text-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#f4b740]" />
                <span>LAYANAN VERIFIKASI AKUN BERBASIS WEB</span>
              </div>
              <h2 data-words className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight">
                <Words text="AM PREM MAGIC LINK TOOL" />
              </h2>
              <p className="font-mono text-xs sm:text-sm font-semibold text-neutral-800">
                Otomasi perolehan session cookie, pengiriman magic link ke email, dan verifikasi akun Alight Motion secara cepat dan aman.
              </p>
            </div>

            {/* Brutalist Feature Badges */}
            <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
              <div className="rounded-xl px-3 py-1 bg-[#fffdf9] border-[3px] border-[#20201c] font-mono font-bold text-xs shadow-[3px_3px_0px_0px_#20201c] flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#20201c]" />
                <span>Auto 1-Year VIP Pro</span>
              </div>
              <div className="rounded-xl px-3 py-1 bg-[#36d6a6] border-[3px] border-[#20201c] font-mono font-bold text-xs shadow-[3px_3px_0px_0px_#20201c] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#20201c]" />
                <span>AM-Reverse Engine</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Counter / Stats Banner from am-reverse logic */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 font-mono">
          <div data-card className="rounded-2xl bg-[#fffdf9] border-[3px] border-[#20201c] p-3.5 sm:p-4 shadow-[5px_5px_0px_0px_#20201c] flex items-center justify-between">
            <div>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-neutral-600 block">
                TOTAL AKTIVASI
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#166d50]">
                {Number(stats.total || 0).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="rounded-xl w-10 h-10 bg-[#dcefe6] border-[3px] border-[#20201c] flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#166d50]" />
            </div>
          </div>

          <div data-card className="rounded-2xl bg-[#fffdf9] border-[3px] border-[#20201c] p-3.5 sm:p-4 shadow-[5px_5px_0px_0px_#20201c] flex items-center justify-between">
            <div>
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-neutral-600 block">
                AKTIVASI HARI INI
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#20201c]">
                {Number(stats.today || 0).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="rounded-xl w-10 h-10 bg-[#f7c968] border-[3px] border-[#20201c] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#20201c]" />
            </div>
          </div>
        </div>

        {/* Step Progress Navigation Bar */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 font-mono text-xs font-black uppercase">
          <button
            onClick={() => setStep(1)}
            className={`rounded-xl p-2.5 sm:p-3 border-[3px] border-[#20201c] text-center transition-all cursor-pointer ${
              step === 1
                ? 'bg-[#20201c] text-[#f5f1e6] shadow-[5px_5px_0px_0px_#f4b740]'
                : 'bg-[#fffdf9] hover:bg-neutral-100 shadow-[4px_4px_0px_0px_#20201c]'
            }`}
          >
            <span className="block text-[10px] text-neutral-400">LANGKAH 1</span>
            <span className="truncate block">01 Email</span>
          </button>

          <button
            onClick={() => setStep(2)}
            className={`rounded-xl p-2.5 sm:p-3 border-[3px] border-[#20201c] text-center transition-all cursor-pointer ${
              step === 2
                ? 'bg-[#20201c] text-[#f5f1e6] shadow-[5px_5px_0px_0px_#f4b740]'
                : 'bg-[#fffdf9] hover:bg-neutral-100 shadow-[4px_4px_0px_0px_#20201c]'
            }`}
          >
            <span className="block text-[10px] text-neutral-400">LANGKAH 2</span>
            <span className="truncate block">02 Link</span>
          </button>

          <button
            onClick={() => setStep(3)}
            disabled={!verificationResult}
            className={`rounded-xl p-2.5 sm:p-3 border-[3px] border-[#20201c] text-center transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              step === 3
                ? 'bg-[#20201c] text-[#f5f1e6] shadow-[5px_5px_0px_0px_#f4b740]'
                : 'bg-[#fffdf9] hover:bg-neutral-100 shadow-[4px_4px_0px_0px_#20201c]'
            }`}
          >
            <span className="block text-[10px] text-neutral-400">LANGKAH 3</span>
            <span className="truncate block">03 VIP Pro</span>
          </button>
        </div>

        {/* Status Alert Banner */}
        {statusMessage.text && (
          <div
            className={`rounded-xl p-3.5 border-[3px] border-[#20201c] shadow-[4px_4px_0px_0px_#20201c] font-mono text-xs font-bold flex items-start sm:items-center justify-between gap-3 ${
              statusMessage.type === 'success'
                ? 'bg-[#1f9d73] text-[#20201c]'
                : statusMessage.type === 'error'
                ? 'bg-[#e2766f] text-[#20201c]'
                : 'bg-[#8aa8ea] text-[#20201c]'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {statusMessage.type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0" />}
              {statusMessage.type === 'info' && <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />}
              <span className="break-all">{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage({ type: null, text: '' })}
              className="text-[#20201c] underline text-[11px] shrink-0 hover:opacity-80 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Workflow Panels */}
        <div className="space-y-6">
          {/* STEP 1: SEND VERIFICATION LINK */}
          {step === 1 && (
            <div data-card className="rounded-2xl bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[7px_7px_0px_0px_#20201c] p-4 sm:p-6 space-y-5">
              <div className="rounded-lg flex items-start justify-between border-b-[3px] border-[#20201c] pb-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider bg-[#36d6a6] border border-[#20201c] px-2 py-0.5 inline-block">
                    STEP 01
                  </span>
                  <h3 data-words className="text-xl font-black uppercase tracking-tight mt-1">
                    <Words text="Masukkan Email Akun Alight Motion" />
                  </h3>
                  <p className="font-mono text-xs text-neutral-600">
                    Link verifikasi instan akan dikirim langsung ke alamat email Anda tanpa perlu kata sandi.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSendLink} className="space-y-4 font-mono">
                <div>
                  <label className="block text-xs font-black uppercase mb-1.5">
                    Alamat Email Target <span className="text-[#7a2a26]">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="w-4 h-4 text-neutral-500" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contoh: user@gmail.com"
                      className="rounded-xl w-full pl-10 pr-3 py-3 bg-neutral-50 border-[3px] border-[#20201c] font-bold text-sm focus:outline-none focus:bg-[#fff3d6] focus:border-[#20201c] shadow-[4px_4px_0px_0px_#20201c] transition-all"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Pastikan email aktif dan dapat menerima email dari Alight Motion.
                  </p>
                </div>

                {/* Advanced Mode Toggle for Cookie */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="text-xs font-bold text-neutral-700 underline hover:text-[#20201c] flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{showAdvanced ? 'Sembunyikan Opsi Sesi Lanjutan' : 'Opsi Sesi Lanjutan'}</span>
                  </button>

                  {showAdvanced && (
                    <div className="rounded-xl mt-2 p-3 bg-neutral-100 border-[3px] border-[#20201c] space-y-2">
                      <label className="block text-[11px] font-bold uppercase">
                        Session Identifier (Opsional)
                      </label>
                      <input
                        type="text"
                        value={cookie}
                        onChange={(e) => setCookie(e.target.value)}
                        placeholder="Otomatis digenerate oleh sistem Android dalvik..."
                        className="rounded-xl w-full px-3 py-2 bg-[#fffdf9] border-[3px] border-[#20201c] text-xs font-mono focus:outline-none focus:bg-[#fff3d6]"
                      />
                      <p className="text-[10px] text-neutral-500">
                        Sistem kini menggunakan identitytoolkit Android resmi dengan spoofing IP acak secara otomatis.
                      </p>
                    </div>
                  )}
                </div>

                {/* Submit Action Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSending}
                    className="rounded-2xl w-full sm:w-auto flex-1 py-3.5 px-6 bg-[#36d6a6] hover:bg-[#20c090] text-[#20201c] border-[3px] border-[#20201c] font-black uppercase text-sm tracking-wider shadow-[5px_5px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSending ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>MENGIRIM LINK KE EMAIL...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>KIRIM MAGIC LINK KE EMAIL &rarr;</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl w-full sm:w-auto py-3.5 px-4 bg-[#6f93e0] hover:bg-[#8aa8ea] border-[3px] border-[#20201c] font-black text-xs uppercase shadow-[4px_4px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Langsung Tempel Link &rarr;</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2: VERIFY MAGIC LINK */}
          {step === 2 && (
            <div data-card className="rounded-2xl bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[7px_7px_0px_0px_#20201c] p-4 sm:p-6 space-y-5">
              <div className="rounded-lg flex items-start justify-between border-b-[3px] border-[#20201c] pb-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider bg-[#6f93e0] border border-[#20201c] px-2 py-0.5 inline-block">
                    STEP 02
                  </span>
                  <h3 data-words className="text-xl font-black uppercase tracking-tight mt-1">
                    <Words text="Tempel Link & Aktifkan VIP Pro" />
                  </h3>
                  <p className="font-mono text-xs text-neutral-600">
                    Buka email masuk dari Alight Motion di <strong>{email || 'email Anda'}</strong>, salin link lalu tempel di bawah.
                  </p>
                </div>
              </div>

              {/* Quick Helper Links */}
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 border-[3px] border-[#20201c] font-mono font-bold text-xs flex items-center gap-1.5 shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Buka Gmail</span>
                  <ExternalLink className="w-3 h-3 text-neutral-500" />
                </a>

                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="rounded-xl px-3 py-1.5 bg-[#f4b740] hover:bg-[#f7c968] border-[3px] border-[#20201c] font-mono font-bold text-xs flex items-center gap-1.5 shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Tempel dari Clipboard</span>
                </button>
              </div>

              <form onSubmit={handleVerifyLink} className="space-y-4 font-mono">
                {/* Target Email display / editable */}
                <div className="rounded-xl p-2.5 bg-neutral-100 border-[3px] border-[#20201c] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-neutral-500">Email Target: </span>
                    <strong className="text-[#20201c]">{email || 'Belum diisi'}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[#3f66b5] underline font-bold cursor-pointer"
                    >
                      Ganti Email
                    </button>
                  </div>
                </div>

                {/* Magic Link Textarea / Input */}
                <div>
                  <label className="block text-xs font-black uppercase mb-1.5">
                    Tautan Magic Link / Kode oobCode <span className="text-[#7a2a26]">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      required
                      rows={3}
                      value={magicLink}
                      onChange={(e) => setMagicLink(e.target.value)}
                      placeholder="Tempel tautan lengkap dari email atau oobCode (contoh: https://alightcreative.com?oobCode=...)"
                      className="rounded-xl w-full p-3 bg-neutral-50 border-[3px] border-[#20201c] font-mono text-xs focus:outline-none focus:bg-[#fff3d6] focus:border-[#20201c] shadow-[4px_4px_0px_0px_#20201c] transition-all resize-none"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Sistem otomatis mengekstrak parameter <code>oobCode</code> dan melakukan sign-in sekaligus verifikasi paket VIP Pro 1 Tahun.
                  </p>
                </div>

                {/* Submit Action Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={isVerifying || !magicLink.trim()}
                    className="rounded-2xl w-full sm:w-auto flex-1 py-3.5 px-6 bg-[#6f93e0] hover:bg-[#8aa8ea] text-[#20201c] border-[3px] border-[#20201c] font-black uppercase text-sm tracking-wider shadow-[5px_5px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>MEMVERIFIKASI & MENGAKTIFKAN PRO...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>VERIFIKASI & AKTIFKAN PREMIUM &rarr;</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl w-full sm:w-auto py-3.5 px-4 bg-[#fffdf9] hover:bg-neutral-100 border-[3px] border-[#20201c] font-black text-xs uppercase shadow-[4px_4px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                  >
                    &larr; Kembali
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 3: RESULT DISPLAY */}
          {step === 3 && verificationResult && (
            <div className="space-y-4">
              <VerificationCard
                email={email}
                userData={verificationResult.userData}
                raw={verificationResult.raw}
                cookie={cookie || verificationResult.userData?.orderId || ''}
              />

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={resetFlow}
                  className="rounded-xl py-3 px-6 bg-[#f4b740] hover:bg-[#f7c968] border-[3px] border-[#20201c] font-mono font-black text-xs uppercase shadow-[4px_4px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Aktivasi Akun Lainnya</span>
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="rounded-xl py-3 px-4 bg-[#fffdf9] hover:bg-neutral-100 border-[3px] border-[#20201c] font-mono font-bold text-xs uppercase shadow-[4px_4px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                >
                  Ubah Link
                </button>
              </div>
            </div>
          )}
        </div>

        {/* History of Verified Accounts */}
        <HistorySection
          records={history}
          onClear={handleClearHistory}
          onSelect={handleSelectHistory}
        />

        {/* Live Terminal / Console Logger */}
        <LogTerminal logs={logs} onClear={clearLogs} />

        {/* Instructions & Help Card */}
        <div className="rounded-2xl bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[6px_6px_0px_0px_#20201c] p-4 sm:p-5 font-mono text-xs space-y-3">
          <div className="rounded-lg flex items-center gap-2 font-black uppercase text-sm border-b-[3px] border-[#20201c] pb-2">
            <HelpCircle className="w-4 h-4 text-[#20201c]" />
            <span>PANDUAN PENGGUNAAN SISTEM</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c]">
              <div className="font-black text-[#20201c] mb-1">1. MASUKKAN EMAIL</div>
              <p className="text-neutral-600 text-[11px] leading-relaxed">
                Ketikkan email Alight Motion Anda. Sistem memicu pengiriman magic link resmi melalui IdentityToolkit Android.
              </p>
            </div>

            <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c]">
              <div className="font-black text-[#20201c] mb-1">2. SALIN DARI EMAIL</div>
              <p className="text-neutral-600 text-[11px] leading-relaxed">
                Buka pesan masuk dari Alight Motion di inbox / spam. Salin tautan tombol &quot;Sign In / Verify&quot;.
              </p>
            </div>

            <div className="rounded-xl p-3 bg-neutral-50 border-[3px] border-[#20201c]">
              <div className="font-black text-[#20201c] mb-1">3. AKTIVASI OTOMATIS</div>
              <p className="text-neutral-600 text-[11px] leading-relaxed">
                Tempel link dan klik verifikasi. Sistem otomatis login dan mengaktifkan lisensi VIP Pro 1 Tahun.
              </p>
            </div>
          </div>

          {/* Slogan & Note banner */}
          <div className="rounded-xl p-2.5 bg-[#20201c] text-[#36d6a6] font-bold text-center border-[3px] border-[#20201c] flex items-center justify-center gap-2">
            <span>SISTEM VERIFIKASI AKUN ALIGHT MOTION - AMAN & OTOMATIS</span>
          </div>
        </div>
      </main>

      {/* Brutalist Footer */}
      <footer className="rounded-lg w-full border-t-[4px] border-[#20201c] bg-[#fffdf9] mt-8 py-5 font-mono text-xs">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-center gap-2 text-center">
          <span>Developed by</span>
          <strong className="px-2 py-0.5 border-[3px] border-[#20201c] bg-[#f4b740] rounded-lg uppercase">eqsvsall</strong>
        </div>
      </footer>
    </div>
  );
}
