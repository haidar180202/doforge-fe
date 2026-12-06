'use client';
import React, { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { TemplateItem, GenerationJob, OutputFormat } from '@/types';

export default function Dashboard() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [instructions, setInstructions] = useState<string>('');
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [rawJson, setRawJson] = useState<string>('');
  
  // Upload template state
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateFormat, setNewTemplateFormat] = useState<OutputFormat>('pdf');
  const [newTemplateFile, setNewTemplateFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [currentJob, setCurrentJob] = useState<GenerationJob | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const loadTemplates = async () => {
    try {
      const res = await apiFetch<{ items: TemplateItem[] }>('/templates');
      setTemplates(res.items || []);
      if (res.items?.length && !selectedTemplateId) {
        setSelectedTemplateId(res.items[0].id);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleUploadTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateFile) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', newTemplateFile);
    formData.append('name', newTemplateName);
    formData.append('output_format', newTemplateFormat);

    try {
      await apiFetch('/templates', { method: 'POST', body: formData });
      setNewTemplateName('');
      setNewTemplateFile(null);
      await loadTemplates();
    } catch (err: any) {
      setError(err.message || 'Gagal upload template');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplateId) {
      setError('Pilih template terlebih dahulu!');
      return;
    }
    if (!instructions.trim()) {
      setError('Instruksi AI wajib diisi!');
      return;
    }
    if (!rawFile && !rawJson.trim()) {
      setError('Pilih file data mentah (CSV/XLSX) atau isi JSON mentah!');
      return;
    }

    setLoading(true);
    setError(null);
    setCurrentJob(null);

    const formData = new FormData();
    formData.append('template_id', selectedTemplateId);
    formData.append('instructions', instructions);
    if (rawFile) {
      formData.append('raw_file', rawFile);
    } else if (rawJson.trim()) {
      formData.append('raw_json', rawJson);
    }

    try {
      const job = await apiFetch<GenerationJob>('/jobs/analyze', {
        method: 'POST',
        body: formData,
      });
      setCurrentJob(job);
    } catch (err: any) {
      setError(err.message || 'Gagal analisis job');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!currentJob) return;
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch<GenerationJob>(`/jobs/${currentJob.job_id}/generate`, {
        method: 'POST',
        body: { answers },
      });
      setCurrentJob(res);
    } catch (err: any) {
      setError(err.message || 'Gagal render dokumen');
    } finally {
      setLoading(false);
    }
  };

  const handleDirectDownload = async () => {
    if (!currentJob || !currentJob.job_id) return;
    setDownloading(true);
    setError(null);

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
      const token = localStorage.getItem('docforge_token');

      const res = await fetch(`${API_BASE}/jobs/${currentJob.job_id}/download`, {
        method: 'GET',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error?.message || 'Gagal mengunduh dokumen');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = currentJob.output?.file_name || 'dokumen_hasil.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err: any) {
      setError(err.message || 'Gagal mendownload file');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Kolom Kiri: Upload Template & Pilih */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold text-gray-900 mb-4">1. Upload Template Baru</h3>
          <form onSubmit={handleUploadTemplate} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nama Template</label>
              <input
                type="text"
                required
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm text-gray-900"
                placeholder="Laporan Keuangan"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Format Output</label>
              <select
                value={newTemplateFormat}
                onChange={(e) => setNewTemplateFormat(e.target.value as OutputFormat)}
                className="w-full px-3 py-2 border rounded-lg text-sm bg-white text-gray-900"
              >
                <option value="pdf">PDF (ReportLab)</option>
                <option value="pptx">PPTX (PowerPoint)</option>
                <option value="xlsx">XLSX (Excel)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">File Template (.pdf/.pptx/.xlsx)</label>
              <input
                type="file"
                required
                onChange={(e) => setNewTemplateFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-lg transition"
            >
              Simpan Template
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Daftar Template</h3>
          {templates.length === 0 ? (
            <p className="text-sm text-gray-500">Belum ada template. Upload dulu di atas.</p>
          ) : (
            <ul className="space-y-2">
              {templates.map((t) => (
                <li
                  key={t.id}
                  onClick={() => setSelectedTemplateId(t.id)}
                  className={`p-3 rounded-lg border text-sm cursor-pointer transition ${
                    selectedTemplateId === t.id ? 'border-indigo-600 bg-indigo-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="font-semibold text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500 uppercase font-mono mt-1">Format: {t.output_format}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Kolom Kanan: Job Generator (Analyze & Generate) */}
      <div className="md:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-bold text-gray-900 mb-4">2. Buat Dokumen (Analyze & Generate)</h3>
          
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleAnalyze} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Template yang Akan Dipakai</label>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm bg-white text-gray-900"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.output_format.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instruksi / Catatan untuk AI</label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm text-gray-900"
                placeholder="Misal: Buat ringkasan profesional, fokus pada angka penjualan Q3."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Data Mentah (CSV / XLSX / TXT)</label>
                <input
                  type="file"
                  onChange={(e) => setRawFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Atau JSON Mentah (Opsional)</label>
                <input
                  type="text"
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm font-mono text-xs text-gray-900"
                  placeholder='{"items": [{"name": "A", "val": 100}]}'
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedTemplateId}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Menganalisis via AI...' : 'Tahap 1: Analisis Template & Data'}
            </button>
          </form>

          {/* Hasil Analisis / Klarifikasi */}
          {currentJob && (
            <div className="mt-8 border-t pt-6 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-gray-900">Hasil Analisis AI</h4>
                <span className="text-xs uppercase px-2.5 py-1 rounded-full font-semibold bg-amber-100 text-amber-800">
                  {currentJob.status}
                </span>
              </div>

              {currentJob.assumptions && currentJob.assumptions.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-xs text-blue-800">
                  <span className="font-semibold">Asumsi AI:</span>
                  <ul className="list-disc list-inside mt-1">
                    {currentJob.assumptions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pertanyaan Klarifikasi */}
              {currentJob.clarification_questions && currentJob.clarification_questions.length > 0 && (
                <div className="space-y-3">
                  <h5 className="text-sm font-semibold text-gray-700">Pertanyaan Klarifikasi:</h5>
                  {currentJob.clarification_questions.map((q) => (
                    <div key={q.id} className="bg-gray-50 p-3 rounded-lg border">
                      <p className="text-xs font-medium text-gray-800 mb-1">{q.question}</p>
                      <input
                        type="text"
                        defaultValue={q.default || ''}
                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                        className="w-full px-2 py-1.5 border rounded text-xs bg-white text-gray-900"
                        placeholder="Jawaban Anda..."
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Tombol Render Final */}
              {currentJob.status === 'awaiting_confirmation' && (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Merender Dokumen...' : 'Tahap 2: Konfirmasi & Render Dokumen Final'}
                </button>
              )}

              {/* Hasil Dokumen Jadi */}
              {currentJob.status === 'completed' && currentJob.output && (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-center justify-between">
                  <div>
                    <h5 className="text-sm font-bold text-emerald-900">Dokumen Berhasil Dirender!</h5>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      {currentJob.output.file_name} ({(currentJob.output.size_bytes / 1024).toFixed(1)} KB)
                    </p>
                  </div>
                  <button
                    onClick={handleDirectDownload}
                    disabled={downloading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow cursor-pointer disabled:opacity-50"
                  >
                    {downloading ? 'Mengunduh...' : 'Unduh Hasil'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
