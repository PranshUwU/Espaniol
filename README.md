# 🌮 Español: AI Spanish Tutor

A full-stack Spanish learning app with an AI conversation partner, alphabet and pronunciation practice, vocabulary flashcards and a translator. Built with React, TypeScript and an Express backend that calls Google's Gemini API.

## Features

- 💬 **Chat tutor:** practice Spanish conversation with an AI tutor
- 🔤 **Alphabet:** learn letters and sounds, with text-to-speech pronunciation
- 🗂️ **Vocab flashcards:** preset decks plus AI-generated flashcards, with learned-word tracking
- 🌐 **Translate:** English ↔ Spanish translation
- 🔥 **Progress tracking** saved in the browser
- 🌙 **Dark / light mode**

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, lucide-react |
| Backend | Node.js, Express 5, TypeScript (`tsx`) |
| AI | Google Gemini via `@google/generative-ai` |
| Browser APIs | Web Speech API (speech synthesis) |

## API

| Endpoint | Purpose |
|---|---|
| `POST /api/chat` | Tutor conversation |
| `POST /api/flashcards` | Generate flashcards |
| `POST /api/translate` | Translation |
| `GET /api/health` | Health check |

## Getting started

```bash
git clone https://github.com/PranshUwU/Espaniol.git
cd Espaniol
npm install
(cd server && npm install)
```

Create a `.env` file in the project root:

```
GEMINI_API_KEY=your_key_here
PORT=3001
```

Get a key at [Google AI Studio](https://aistudio.google.com/). Then run both the client and server:

```bash
npm run dev
```

## Project structure

```
src/
  components/   ChatTab, AlphabetTab, VocabTab, TranslateTab
  hooks/        useProgress (learning progress)
  lib/          alphabet data, preset flashcard decks
server/
  index.ts      Express API + Gemini calls
  prompts.ts    tutor / flashcard / translation prompts
```

## Roadmap

- [ ] Live demo deployment
- [ ] Spaced-repetition scheduling for flashcards
- [ ] Speech input for pronunciation feedback
- [ ] Screenshots / demo GIF
- [ ] Add a LICENSE file
## Check model response contracts

With Node 24+, run `node --test server/response-contract.test.mjs` from the
repository root. The same validator runs before the chat, flashcard and
translation endpoints return model output. The offline suite covers valid
replies, partial corrections, wrong card counts, malformed JSON and translation
breakdowns. These tests measure structural compatibility with the UI.
Translation quality requires a separate language evaluation.

