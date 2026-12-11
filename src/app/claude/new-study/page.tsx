/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item: any) => item.str).join(' ');
    pages.push(text);
  }
  return pages.join('\n\n');
}

export default function NewStudy() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [paper, setPaper] = useState('');
  const [problem, setProblem] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfText, setPdfText] = useState('');
  const [pdfExtracting, setPdfExtracting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.pdfjsLib) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      };
      document.head.appendChild(script);
    }
  }, []);

  const handlePdfSelect = async (file: File) => {
    setPdfFile(file);
    setPdfExtracting(true);
    setError('');
    try {
      const text = await extractPdfText(file);
      setPdfText(text);
    } catch (e: any) {
      setError(`Failed to read PDF: ${e.message}`);
      setPdfFile(null);
      setPdfText('');
    } finally {
      setPdfExtracting(false);
    }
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
          paperText: pdfText || undefined,
        }),
      });

      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        setError(`Server error: ${text.slice(0, 200)}`);
        setLoading(false);
        return;
      }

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
          Optionally upload the paper PDF for Claude to reference during generation.
        </p>

        <div className="bg-white rounded-xl shadow-md border p-6 space-y-6">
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
              Describe the system in detail, or paste the prompt used to re-vibe this paper.
            </p>
            <textarea
              value={systemPrompt}
              onChange={e => setSystemPrompt(e.target.value)}
              placeholder="Describe the system in detail: its interaction model, visual design, key features, how users interact with it, what makes it unique..."
              className="w-full border rounded-lg px-4 py-2.5 text-sm h-48 font-mono focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">Paper PDF (optional)</label>
            <p className="text-xs text-gray-500 mb-2">
              Upload the paper so Claude can reference it when analyzing the system and generating the interface.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={pdfExtracting}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium px-4 py-2 rounded-lg border text-sm transition-colors disabled:opacity-50"
              >
                {pdfExtracting ? 'Reading PDF...' : pdfFile ? 'Change PDF' : 'Upload PDF'}
              </button>
              {pdfExtracting && (
                <span className="inline-block w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              )}
              {pdfFile && !pdfExtracting && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-green-700 font-medium">{pdfFile.name}</span>
                  <span className="text-xs text-gray-400">({Math.round(pdfText.length / 1000)}k chars extracted)</span>
                  <button
                    type="button"
                    onClick={() => { setPdfFile(null); setPdfText(''); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) handlePdfSelect(file);
                }}
                className="hidden"
              />
            </div>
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
            <li>Claude analyzes the system prompt {pdfFile ? 'and paper PDF ' : ''}and generates a <strong>description</strong>, <strong>design decisions</strong>, and <strong>evaluation dimensions</strong></li>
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
