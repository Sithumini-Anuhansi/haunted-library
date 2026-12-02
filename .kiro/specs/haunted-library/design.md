# Haunted Library — Design

## Architecture Overview

The app uses the **Next.js 16 App Router** with React 19 and TypeScript. The browser owns all state (books in IndexedDB, reading progress in localStorage, speech playback in a React context). The server exposes three Route Handlers that proxy LLM calls so API keys never reach the client.

```
Browser                                Server (Node / Edge)
──────────────────────────────         ──────────────────────
IndexedDB  ← PDF binary + metadata     /api/ai/ask      POST
localStorage ← reading progress        /api/ai/summarise POST
SpeechSynthesis ← TTS                  /api/ai/quiz      POST
PDF.js (client component)              (LLM provider via env var)
```

---

## Route Structure

```
app/
  layout.tsx           ← Root layout: fonts, global CSS, ThemeProvider
  page.tsx             ← Haunted Entrance (/)
  bookshelf/
    page.tsx           ← Magical Bookshelf (/bookshelf)
  reader/
    [id]/
      page.tsx         ← Living Book + side panels (/reader/[id])
  api/
    ai/
      ask/route.ts     ← POST /api/ai/ask
      summarise/route.ts ← POST /api/ai/summarise
      quiz/route.ts    ← POST /api/ai/quiz
```

All pages under `bookshelf/` and `reader/` are **Client Components** (they use browser APIs: IndexedDB, PDF.js, SpeechSynthesis). The root `layout.tsx` is a Server Component that only injects fonts and metadata.

---

## Component Architecture

### Shared / Utility

| Component | Location | Notes |
|---|---|---|
| `GothicButton` | `components/ui/GothicButton.tsx` | Styled button with glow hover effect |
| `GothicCard` | `components/ui/GothicCard.tsx` | Dark card with antique-gold border |
| `LoadingSpinner` | `components/ui/LoadingSpinner.tsx` | Animated candle-flicker spinner |
| `PanelDrawer` | `components/ui/PanelDrawer.tsx` | Slide-in side panel container |

### Feature Components

| Component | Location | Renders in |
|---|---|---|
| `EntranceScene` | `components/Entrance/EntranceScene.tsx` | `/` |
| `BookshelfGrid` | `components/Bookshelf/BookshelfGrid.tsx` | `/bookshelf` |
| `BookCard` | `components/Bookshelf/BookCard.tsx` | `BookshelfGrid` |
| `UploadZone` | `components/Bookshelf/UploadZone.tsx` | `/bookshelf` |
| `BookSearch` | `components/Bookshelf/BookSearch.tsx` | `/bookshelf` |
| `PDFViewer` | `components/PDFReader/PDFViewer.tsx` | `/reader/[id]` |
| `PageControls` | `components/PDFReader/PageControls.tsx` | `PDFViewer` |
| `AIChatPanel` | `components/AIChat/AIChatPanel.tsx` | `/reader/[id]` |
| `ChatMessage` | `components/AIChat/ChatMessage.tsx` | `AIChatPanel` |
| `VoicePlayer` | `components/VoicePlayer/VoicePlayer.tsx` | `/reader/[id]` |
| `VoiceControls` | `components/VoicePlayer/VoiceControls.tsx` | `VoicePlayer` |
| `LearningToolsPanel` | `components/AIChat/LearningToolsPanel.tsx` | `/reader/[id]` |
| `QuizCard` | `components/AIChat/QuizCard.tsx` | `LearningToolsPanel` |

### Hooks

| Hook | Purpose |
|---|---|
| `useLibrary` | CRUD against IndexedDB (add, list, get, delete books) |
| `usePDFDocument` | Load a PDF.js document from an ArrayBuffer |
| `usePDFPage` | Render a single page to a canvas |
| `useReadingProgress` | Persist and restore page number per book in localStorage |
| `useSpeech` | Wrap SpeechSynthesis (play/pause/resume/stop, voice list, rate, boundary events) |
| `useAI` | POST to AI route handlers; manage loading and error state |

### Context

| Context | Purpose |
|---|---|
| `ReaderContext` | Share current book, page number, and extracted page text between PDFViewer and the side panels |

---

## Data Model

### Book (IndexedDB, store `books`)

```typescript
interface Book {
  id: string;             // crypto.randomUUID()
  title: string;          // from PDF metadata or filename
  filename: string;
  fileSize: number;       // bytes
  pageCount: number;
  addedAt: number;        // Date.now()
  pdfData: ArrayBuffer;   // raw PDF bytes
  coverDataUrl?: string;  // first page rendered as PNG data URL
}
```

### ReadingProgress (localStorage key `hl-progress-{id}`)

```typescript
interface ReadingProgress {
  bookId: string;
  currentPage: number;    // 1-indexed
  lastReadAt: number;     // Date.now()
}
```

### AI Request / Response

```typescript
// POST /api/ai/ask
interface AskRequest { bookId: string; question: string; pageTexts: Record<number, string>; }
interface AskResponse { answer: string; pages: number[]; notFound: boolean; }

// POST /api/ai/summarise
interface SummariseRequest { text: string; pageRange?: [number, number]; }
interface SummariseResponse { summary: string; keyPoints: string[]; }

// POST /api/ai/quiz
interface QuizRequest { text: string; }
interface QuizResponse { questions: QuizQuestion[]; }
interface QuizQuestion { question: string; options: string[]; correctIndex: number; explanation: string; }
```

---

## State Management

No global state library is needed. State lives in:

1. **IndexedDB** — persistent book storage (via `useLibrary`).
2. **localStorage** — per-book reading progress (via `useReadingProgress`).
3. **React state / context** — transient UI state (current page, panel open/closed, speech playback, AI responses).

The `ReaderContext` is the only cross-component context. All other state is local to the component that owns it.

---

## PDF Handling

PDF.js is installed as a package (`pdfjs-dist`). The worker file is copied to `/public/pdf.worker.min.mjs` via a Next.js config `webpack` rule or a postinstall script. The worker URL is set once in a `lib/pdfjs.ts` initialisation module:

```typescript
// lib/pdfjs.ts
import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
export { pdfjsLib };
```

Text extraction uses `page.getTextContent()`. The text for each page is extracted lazily when the AI or TTS panel first requests it, then cached in `ReaderContext` to avoid redundant work.

---

## AI Integration

A single `lib/ai.ts` server-only module wraps the LLM provider:

```typescript
// lib/ai.ts  (server-only — never imported from client code)
export async function callLLM(systemPrompt: string, userMessage: string): Promise<string>
```

The route handlers each construct the appropriate prompts and call `callLLM`. This isolates the LLM provider behind a single function so it can be swapped (OpenAI → Anthropic → local model) without changing the routes.

Environment variables required:
- `LLM_API_KEY` — provider API key.
- `LLM_BASE_URL` — provider base URL (defaults to OpenAI-compatible endpoint).
- `LLM_MODEL` — model name (e.g. `gpt-4o-mini`).

---

## Styling System

**Tailwind CSS v4** (already configured). Custom design tokens are defined in `globals.css` using CSS custom properties:

```css
:root {
  --hl-black:       #0a0a0f;   /* page background */
  --hl-purple-dark: #1a0a2e;   /* card backgrounds */
  --hl-purple:      #4a1a7a;   /* borders, accents */
  --hl-gold:        #c9a84c;   /* primary highlight color */
  --hl-gold-glow:   #f0c060;   /* hover glow */
  --hl-text:        #e8dcc8;   /* primary text */
  --hl-text-muted:  #9a8a7a;   /* secondary text */
}
```

Tailwind utilities map to these tokens via `@theme` in `globals.css`. All component styles use only these tokens — no hardcoded hex values in component files.

Gothic typography: **Cinzel** (headings) and **Crimson Text** (body) loaded via `next/font/google`.

---

## Animations

All animations use CSS keyframes defined in `globals.css`. No animation library is added.

| Animation | Usage |
|---|---|
| `float` | Book cards on hover (gentle vertical bob) |
| `glow-pulse` | Gold border glow on active book or focused input |
| `candle-flicker` | Flame element in Entrance and loading spinner |
| `fog-drift` | Slow horizontal particle movement on the landing page |
| `page-turn` | Slide + fade when changing pages in the reader |

---

## Responsive Layout

| Breakpoint | Bookshelf | Reader |
|---|---|---|
| Mobile (<768px) | Single-column card grid; upload button at top | Full-width PDF canvas; panels slide in as bottom sheets |
| Tablet (768–1023px) | 2-column card grid | PDF canvas + collapsed side icon bar |
| Desktop (≥1024px) | 3–4 column card grid | 3-column: left sidebar controls / center PDF / right panel drawer |

---

## Security Constraints

- Route handlers validate body shape with Zod before calling the LLM.
- Text sent to AI endpoints is capped at 32,000 characters per request (roughly 10 pages) to prevent runaway token costs.
- The PDF binary never leaves the client; only extracted plain text is sent to the server.
- `Content-Security-Policy` header is set in `next.config.ts` to block inline scripts beyond what Next.js requires.

---

## File & Folder Layout (Target)

```
src/
  app/
    layout.tsx
    page.tsx                        ← Entrance
    bookshelf/page.tsx
    reader/[id]/page.tsx
    api/ai/ask/route.ts
    api/ai/summarise/route.ts
    api/ai/quiz/route.ts
    globals.css
  components/
    ui/
      GothicButton.tsx
      GothicCard.tsx
      LoadingSpinner.tsx
      PanelDrawer.tsx
    Entrance/
      EntranceScene.tsx
    Bookshelf/
      BookshelfGrid.tsx
      BookCard.tsx
      UploadZone.tsx
      BookSearch.tsx
    PDFReader/
      PDFViewer.tsx
      PageControls.tsx
    AIChat/
      AIChatPanel.tsx
      ChatMessage.tsx
      LearningToolsPanel.tsx
      QuizCard.tsx
    VoicePlayer/
      VoicePlayer.tsx
      VoiceControls.tsx
  hooks/
    useLibrary.ts
    usePDFDocument.ts
    usePDFPage.ts
    useReadingProgress.ts
    useSpeech.ts
    useAI.ts
  context/
    ReaderContext.tsx
  lib/
    ai.ts                           ← server-only
    db.ts                           ← IndexedDB helpers
    pdfjs.ts                        ← PDF.js init
  types/
    index.ts                        ← shared TypeScript interfaces
public/
  pdf.worker.min.mjs                ← copied from pdfjs-dist
```
