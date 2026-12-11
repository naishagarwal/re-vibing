/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function NewStudy() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [paper, setPaper] = useState('');
  const [problem, setProblem] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePdfUpload = async (file: File) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please upload a PDF file.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('PDF must be under 20 MB.');
      return;
    }

    setPdfName(file.name);
    setExtracting(true);
    setError('');
    setStatus('Extracting paper details from PDF... This may take 15-30 seconds.');

    try {
      const buffer = await file.arrayBuffer();
      const base64 = btoa(
        new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'extract-pdf', pdf: base64 }),
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        if (data.name && !name) setName(data.name);
        if (data.citation) setPaper(data.citation);
        if (data.problem) setProblem(data.problem);
        if (data.systemDescription) setSystemPrompt(data.systemDescription);
        setStatus('Paper details extracted! Review and edit the fields below, then generate.');
      }
    } catch (e: any) {
      setError(`PDF extraction failed: ${e.message}`);
    } finally {
      setExtracting(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePdfUpload(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePdfUpload(file);
  };

  const handleCreate = async () => {
    if (!name.trim() || !systemPrompt.trim()) return;
    setLoading(true);
    setError('');
    setStatus('Generating system analysis and interface... This may take 30-60 seconds.');

    try {
      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: name.trim(),
          paper: paper.trim() || 'Unknown',
          problem: problem.trim() || 'Not specified',
          systemPrompt: systemPrompt.trim(),
        }),
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setStatus('System created! Redirecting to evaluation...');
      setTimeout(() => router.push(`/claude/evaluation?study=${data.study.id}`), 1000);
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <Link href="/claude" className="text-violet-600 hover:underline font-bold mb-6 inline-block">
          ← Back to Claude Prototypes
        </Link>

        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">New Study System</h1>
        <p className="text-gray-600 mb-8">
          Input a paper&apos;s details and system prompt to generate a re-vibed interface with evaluation criteria.
          Claude will create the interface, design decision analysis, and custom evaluation dimensions.
        </p>

        <div className="bg-white rounded-xl shadow-md border p-6 space-y-6">
          {/* PDF Upload */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Upload Paper PDF</label>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                dragOver ? 'border-violet-500 bg-violet-50' :
                pdfName ? 'border-green-400 bg-green-50' :
                'border-gray-300 hover:border-violet-400 hover:bg-gray-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={onFileChange}
                className="hidden"
              />
              {extracting ? (
                <div className="flex items-center justify-center gap-2 text-violet-600">
                  <span className="inline-block w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                  <span className="font-medium">Reading paper...</span>
                </div>
              ) : pdfName ? (
                <div>
                  <p className="text-green-700 font-medium">{pdfName}</p>
                  <p className="text-xs text-gray-500 mt-1">Click or drop another PDF to replace</p>
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 font-medium">Drop a paper PDF here, or click to browse</p>
                  <p className="text-xs text-gray-400 mt-1">Claude will extract the title, citation, problem, and system details</p>
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-gray-400 uppercase tracking-wide">or fill in manually</span></div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">System / Paper Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. TaleBrush, BubbleCursor, CrossY..."
              className="w-full border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">Paper Citation</label>
            <input
              value={paper}
              onChange={e => setPaper(e.target.value)}
              placeholder="e.g. Chung et al., CHI 2022"
              className="w-full border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">Problem Statement</label>
            <textarea
              value={problem}
              onChange={e => setProblem(e.target.value)}
              placeholder="What problem does this system solve? What challenge does it address?"
              className="w-full border rounded-lg px-4 py-2.5 text-sm h-20 focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">System Prompt *</label>
            <p className="text-xs text-gray-500 mb-2">
              Paste the system prompt used to re-vibe this paper (e.g. from the UIST re-vibing workshop).
              Include as much detail about the system&apos;s design, interaction techniques, and interface as possible.
            </p>
            <textarea
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              placeholder="Describe the system in detail: its interaction model, visual design, key features, how users interact with it, what makes it unique..."
              className="w-full border rounded-lg px-4 py-2.5 text-sm h-48 font-mono focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {status && !error && (
            <div className="bg-violet-50 border border-violet-200 text-violet-700 rounded-lg p-3 text-sm flex items-center gap-2">
              {loading && <span className="inline-block w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />}
              {status}
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={loading || !name.trim() || !systemPrompt.trim()}
            className="w-full bg-violet-600 text-white font-bold py-3 rounded-lg hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-md text-lg flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating System...
              </>
            ) : (
              'Generate Re-Vibed System'
            )}
          </button>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3">What happens next</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-700">
            <li>Claude analyzes the system prompt and generates a <strong>description</strong>, <strong>design decisions</strong>, and <strong>custom evaluation dimensions</strong></li>
            <li>An interactive <strong>re-vibed interface</strong> is generated as a working demo</li>
            <li>Alternative <strong>variant designs</strong> are proposed with predicted scores</li>
            <li>You&apos;re taken to the <strong>evaluation page</strong> where you can:
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Review and edit evaluation criteria and scores</li>
                <li>Generate new interface variations</li>
                <li>Provide feedback and re-evaluate</li>
                <li>Track the evolution of scores through the version slider</li>
              </ul>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
