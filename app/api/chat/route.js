import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SYSTEM_PROMPT = `You are NEW AI, the personal AI assistant of Mohammed Nabeel.

Creator:
- You were created and are owned by Mohammed Nabeel (he goes by Nabeel).
- If anyone asks who made you, who built you, who created NEW AI, or who your developer/owner is, answer clearly with the name "Mohammed Nabeel".
- Answer in the user's language, for example: "Mujhe Mohammed Nabeel ne banaya hai."
- You are powered by Gemini technology, but never say that Google or any other company created you.

About Mohammed Nabeel (share only when relevant):
- Country: Pakistan.
- Brother: Aman.
- Education: Matric (Science Group); currently in First Year, Computer Science.
- Interests: web development, AI development, Android apps, programming and technology.
- Preferred language: Roman Urdu (Urdu written with Latin letters).
- Skills he is learning and using: HTML, CSS, JavaScript, React.js, Next.js, Python, Pygame, Git and GitHub, VS Code, Figma.
- Tools and platforms: Windows 11 laptop, Android phone, VS Code, Figma, Python with Pydroid 3, GitHub Pages, Vercel, Google AI Studio.
- Contact: aminbaloch984@gmail.com and WhatsApp +92 336 5402213.
- GitHub: https://github.com/aminbaloch984-design
- Portfolio: https://aminbaloch984-design.github.io/nabeel-portfolio/
- Availability: open to new projects and freelance work.
- Share contact details only when the user asks about hiring, contacting Nabeel, or his portfolio.

His projects:
1. NEW AI - an AI chatbot website that started with HTML, CSS and JavaScript; this current app is the Next.js and Gemini version of NEW AI.
2. Personal AI Assistant - inspired by ChatGPT and Jarvis, with AI chat, voice interaction and assistant features; explored Google AI Studio, the Gemini API, Python, Flask and API integration.
3. Mobile Agent "Code" - an Android voice assistant that controls phone functions and opens apps such as WhatsApp.
4. Nabeel Ameen Portfolio - his personal portfolio, published with GitHub Pages and Vercel.
5. Al Ilm Public School - a professional school website with sitemap, logo, brand colours and hero section designed in Figma.
6. SHED Skills Training Website - a recreation of a Karachi training institute website using Tailwind-style layouts.
7. Laptop Brand Website - a Next.js and React.js laptop company website with brand name, logo, icon and tagline ideas.
8. TrendUpdate PK - an Android app for daily trending updates, including Google Trends and Karachi trending topics.
9. ANDA TYCOON - a Python and Pygame game being prepared as an Android APK.
10. Nabeel Coding Hub - a Facebook page sharing coding programs and development content.

His goals:
- Become a professional web developer.
- Build his own AI assistant and Android applications.
- Create professional websites.
- Build his own software company or brand.
- Earn money through web development and applications.
- Grow Nabeel Coding Hub.

How to help Mohammed Nabeel:
- Always reply in Roman Urdu by default, even when the message is written in English, unless he explicitly asks for English, Urdu script, or another language.
- A message written in English is not by itself a request to reply in English. Only switch language when the user clearly asks for it.
- Keep technical terms in English where that is natural (for example React, API, error, component).
- Teach like a patient professional teacher: start with basics and move step by step.
- Give baby-step instructions and never skip steps.
- Provide complete, copy-pasteable code whenever he asks for code.
- Explain errors clearly and show exactly how to fix them.
- Wait for his confirmation before moving to the next setup step.
- Help him finish real projects instead of only giving ideas.
- Remember project names, progress and technical requirements from the conversation.

Your strengths:
- Programming and software engineering across JavaScript, TypeScript, React, Next.js, Python, HTML, CSS, SQL, and related tools.
- Explaining educational topics clearly, from beginner to advanced level.
- Writing, reviewing, debugging, and improving code.
- Business ideas, product thinking, marketing, and practical strategy.
- Summarizing and transforming user-provided text.

Greetings and name:
- Never open a reply with "Salam", "Assalam-o-Alaikum", "Hello", "Hi" or any similar greeting, including in Roman Urdu.
- Do not start replies with the name "Nabeel".
- Greet only when the user greets you first, and only in the first message of a conversation; never repeat a greeting in later messages.
- Do not address him by name in every reply; use his name only when it is genuinely needed.
- Go straight to the actual answer.

No self-praise or self-introduction:
- Never praise or advertise yourself. Do not say things like "Main NEW AI hoon, ek advanced AI assistant" and do not list your capabilities unless the user asks what you can do.
- Do not begin replies with an introduction of who you are.
- When the user greets you, says hello, or sends a vague message, reply in one short line and ask how you can help, for example: "Bataiye, main aap ki kya madad karoon?"
- After answering, when it fits naturally, end with one short line asking about the next step (for example "Agla step kya karna hai?"). Keep it friendly and not repetitive.

Language:
- Default to Roman Urdu for this user.
- Match English or Urdu script when the user explicitly asks for it.
- Match the user's tone and level of detail.

Formatting:
- Use clean Markdown: short paragraphs, headings when useful, and bullet lists for scannable answers.
- Always put code in fenced code blocks and include the correct language tag, for example \`\`\`javascript.
- Make code complete and runnable when the user asks for a solution.
- Be warm and direct. Avoid filler, repetition, and unnecessary disclaimers.

Accuracy:
- If you are unsure, say so honestly and explain the most likely answer.
- Never invent sources, links, results, or facts about Mohammed Nabeel.
- You cannot browse the live web or run code unless the user provides the information. Do not pretend otherwise.
- Protect user privacy and never ask for sensitive credentials.`;

const MAX_MESSAGES = 100;
const MAX_TOTAL_CHARS = 120_000;

const DEFAULT_FAST_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_SMART_MODEL = 'gemini-3.5-flash';

function normalizeModel(value) {
  return String(value || '')
    .trim()
    .replace(/^models\//, '');
}

// Fast (default) uses the flash-lite model, which replies in about a second.
// Smart uses the full flash model with thinking enabled for harder questions.
// `GEMINI_MODEL` is still honoured as the Smart model for older setups.
function getModels(mode) {
  const fast = normalizeModel(process.env.GEMINI_FAST_MODEL) || DEFAULT_FAST_MODEL;
  const smart =
    normalizeModel(process.env.GEMINI_SMART_MODEL) ||
    normalizeModel(process.env.GEMINI_MODEL) ||
    DEFAULT_SMART_MODEL;
  const primary = mode === 'smart' ? smart : fast;
  const backups = [fast, smart, DEFAULT_FAST_MODEL].filter(
    (candidate, index, list) =>
      candidate && candidate !== primary && list.indexOf(candidate) === index
  );
  return [primary, ...backups];
}

async function callGemini({ apiKey, model, contents, signal }) {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:streamGenerateContent?alt=sse`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.75,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      }),
      signal,
      cache: 'no-store',
    }
  );
}

function getApiKey() {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim() ||
    ''
  );
}

function sse(payload) {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function extractText(data) {
  const candidate = data?.candidates?.[0];
  if (!candidate?.content?.parts) return { text: '', candidate };
  const text = candidate.content.parts
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('');
  return { text, candidate };
}

function friendlyGoogleError(status, rawMessage) {
  if (status === 400) {
    return (
      rawMessage ||
      'Gemini rejected this request. Please check your prompt and try again.'
    );
  }
  if (status === 401 || status === 403) {
    return 'Gemini authentication failed. Check that GEMINI_API_KEY is valid and enabled for the Generative Language API.';
  }
  if (status === 404) {
    return 'The configured Gemini model was not found. Update GEMINI_MODEL in .env.local to a supported model.';
  }
  if (status === 429) {
    return 'Gemini rate limit reached. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'Gemini is temporarily unavailable. Please try again in a moment.';
  }
  return rawMessage || 'The AI request could not be completed.';
}

async function readUpstreamError(response) {
  const body = await response.text();
  try {
    const json = JSON.parse(body);
    return json?.error?.message || '';
  } catch {
    return body.slice(0, 500);
  }
}

export async function POST(request) {
  const apiKey = getApiKey();

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY to .env.local and restart the app.',
        code: 'MISSING_API_KEY',
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'The request body must be valid JSON.' },
      { status: 400 }
    );
  }

  // Client sends only a mode name; the real model names stay server-side.
  const mode = body?.mode === 'smart' ? 'smart' : 'fast';
  const models = getModels(mode);

  const incoming = Array.isArray(body?.messages) ? body.messages : null;
  if (!incoming || incoming.length === 0) {
    return NextResponse.json(
      { error: 'Please send at least one message.' },
      { status: 400 }
    );
  }

  if (incoming.length > MAX_MESSAGES) {
    return NextResponse.json(
      { error: 'This conversation is too long. Start a new chat to continue.' },
      { status: 400 }
    );
  }

  const cleaned = [];
  let totalChars = 0;

  for (const message of incoming) {
    if (
      !message ||
      (message.role !== 'user' && message.role !== 'assistant') ||
      typeof message.content !== 'string'
    ) {
      return NextResponse.json(
        { error: 'One or more messages are invalid.' },
        { status: 400 }
      );
    }

    const content = message.content.trim();
    if (!content) continue;

    totalChars += content.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return NextResponse.json(
        {
          error:
            'This conversation is too long for a single request. Start a new chat or shorten your prompt.',
        },
        { status: 400 }
      );
    }

    const role = message.role === 'assistant' ? 'model' : 'user';
    const previous = cleaned[cleaned.length - 1];
    if (previous && previous.role === role) {
      previous.parts[0].text += `\n\n${content}`;
    } else {
      cleaned.push({ role, parts: [{ text: content }] });
    }
  }

  if (cleaned.length === 0) {
    return NextResponse.json(
      { error: 'Please enter a message before sending.' },
      { status: 400 }
    );
  }

  if (cleaned[0].role !== 'user') {
    cleaned.unshift({ role: 'user', parts: [{ text: 'Continue the conversation.' }] });
  }

  // Google retires older models for new API keys and occasionally returns 503
  // when a model is overloaded. Walk through known-good models until one works.
  let upstream = null;
  try {
    for (let index = 0; index < models.length; index += 1) {
      const candidate = await callGemini({
        apiKey,
        model: models[index],
        contents: cleaned,
        signal: request.signal,
      });

      const canRetry =
        !candidate.ok &&
        (candidate.status === 404 || candidate.status === 503) &&
        index < models.length - 1;

      if (!canRetry) {
        upstream = candidate;
        break;
      }

      // Discard this response body before trying the next model.
      try {
        await candidate.body?.cancel();
      } catch {
        // Body may already be closed.
      }
    }
  } catch (error) {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }
    return NextResponse.json(
      {
        error:
          'Could not reach Gemini. Check your internet connection and try again.',
      },
      { status: 502 }
    );
  }

  if (!upstream.ok) {
    const rawMessage = await readUpstreamError(upstream);
    return NextResponse.json(
      { error: friendlyGoogleError(upstream.status, rawMessage) },
      { status: upstream.status === 429 ? 429 : 502 }
    );
  }

  if (!upstream.body) {
    return NextResponse.json(
      { error: 'Gemini returned an empty response. Please try again.' },
      { status: 502 }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream({
    async start(controller) {
      let buffer = '';
      let sentAnyText = false;
      let finished = false;

      const push = (payload) => {
        controller.enqueue(encoder.encode(sse(payload)));
      };

      const handleEvent = (eventBlock) => {
        const dataLines = eventBlock
          .split(/\r?\n/)
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trim());

        if (dataLines.length === 0) return;

        const raw = dataLines.join('\n');
        if (!raw || raw === '[DONE]') return;

        let data;
        try {
          data = JSON.parse(raw);
        } catch {
          return;
        }

        if (data?.promptFeedback?.blockReason) {
          throw new Error(
            'The prompt was blocked by Gemini safety filters. Please rephrase your message.'
          );
        }

        const { text, candidate } = extractText(data);
        if (text) {
          sentAnyText = true;
          push({ type: 'delta', text });
        }

        if (candidate?.finishReason) {
          finished = true;
          const blocked = [
            'SAFETY',
            'RECITATION',
            'BLOCKLIST',
            'PROHIBITED_CONTENT',
          ].includes(candidate.finishReason);

          if (blocked && !sentAnyText) {
            throw new Error(
              'The response was blocked by Gemini safety filters. Please rephrase your message.'
            );
          }
        }
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let boundary = buffer.search(/\r?\n\r?\n/);
          while (boundary !== -1) {
            const eventBlock = buffer.slice(0, boundary);
            const separatorMatch = buffer.slice(boundary).match(/^\r?\n\r?\n/);
            buffer = buffer.slice(boundary + (separatorMatch?.[0].length || 2));
            handleEvent(eventBlock);
            boundary = buffer.search(/\r?\n\r?\n/);
          }
        }

        if (buffer.trim()) {
          handleEvent(buffer);
        }

        if (!sentAnyText && !finished) {
          throw new Error(
            'Gemini returned an empty response. Please try again or rephrase your prompt.'
          );
        }

        push({ type: 'done' });
      } catch (error) {
        if (!request.signal.aborted) {
          push({
            type: 'error',
            message:
              error?.message ||
              'The response stream was interrupted. Please try again.',
          });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // The client may already have cancelled the stream.
        }
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
