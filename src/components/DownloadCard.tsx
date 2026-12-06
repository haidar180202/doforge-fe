'use client';
import React from 'react';

interface DownloadCardProps {
  jobId: string;
  fileName: string;
  sizeBytes: number;
}

export default function DownloadCard({ jobId, fileName, sizeBytes }: DownloadCardProps) {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
  const token = typeof window !== 'undefined' ? localStorage.getItem('docforge_token') : '';

  const handleDownload = async () => {
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Gagal mengunduh file');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'dokumen_hasil.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      alert('Gagal mengunduh file dokumen.');
    }
  };

  return (
    <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-center justify-between">
      <div>
        <h5 className="text-sm font-bold text-emerald-900">Dokumen Berhasil Dirender!</h5>
        <p className="text-xs text-emerald-700 mt-0.5">
          {fileName} ({(sizeBytes / 1024).toFixed(1)} KB)
        </p>
      </div>
      <button
        onClick={handleDownload}
        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow cursor-pointer"
      >
        Unduh Hasil
      </button>
    </div>
  );
}
