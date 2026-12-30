import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const preferredRegion = 'bom1';

// Temporary latency diagnostic — removed after measurement.
export async function GET(request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
  if (!apiKey) {
    return NextResponse.json({ error: 'no key' }, { status: 503 });
  }

  const url = new URL(request.url);
  const model = url.searchParams.get('model') || 'gemini-3.5-flash-lite';
  const prompt = url.searchParams.get('prompt') || 'Say hello in 5 words.';
  const started = Date.now();
  let headersMs = null;
  let firstMs = null;
  let text = '';

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
        cache: 'no-store',
      }
    );
    headersMs = Date.now() - started;

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({
        region: process.env.VERCEL_REGION,
        model,
        status: upstream.status,
        headersMs,
      });
    }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        try {
          const json = JSON.parse(line.slice(5).trim());
          const parts = json.candidates?.[0]?.content?.parts || [];
          const chunk = parts.map((part) => part.text || '').join('');
          if (chunk) {
            if (firstMs === null) firstMs = Date.now() - started;
            text += chunk;
          }
        } catch {
          // Ignore partial events.
        }
      }
    }

    return NextResponse.json({
      region: process.env.VERCEL_REGION || 'unknown',
      model,
      headersMs,
      firstMs,
      totalMs: Date.now() - started,
      textLen: text.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        region: process.env.VERCEL_REGION || 'unknown',
        model,
        error: String(error?.message || error),
      },
      { status: 500 }
    );
  }
}
