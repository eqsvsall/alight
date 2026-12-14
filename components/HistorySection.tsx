'use client';

import React, { useState } from 'react';
import { History, Trash2, Copy, Check, ChevronDown, ChevronUp, Download, FileJson } from 'lucide-react';

export interface VerifiedRecord {
  id: string;
  email: string;
  cookie: string;
  timestamp: string;
  userData: any;
  raw: any;
}

interface HistorySectionProps {
  records: VerifiedRecord[];
  onClear: () => void;
  onSelect: (record: VerifiedRecord) => void;
}

export default function HistorySection({
  records,
  onClear,
  onSelect,
}: HistorySectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (records.length === 0) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadAllJSON = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      source: 'AM Prem Verifier',
      totalRecords: records.length,
      records: records,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `am-verified-backup-${timestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSingleJSON = (record: VerifiedRecord) => {
    const recordData = {
      exportDate: new Date().toISOString(),
      source: 'AM Prem Verifier',
      ...record,
    };
    const blob = new Blob([JSON.stringify(recordData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `am-account-${record.email.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl w-full bg-[#fffdf9] border-[4px] border-[#20201c] shadow-[6px_6px_0px_0px_#20201c] p-4 font-mono">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-left font-black uppercase text-sm text-[#20201c] hover:text-neutral-700"
        >
          <History className="w-4 h-4 text-[#20201c]" />
          <span>RIWAYAT AKUN TERVERIFIKASI ({records.length})</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          {/* Download JSON Bulk Backup Button */}
          <button
            onClick={handleDownloadAllJSON}
            className="rounded-xl px-2.5 py-1.5 text-xs bg-[#f4b740] hover:bg-[#f7c968] text-[#20201c] border-[3px] border-[#20201c] font-bold flex items-center gap-1.5 shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
            title="Download JSON Backup untuk semua riwayat akun"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JSON Backup</span>
          </button>

          <button
            onClick={onClear}
            className="rounded-xl px-2 py-1.5 text-xs bg-[#f8dcd9] hover:bg-[#e2766f] text-[#7a2a26] border-[3px] border-[#20201c] font-bold flex items-center gap-1 shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
          >
            <Trash2 className="w-3 h-3" />
            <span>Hapus Semua</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
          {records.map((rec) => (
            <div
              key={rec.id}
              data-card
              className="rounded-xl p-3 bg-neutral-100 border-[3px] border-[#20201c] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs hover:bg-neutral-50 transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#20201c]">{rec.email}</span>
                  <span className="text-[10px] bg-[#36d6a6] border border-[#20201c] px-1.5 py-0.2 font-black">
                    VERIFIED
                  </span>
                </div>
                <span className="text-[11px] text-neutral-500">{rec.timestamp}</span>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end flex-wrap">
                <button
                  onClick={() => onSelect(rec)}
                  className="rounded-xl px-2 py-1 bg-[#6f93e0] hover:bg-[#8aa8ea] border-[3px] border-[#20201c] font-bold text-[11px] shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                >
                  Lihat Detail
                </button>
                <button
                  onClick={() => handleDownloadSingleJSON(rec)}
                  className="rounded-xl px-2 py-1 bg-[#f7c968] hover:bg-[#fff3d6] border-[3px] border-[#20201c] font-bold text-[11px] shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1"
                  title="Unduh JSON akun ini"
                >
                  <FileJson className="w-3 h-3 text-neutral-800" />
                  <span>JSON</span>
                </button>
                <button
                  onClick={() => handleCopy(rec.email, rec.id)}
                  className="rounded-xl px-2 py-1 bg-[#fffdf9] hover:bg-neutral-200 border-[3px] border-[#20201c] font-bold text-[11px] shadow-[3px_3px_0px_0px_#20201c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1"
                >
                  {copiedId === rec.id ? <Check className="w-3 h-3 text-[#166d50]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === rec.id ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
