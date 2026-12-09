import { NextResponse } from 'next/server';
import { getPage } from '../../generated-store';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) {
    return new NextResponse(
      `<!DOCTYPE html><html><head><title>Not Found</title>
<script src="https://cdn.tailwindcss.com"></script></head>
<body class="min-h-screen bg-gray-50 flex items-center justify-center">
<div class="text-center p-12">
<h1 class="text-4xl font-bold text-gray-900 mb-4">Page Not Generated Yet</h1>
<p class="text-gray-600 mb-6">This interface hasn't been generated, or the server restarted since it was created.</p>
<a href="/evaluation" class="text-indigo-600 hover:underline font-medium">&larr; Back to Evaluation</a>
</div></body></html>`,
      { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  return new NextResponse(page.html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
