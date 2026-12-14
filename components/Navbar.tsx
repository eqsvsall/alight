'use client';

import React from 'react';
import { Words } from './words';
import Image from 'next/image';


export default function Navbar() {
  return (
    <header className="rounded-lg w-full border-b-[4px] border-[#20201c] bg-[#f4b740]">
      {/* Main Header Bar */}
      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 bg-[#20201c] border-[3px] border-[#20201c] shadow-[4px_4px_0px_0px_#20201c] rounded-sm overflow-hidden flex items-center justify-center shrink-0 rotate-[-2deg]">
            <Image
              src="/logo.png"
              alt="Logo eqsvsall"
              width={48}
              height={48}
              className="w-full h-full object-cover"
              priority
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 data-words className="text-xl sm:text-2xl font-black tracking-tight text-[#20201c] uppercase">
                <Words text="eqsvsall" />
              </h1>
              <span className="px-2 py-0.5 text-xs font-black bg-[#6f93e0] border-[3px] border-[#20201c] shadow-[3px_3px_0px_0px_#20201c] rounded-sm uppercase">
                v2.0
              </span>
            </div>
            <p className="text-xs font-mono font-semibold text-neutral-800">
              Layanan Otomatisasi Pengiriman Magic Link & Verifikasi Akun
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}
