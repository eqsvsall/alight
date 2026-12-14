'use client';

import React, { useState } from 'react';
import { ShieldAlert, Check, X } from 'lucide-react';

export default function DisclaimerModal() {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20201c]/70 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="rounded-2xl relative w-full max-w-lg bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[9px_9px_0px_0px_#20201c] p-5 sm:p-6 space-y-4 font-sans text-[#20201c]">
        {/* Close Button Top-Right */}
        <button
          onClick={() => setIsOpen(false)}
          className="rounded-xl absolute top-3 right-3 p-1.5 bg-neutral-100 hover:bg-neutral-200 border-[3px] border-[#20201c] font-bold shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          aria-label="Tutup Disclaimer"
        >
          <X className="w-4 h-4 text-[#20201c]" />
        </button>

        {/* Header Section */}
        <div className="flex items-start gap-3 pr-8">
          <div className="rounded-xl w-10 h-10 bg-[#f4b740] border-[3px] border-[#20201c] flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_#20201c]">
            <ShieldAlert className="w-5 h-5 text-[#20201c]" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider bg-[#20201c] text-[#36d6a6] px-2 py-0.5 inline-block">
              INFORMASI RESMI
            </span>
            <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight mt-1 text-[#20201c]">
              DISCLAIMER PENGGUNAAN
            </h3>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-3 font-mono text-xs text-neutral-800 leading-relaxed border-t-[3px] border-b-[3px] border-neutral-200 py-3">
          <p>
            Selamat datang di <strong>eqsvsall</strong>!
          </p>
          <p className="text-[11px] text-neutral-700 leading-normal">
            Alat ini hanya memverifikasi akun Alight Motion milik Anda sendiri melalui magic link yang dikirim ke email Anda. Gunakan dengan bijak dan hanya untuk akun yang Anda miliki.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1 font-mono">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-xl w-full py-2.5 px-5 bg-[#20201c] hover:bg-neutral-800 text-[#f5f1e6] border-[3px] border-[#20201c] font-black uppercase text-xs shadow-[4px_4px_0px_0px_#f4b740] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5 text-[#36d6a6]" />
            <span>Saya Mengerti</span>
          </button>
        </div>

        {/* Small Bottom Credit Note */}
        <div className="pt-2 text-center border-t border-neutral-200">
          <span className="font-mono text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
            POWER BY EQSVSALL
          </span>
        </div>
      </div>
    </div>
  );
}
