import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import * as dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { TUTOR_SYSTEM_PROMPT, getRolePlayPrefix } from './prompts.ts';
import { parseResponse } from './response-contract.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// ─── Gemini client ────────────────────────────────────────────────────────────
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('❌  GEMINI_API_KEY is not set. Copy server/.env.example to server/.env and add your key.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
// Use gemini-3.1-flash-lite as it has active quota and succeeds immediately
const MODEL_ID = 'gemini-3.1-flash-lite';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function stripJsonFences(raw: string): string {
  // Remove ```json ... ``` or ``` ... ``` wrappers if present
  return raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
}

async function callGemini(systemInstruction: string, userPrompt: string): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: MODEL_ID,
    systemInstruction,
  });
  const result = await model.generateContent(userPrompt);
  const text = result.response.text();
  return stripJsonFences(text);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /api/chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, scenario } = req.body as {
      messages: Array<{ role: string; content: string }>;
      scenario?: string;
    };

    // Build conversation context for the prompt
    const rolePlayPrefix = scenario ? getRolePlayPrefix(scenario) : '';
    const conversationHistory = messages
      .map((m) => `${m.role === 'user' ? 'Student' : 'Sofía'}: ${m.content}`)
      .join('\n');

    const userPrompt = rolePlayPrefix
      ? `${rolePlayPrefix}\n\nConversation so far:\n${conversationHistory}\n\nNow respond as Sofía in valid JSON only.`
      : `Conversation so far:\n${conversationHistory}\n\nNow respond as Sofía in valid JSON only.`;

    const raw = await callGemini(TUTOR_SYSTEM_PROMPT, userPrompt);
    const parsed = parseResponse('chat', raw);
    res.json(parsed);
  } catch (err) {
    console.error('/api/chat error:', err);
    res.status(500).json({ error: 'Chat request failed', details: String(err) });
  }
});

// POST /api/flashcards
app.post('/api/flashcards', async (req, res) => {
  try {
    const { topic, count = 10 } = req.body as { topic: string; count?: number };
    if (!Number.isSafeInteger(count) || count < 1) {
      res.status(400).json({ error: 'Flashcard count must be a positive integer' });
      return;
    }

    const systemInstruction = `You are a Spanish vocabulary generator. 
Respond ONLY with a raw JSON array of ${count} flashcard objects. No markdown, no preamble.
Each object must follow this exact schema:
{
  "word": "<Spanish word or phrase>",
  "pronunciation": "<phonetic pronunciation guide>",
  "meaning": "<English meaning>"
}
Make the words practical and at beginner level unless the topic implies otherwise.`;

    const userPrompt = `Generate ${count} Spanish flashcards for the topic: "${topic}". Return only the JSON array.`;

    const raw = await callGemini(systemInstruction, userPrompt);
    const parsed = parseResponse('flashcards', raw, count);
    res.json(parsed);
  } catch (err) {
    console.error('/api/flashcards error:', err);
    res.status(500).json({ error: 'Flashcard generation failed', details: String(err) });
  }
});

// POST /api/translate
app.post('/api/translate', async (req, res) => {
  try {
    const { text, direction } = req.body as { text: string; direction: 'es-en' | 'en-es' };

    const fromLang = direction === 'en-es' ? 'English' : 'Spanish';
    const toLang = direction === 'en-es' ? 'Spanish' : 'English';

    const systemInstruction = `You are a professional Spanish-English translator with expertise in grammar.
Respond ONLY with a raw JSON object. No markdown, no preamble, no text outside the JSON.
The JSON must match this exact schema:
{
  "translation": "<the full translation in ${toLang}>",
  "pronunciation": "<phonetic pronunciation guide for the ${toLang} text>",
  "breakdown": [
    {
      "word": "<original word/phrase>",
      "meaning": "<its meaning in ${toLang}>",
      "note": "<brief grammar or usage note, or empty string>"
    }
  ]
}`;

    const userPrompt = `Translate the following ${fromLang} text to ${toLang}:\n"${text}"\nReturn only valid JSON.`;

    const raw = await callGemini(systemInstruction, userPrompt);
    const parsed = parseResponse('translate', raw);
    res.json(parsed);
  } catch (err) {
    console.error('/api/translate error:', err);
    res.status(500).json({ error: 'Translation failed', details: String(err) });
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', model: MODEL_ID });
});

// ─── Serve Frontend Static Files ──────────────────────────────────────────────
const distPath = join(__dirname, '../dist');
app.use(express.static(distPath));

// Catch-all route to serve frontend for client-side routing
app.get(/.*/, (req, res, next) => {
  // If the request is for an API endpoint that wasn't matched, return a 404 instead of serving index.html
  if (req.path.startsWith('/api')) {
    next();
  } else {
    res.sendFile(join(distPath, 'index.html'));
  }
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🌮  Spanish Tutor server running on http://localhost:${PORT}`);
  console.log(`🤖  Using Gemini model: ${MODEL_ID}`);
});
