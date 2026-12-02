# Haunted Library — Implementation Tasks

Tasks are ordered so each stage produces a testable, runnable state. Complete and verify each stage before starting the next.

---

## Stage 1 — Foundation

### Task 1.1 — Project cleanup and dependencies
- [ ] Remove the placeholder content from `src/app/page.tsx` and `src/app/layout.tsx`.
- [ ] Install dependencies: `pdfjs-dist`, `idb`, `zod`.
- [ ] Install Google Fonts via `next/font/google`: Cinzel (headings) and Crimson Text (body); apply them in `layout.tsx`.
- [ ] Copy the PDF.js worker to `public/pdf.worker.min.mjs` using a `postinstall` script in `package.json`:
  ```
  "postinstall": "node scripts/copy-pdf-worker.js"
  ```
  The script copies `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` to `public/`.
- [ ] Create `scripts/copy-pdf-worker.js` with that copy logic.
- **Verify:** `npm install` succeeds; `public/pdf.worker.min.mjs` exists; `next dev` starts without errors.

### Task 1.2 — Design tokens and global CSS
- [ ] In `src/app/globals.css`, define the CSS custom properties: `--hl-black`, `--hl-purple-dark`, `--hl-purple`, `--hl-gold`, `--hl-gold-glow`, `--hl-text`, `--hl-text-muted`.
- [ ] Register these as Tailwind v4 tokens using `@theme` so they can be used as `bg-hl-black`, `text-hl-gold`, etc.
- [ ] Define the five CSS keyframe animations: `float`, `glow-pulse`, `candle-flicker`, `fog-drift`, `page-turn`.
- [ ] Set the base body background to `--hl-black` and default text color to `--hl-text`.
- **Verify:** `next dev` starts; body background is very dark.

### Task 1.3 — Shared UI primitives
- [ ] Create `src/components/ui/GothicButton.tsx` — a `<button>` with gold border, dark background, and `glow-pulse` animation on focus/hover. Accept `variant` prop (`primary` | `ghost`) and all standard button props.
- [ ] Create `src/components/ui/GothicCard.tsx` — a `<div>` with `--hl-purple-dark` background, gold border, and optional `className` prop.
- [ ] Create `src/components/ui/LoadingSpinner.tsx` — a centered spinner using the `candle-flicker` animation (or a rotating ring with gold color).
- [ ] Create `src/components/ui/PanelDrawer.tsx` — a fixed right-side drawer (desktop) / bottom sheet (mobile) that animates in/out using CSS transitions. Accepts `isOpen`, `onClose`, `title`, and `children` props.
- **Verify:** No TypeScript errors (`tsc --noEmit`).

### Task 1.4 — Shared TypeScript types
- [ ] Create `src/types/index.ts` with the `Book`, `ReadingProgress`, `AskRequest`, `AskResponse`, `SummariseRequest`, `SummariseResponse`, `QuizRequest`, `QuizResponse`, and `QuizQuestion` interfaces from the design doc.
- **Verify:** No TypeScript errors.

---

## Stage 2 — Data Layer

### Task 2.1 — IndexedDB library store
- [ ] Create `src/lib/db.ts` using `idb`:
  - Open a database `haunted-library-db` version 1.
  - Create an object store `books` with `id` as keyPath.
  - Export `addBook(book: Book)`, `getBook(id: string)`, `getAllBooks()`, `deleteBook(id: string)`.
- [ ] Create `src/hooks/useLibrary.ts` — a hook that exposes `{ books, addBook, deleteBook, getBook, loading }` by calling the `db.ts` functions and keeping local state in sync.
- **Verify:** No TypeScript errors.

### Task 2.2 — PDF.js initialisation
- [ ] Create `src/lib/pdfjs.ts` — imports `pdfjs-dist` and sets `GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'`. Exports `pdfjsLib`.
- [ ] Create `src/hooks/usePDFDocument.ts` — accepts an `ArrayBuffer | null`, returns `{ doc, pageCount, loading, error }`. Uses `pdfjsLib.getDocument`.
- [ ] Create `src/hooks/usePDFPage.ts` — accepts `{ doc, pageNumber, canvasRef }`, renders the page to the canvas when inputs change. Returns `{ loading, error }`.
- **Verify:** No TypeScript errors.

### Task 2.3 — Reading progress persistence
- [ ] Create `src/hooks/useReadingProgress.ts` — accepts `bookId: string`, returns `{ currentPage, setCurrentPage }`. Reads from and writes to `localStorage` key `hl-progress-{bookId}`.
- **Verify:** No TypeScript errors.

### Task 2.4 — Reader context
- [ ] Create `src/context/ReaderContext.tsx` — provides `book`, `currentPage`, `setCurrentPage`, `pageTexts` (a `Record<number, string>` cache), `addPageText(page, text)`.
- [ ] Export `ReaderProvider` and `useReader`.
- **Verify:** No TypeScript errors.

---

## Stage 3 — Haunted Entrance

### Task 3.1 — Entrance scene component
- [ ] Create `src/components/Entrance/EntranceScene.tsx` as a Client Component (`'use client'`).
- [ ] Full-screen layout with `--hl-black` background.
- [ ] Animated elements: at least two CSS-animated particles or candle-flame elements using `candle-flicker` and `fog-drift` keyframes.
- [ ] Centered content: a gothic title "The Haunted Library", a subtitle, and a `GothicButton` labelled "Enter Library".
- [ ] The button navigates to `/library` using `useRouter` from `next/navigation`.
- **Verify:** No TypeScript errors.

### Task 3.2 — Entrance page
- [ ] Replace `src/app/page.tsx` with a Server Component that renders `<EntranceScene />`.
- [ ] Update `layout.tsx` metadata: title `"The Haunted Library"`, description `"An AI-powered magical reading experience"`.
- **Verify:** `next dev` — landing page displays with animations; "Enter Library" navigates to `/library`.

---

## Stage 4 — Bookshelf

### Task 4.1 — Upload zone
- [ ] Create `src/components/Bookshelf/UploadZone.tsx` as a Client Component.
- [ ] Accept PDF files via click (file input) and drag-and-drop.
- [ ] Reject non-PDF files with an inline error message.
- [ ] On file selection: read as `ArrayBuffer`, use `pdfjsLib.getDocument` to get page count, extract the title from PDF metadata (fall back to filename without extension), render page 1 to an off-screen canvas and convert to a data URL for the cover thumbnail.
- [ ] Call `addBook` from `useLibrary` to persist the result.
- [ ] Show a progress/loading indicator while processing.
- **Verify:** Upload a PDF; check IndexedDB in DevTools; cover thumbnail appears.

### Task 4.2 — Book card
- [ ] Create `src/components/Bookshelf/BookCard.tsx` as a Client Component.
- [ ] Accepts a `Book` prop.
- [ ] Displays: cover thumbnail (or a default gothic book SVG if no cover), title, page count, and date added.
- [ ] "Open" button navigates to `/reader/[book.id]` using `next/link`.
- [ ] "Delete" button calls `window.confirm` then `deleteBook`.
- [ ] On hover: apply the `float` animation and a gold border glow.
- **Verify:** No TypeScript errors; card renders with correct data.

### Task 4.3 — Book search
- [ ] Create `src/components/Bookshelf/BookSearch.tsx` — a controlled text input that calls an `onSearch` callback with the current value.
- [ ] Style with gothic dark input theme and gold focus ring.

### Task 4.4 — Bookshelf grid
- [ ] Create `src/components/Bookshelf/BookshelfGrid.tsx` as a Client Component.
- [ ] Uses `useLibrary` to get all books.
- [ ] Renders `BookSearch` and filters books by search term.
- [ ] Maps filtered books to `BookCard` components in a responsive CSS grid (1 col mobile, 2 col tablet, 3–4 col desktop).
- [ ] Shows empty-state illustration and upload prompt when no books exist.

### Task 4.5 — Bookshelf page
- [ ] Create `src/app/library/page.tsx` as a Client Component.
- [ ] Renders a header with the library name, `UploadZone` in a collapsible section, and `BookshelfGrid`.
- **Verify:** End-to-end: visit `/library`, upload a PDF, see it appear as a card, click Open (redirects to reader URL), return and delete the book.

---

## Stage 5 — PDF Reader

### Task 5.1 — Page controls
- [ ] Create `src/components/PDFReader/PageControls.tsx`.
- [ ] Accepts `{ currentPage, pageCount, onPrev, onNext, onJump }`.
- [ ] Renders Previous / Next buttons (disabled at boundaries), current page display, and a number input for direct page jumps.
- [ ] Keyboard: Enter in the number input triggers `onJump`.

### Task 5.2 — PDF viewer
- [ ] Create `src/components/PDFReader/PDFViewer.tsx` as a Client Component.
- [ ] Uses `useReader` to access `book` and `currentPage`.
- [ ] Loads the PDF with `usePDFDocument(book.pdfData)`.
- [ ] Renders the current page with `usePDFPage`.
- [ ] Scales the canvas to fit the container width while preserving aspect ratio.
- [ ] Shows `LoadingSpinner` while the page is rendering.
- [ ] After rendering a page, extracts its text content with `page.getTextContent()` and calls `addPageText` on `ReaderContext`.

### Task 5.3 — Reader page
- [ ] Create `src/app/reader/[id]/page.tsx` as a Client Component.
- [ ] Reads `params.id`, loads the book with `useLibrary`, wraps children in `ReaderProvider`.
- [ ] Layout: top navigation bar (back to bookshelf, book title), main area with `PDFViewer` and `PageControls`, and icon buttons on the right to open the AI, voice, and learning panels.
- [ ] Uses `useReadingProgress` to restore and save the page number.
- [ ] Shows a 404-style message if the book is not found in IndexedDB.
- **Verify:** Open a book; pages render; navigation works; progress is saved across page refresh.

---

## Stage 6 — Whispering Pages (TTS)

### Task 6.1 — Speech hook
- [ ] Create `src/hooks/useSpeech.ts`.
- [ ] Detect `window.speechSynthesis` availability.
- [ ] Expose `{ voices, selectedVoice, setSelectedVoice, rate, setRate, status, play, pause, resume, stop, boundaryIndex }`.
- [ ] `play(text: string)` creates a `SpeechSynthesisUtterance`, sets voice and rate, attaches `boundary` event to update `boundaryIndex`, and calls `speechSynthesis.speak`.
- [ ] `pause` / `resume` / `stop` wrap the corresponding `SpeechSynthesis` methods.
- [ ] Load the voice list on component mount and also on the `voiceschanged` event (required for Chrome's async voice loading).

### Task 6.2 — Voice controls
- [ ] Create `src/components/VoicePlayer/VoiceControls.tsx`.
- [ ] Voice dropdown, speed slider (0.5–2, step 0.1), Play/Pause/Stop buttons, and a status label ("Playing…", "Paused", "Ready").

### Task 6.3 — Voice player
- [ ] Create `src/components/VoicePlayer/VoicePlayer.tsx` as a Client Component.
- [ ] Uses `useReader` to get the current page's extracted text.
- [ ] Renders `VoiceControls` wired to `useSpeech`.
- [ ] Shows a text preview area where the sentence or word at `boundaryIndex` is highlighted (apply a gold background highlight class).
- [ ] Handles the "SpeechSynthesis not available" fallback message.

### Task 6.4 — Integrate voice panel into reader
- [ ] Add a "Whispering Pages" toggle button to the reader's icon bar.
- [ ] Clicking it opens `PanelDrawer` containing `VoicePlayer`.
- **Verify:** Open a book, navigate to a page, open the voice panel, play audio, see text highlight, pause and resume.

---

## Stage 7 — AI Guardian

### Task 7.1 — AI server library
- [ ] Create `src/lib/ai.ts` (server-only — add `import 'server-only'` at the top).
- [ ] Read `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` from `process.env`.
- [ ] Export `callLLM(systemPrompt: string, userMessage: string): Promise<string>` using the OpenAI-compatible `/v1/chat/completions` endpoint via `fetch`.
- [ ] Return a human-readable error string (not throw) when the API key is missing or the request fails.
- [ ] Create `.env.local.example` documenting the three required variables.

### Task 7.2 — Ask route
- [ ] Create `src/app/api/ai/ask/route.ts`.
- [ ] Parse and validate the body with Zod: `{ question: string, pageTexts: Record<string, string> }`. Both fields required; question must be non-empty.
- [ ] Build a system prompt instructing the model to answer only from the provided text, cite page numbers, and respond with `notFound: true` if the answer is not in the document.
- [ ] Return `AskResponse` JSON.
- [ ] Cap combined page text at 32,000 characters.

### Task 7.3 — AI hook
- [ ] Create `src/hooks/useAI.ts`.
- [ ] Export `useAskAI(): { ask, messages, loading, error }` where `messages` is `Array<{ question, answer, pages, notFound }>`.
- [ ] `ask(question: string, pageTexts: Record<number, string>)` POSTs to `/api/ai/ask` and appends the result to `messages`.

### Task 7.4 — Chat components
- [ ] Create `src/components/AIChat/ChatMessage.tsx` — renders a single Q&A pair. Question in a user bubble, answer in a guardian bubble. If `notFound`, show a styled "not found" message. If `pages` is non-empty, show pill badges for each page number.
- [ ] Create `src/components/AIChat/AIChatPanel.tsx` — renders a list of `ChatMessage` components, a text input, and a Send button. Uses `useAskAI`. Shows `LoadingSpinner` while loading.

### Task 7.5 — Integrate AI panel into reader
- [ ] Add an "AI Guardian" toggle button to the reader's icon bar.
- [ ] Clicking it opens `PanelDrawer` containing `AIChatPanel`.
- **Verify:** Configure `.env.local` with real API credentials; ask a question about an open PDF; verify the answer cites pages; ask something not in the document and verify the "not found" message appears.

---

## Stage 8 — AI Learning Tools

### Task 8.1 — Summarise route
- [ ] Create `src/app/api/ai/summarise/route.ts`.
- [ ] Validate body: `{ text: string }`. Text must be non-empty; cap at 32,000 characters.
- [ ] System prompt: produce a JSON object with `{ summary: string, keyPoints: string[] }`.
- [ ] Return `SummariseResponse` JSON.

### Task 8.2 — Quiz route
- [ ] Create `src/app/api/ai/quiz/route.ts`.
- [ ] Validate body: `{ text: string }`. Cap at 32,000 characters.
- [ ] System prompt: produce a JSON array of 5–10 `QuizQuestion` objects.
- [ ] Return `QuizResponse` JSON.

### Task 8.3 — Quiz card
- [ ] Create `src/components/AIChat/QuizCard.tsx`.
- [ ] Renders a single `QuizQuestion`: the question text, four option buttons, and a reveal toggle.
- [ ] After the user selects an option, highlight correct (green-ish gold) and incorrect (muted red) answers and show the explanation.

### Task 8.4 — Learning tools panel
- [ ] Create `src/components/AIChat/LearningToolsPanel.tsx`.
- [ ] Two buttons at the top: "Summarise Document" and "Generate Quiz".
- [ ] "Summarise": POSTs the full document text (up to 32,000 chars) to `/api/ai/summarise`, displays the returned summary and key points in a `GothicCard`.
- [ ] "Generate Quiz": POSTs to `/api/ai/quiz`, renders a list of `QuizCard` components.
- [ ] Loading and error states for both actions.

### Task 8.5 — Integrate learning panel into reader
- [ ] Add a "Learning Tools" toggle button to the reader's icon bar.
- [ ] Clicking it opens `PanelDrawer` containing `LearningToolsPanel`.
- **Verify:** Generate a summary and a quiz for an open PDF; answer quiz questions; verify correct/incorrect reveal.

---

## Stage 9 — Polish and Hardening

### Task 9.1 — Responsive layout audit
- [ ] Test all pages at 375px, 768px, and 1280px widths.
- [ ] Ensure the reader side panels become bottom sheets on mobile.
- [ ] Fix any horizontal overflow or illegible text.

### Task 9.2 — Accessibility audit
- [ ] Add `aria-label` to all icon buttons in the reader bar.
- [ ] Ensure the AI chat input has a visible label or `aria-label`.
- [ ] Check that `PanelDrawer` traps focus when open and returns focus when closed.
- [ ] Verify color contrast of gold text on dark backgrounds meets WCAG AA (4.5:1 for normal text).

### Task 9.3 — Error boundaries
- [ ] Add a React error boundary around `PDFViewer` that shows a friendly "Could not load this book" message.
- [ ] Add a top-level error boundary in `layout.tsx` that catches uncaught errors with a gothic-styled error page.

### Task 9.4 — Performance
- [ ] Dynamically import `PDFViewer`, `AIChatPanel`, `VoicePlayer`, and `LearningToolsPanel` with `next/dynamic` and `ssr: false`.
- [ ] Confirm the landing page scores ≥90 Lighthouse performance on desktop.

### Task 9.5 — Final metadata and README
- [ ] Update `layout.tsx` metadata: add OpenGraph title and description.
- [ ] Update `README.md` with: project overview, setup instructions (`npm install`, copy `.env.local.example` to `.env.local`, fill in API keys, `npm run dev`), and feature list.

---

## Dependency Summary

| Package | Purpose | Type |
|---|---|---|
| `pdfjs-dist` | PDF rendering and text extraction | `dependencies` |
| `idb` | IndexedDB wrapper | `dependencies` |
| `zod` | Request body validation on AI routes | `dependencies` |

No other new dependencies should be added without updating this list and justifying the addition.

---

## Stage 10 — Enchanted Characters

- [x] Add `character` ("librarian" | "witch") and `detail` to the ask request; give the Scholar Witch her own system prompt while keeping the same retrieval and grounding checks.
- [x] Generalise the chat hook (`useCharacterChat`) so both characters share the book index; store the Witch's conversation under its own key.
- [x] Build the Examiner on the existing `generateQuiz` pipeline with deterministic hints (`useExaminer`).
- [x] Character cards, the reader's Characters panel and the library section; `?character=` opens a character directly.
- **Verify:** all three characters on several PDFs, loading, empty input, scanned PDFs, API errors, lint and build.
