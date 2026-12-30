import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function normalizeModel(value) {
  return String(value || '')
    .trim()
    .replace(/^models\//, '');
}

export async function GET() {
  const apiKey =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim() ||
    '';
  const fastModel =
    normalizeModel(process.env.GEMINI_FAST_MODEL) || 'gemini-3.5-flash-lite';
  const smartModel =
    normalizeModel(process.env.GEMINI_SMART_MODEL) ||
    normalizeModel(process.env.GEMINI_MODEL) ||
    'gemini-3.5-flash';

  return NextResponse.json(
    {
      configured: Boolean(apiKey),
      provider: 'Google Gemini',
      model: fastModel,
      fastModel,
      smartModel,
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
