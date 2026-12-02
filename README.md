# Haunted Library

<p align="center">
  <img src="public/images/haunted-library-logo.png" alt="Haunted Library Logo" />
</p>

An AI-powered digital library with a gothic, magical theme. Upload PDF books, read them in the browser, ask an AI questions about their content, listen to pages read aloud, and generate summaries and quizzes.

> **Status:** In development. The specification is complete (see [`.kiro/specs/haunted-library`](.kiro/specs/haunted-library)). The features below are the planned MVP and are implemented stage by stage.

## Features

- **Haunted Entrance:** an animated landing page with an "Enter Library" button.
- **Magical Bookshelf:** upload PDFs, browse them as glowing book cards, search by title, open or delete a book.
- **Living Book:** PDF.js page rendering, previous/next and jump-to-page navigation, and reading progress that resumes where you left off.
- **AI Guardian:** ask questions about the open book. Answers use the document's text, cite page numbers, and say so when the answer is not in the document.
- **Whispering Pages:** read the current page aloud with the browser's SpeechSynthesis API. Play, pause, resume, choose a voice, adjust speed, and see the spoken text highlighted where the browser supports it.
- **AI Learning Tools:** generate a summary with key points, or a multiple-choice quiz with explanations.

## Tech Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, CSS keyframe animations |
| PDF | PDF.js (`pdfjs-dist`) for rendering and text extraction |
| Storage | IndexedDB (books, via `idb`), localStorage (reading progress) |
| Speech | Browser SpeechSynthesis API |
| AI | Server-side Route Handlers calling an OpenAI-compatible LLM API |
| Validation | Zod on AI route inputs |

## Getting Started

### Prerequisites

- Node.js 20 or later
- An API key for an OpenAI-compatible LLM provider (only needed for the AI features)

### Setup

```bash
npm install
```

Create `.env.local` in the project root:

```env
LLM_API_KEY=your-api-key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
EMBEDDING_MODEL=text-embedding-3-small
```

These variables are read on the server only and are never sent to the browser. .env.example lists them all. Without LLM_API_KEY the app still works; only The Librarian is unavailable, and it says so.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

## How It Works

- PDF files are stored in your browser's IndexedDB. The PDF itself is never uploaded to the server.
- **The Librarian** answers questions with retrieval-augmented generation. The first time you open it for a book, the page text is split into page-tagged passages, embedded through `/api/ai/embed` and saved in IndexedDB. Each question is embedded, the closest six passages are found in the browser, and only those passages and the recent conversation are sent to `/api/ai/ask`. The whole book is never sent. Page references come only from the passages that were supplied.
- Text-to-speech runs entirely in the browser. Available voices depend on your browser and operating system.

## Project Structure

```
src/
  app/          Pages and API route handlers
  components/   UI components (Entrance, Bookshelf, PDFReader, AIChat, VoicePlayer, ui)
  hooks/        useLibrary, usePDFDocument, useSpeech, useAI, ...
  context/      ReaderContext
  lib/          IndexedDB helpers, PDF.js setup, server-only LLM client
  types/        Shared TypeScript types
.kiro/specs/    Requirements, design and implementation tasks
```

## Documentation

- [Requirements](.kiro/specs/haunted-library/requirements.md)
- [Design](.kiro/specs/haunted-library/design.md)
- [Implementation tasks](.kiro/specs/haunted-library/tasks.md)
