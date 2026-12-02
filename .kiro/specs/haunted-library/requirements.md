# Requirements Document

## Introduction

Haunted Library is an AI-powered interactive digital library with a gothic magical theme. Users upload PDF books, read them in-browser, ask an AI questions about the content, listen to pages via text-to-speech, and generate summaries and quizzes. All heavy AI work runs server-side; the browser handles PDF rendering, voice playback, and UI state.

## Glossary

- **Haunted_Library**: The web application described in this document.
- **Landing_Page**: The page served at `/` that introduces the application.
- **Bookshelf**: The page at `/library` where uploaded books are listed, searched, opened, and deleted.
- **Reader**: The page at `/reader/[id]` that renders a book's pages.
- **AI_Guardian**: The Reader panel where users ask questions about the book and receive AI answers.
- **Whispering_Pages**: The Reader panel that provides text-to-speech narration of the current page.
- **Learning_Tools**: The Reader panel that provides AI-generated summaries and quizzes.
- **PDF.js**: The client-side library used to render PDF pages and extract their text.
- **IndexedDB**: The browser storage used to hold uploaded PDF files.
- **SpeechSynthesis_API**: The browser Web Speech API used for text-to-speech.
- **LLM**: The large language model accessed by server routes through an API key stored in a server-side environment variable.
- **AI_Route**: A server route under `/api/ai/` (`ask`, `summarise`, or `quiz`).

## Requirements

### Requirement 1: Haunted Entrance (Landing Page)

**User Story:** As a visitor, I want to see an atmospheric landing page with an "Enter Library" button, so that I am drawn into the application and can navigate to the bookshelf.

#### Acceptance Criteria

1. WHEN a user visits `/`, THE Landing_Page SHALL display a full-screen view with a gothic library background.
2. WHILE the Landing_Page is viewed on desktop, THE Landing_Page SHALL show animated elements (candles, floating particles, or book silhouettes).
3. WHILE the Landing_Page is viewed on mobile, THE Landing_Page SHALL use a responsive layout with no horizontal overflow.
4. WHEN the user clicks "Enter Library", THE Landing_Page SHALL navigate the user to `/library`.
5. THE Landing_Page SHALL implement its animations with CSS animations or keyframes and SHALL NOT require heavy third-party animation libraries.

### Requirement 2: Magical Bookshelf

**User Story:** As a user, I want to upload, browse, search, open, and delete PDF books, so that I can manage my library.

#### Acceptance Criteria

1. WHEN the user clicks the upload area or drops a PDF file on `/library`, THE Bookshelf SHALL accept the file and store it in IndexedDB.
2. WHEN a PDF is stored, THE Bookshelf SHALL show the book as a card with its title (inferred from the filename if no metadata is available), a cover thumbnail (first page rendered by PDF.js), and an "Open" button.
3. WHEN the user types at least one character in the search box, THE Bookshelf SHALL show only books whose titles contain the search string, ignoring case.
4. WHEN the user clicks "Open" on a book card, THE Bookshelf SHALL navigate to `/reader/[id]`.
5. WHEN the user clicks "Delete" on a book card, THE Bookshelf SHALL show a confirmation prompt before removal.
6. WHEN the user confirms deletion, THE Bookshelf SHALL remove the card from the shelf without a full page reload.
7. WHILE no books are uploaded, THE Bookshelf SHALL display an empty-state message with upload instructions.

### Requirement 3: Living Book (PDF Reader)

**User Story:** As a user, I want to view and navigate the pages of an uploaded PDF and have my position remembered, so that I can read the book and resume where I left off.

#### Acceptance Criteria

1. WHEN the user opens a book, THE Reader SHALL render the current page with PDF.js inside a `<canvas>` element.
2. WHEN the user clicks "Next Page" or "Previous Page", THE Reader SHALL render the adjacent page.
3. WHEN the user enters a page number in the page-jump input and confirms, THE Reader SHALL navigate directly to that page.
4. WHEN the user navigates to a page and then leaves the Reader or the component unmounts, THE Reader SHALL save the current page number to localStorage keyed by book ID.
5. WHEN the user returns to a previously opened book, THE Reader SHALL resume from the last saved page.
6. WHILE the Reader is on a small screen, THE Reader SHALL scale the canvas to fit the viewport width without horizontal scrolling.
7. WHILE a page is still rendering, THE Reader SHALL display a loading spinner or skeleton until the page is ready.

### Requirement 4: AI Guardian (Q&A)

**User Story:** As a user, I want to ask questions about the book's content and see which pages the answer came from, so that I can get quick, verifiable answers and know when the AI cannot answer.

#### Acceptance Criteria

1. WHEN the user submits a question in the AI_Guardian panel, THE AI_Guardian SHALL send a POST request to `/api/ai/ask`.
2. WHEN the server receives the request, THE AI_Route SHALL use the extracted text of the relevant pages and the LLM to generate an answer.
3. WHEN an answer is returned to the client, THE AI_Guardian SHALL display it with a list of referenced page numbers.
4. IF the question cannot be answered from the document, THEN THE AI_Guardian SHALL display the message "I could not find an answer in this document" instead of a generated answer.
5. WHILE a request is in flight, THE AI_Guardian SHALL show a loading indicator and disable the submit button.
6. IF the LLM API key is not configured, THEN THE AI_Route SHALL return a 503 response with a human-readable message, and THE AI_Guardian SHALL display that message.
7. WHEN the user submits multiple questions, THE AI_Guardian SHALL preserve all previous question and answer pairs in the conversation view.

### Requirement 5: Whispering Pages (Text-to-Speech)

**User Story:** As a user, I want the current page read aloud with control over playback, voice, and speed, and with the spoken text highlighted, so that I can listen while following along.

#### Acceptance Criteria

1. WHEN the user opens the Whispering_Pages panel, THE Whispering_Pages SHALL list the available system voices in a dropdown.
2. WHEN the user selects a voice and clicks "Play" and the SpeechSynthesis_API is available, THE Whispering_Pages SHALL speak the extracted text of the current page using the selected voice.
3. WHEN the user clicks "Pause" during playback, THE Whispering_Pages SHALL pause playback, and WHEN the user clicks "Resume", THE Whispering_Pages SHALL continue from where it stopped.
4. WHEN the user changes the speed slider (range 0.5× to 2×), THE Whispering_Pages SHALL update `SpeechSynthesisUtterance.rate` for subsequent speech and SHALL re-speak the current page if it is already playing.
5. WHEN the `boundary` event fires on the utterance, THE Whispering_Pages SHALL highlight the corresponding word or sentence in the page text overlay.
6. IF the SpeechSynthesis_API is not available, THEN THE Whispering_Pages SHALL display a message explaining that the browser does not support voice reading.
7. WHEN the user navigates to a new page while audio is playing, THE Whispering_Pages SHALL cancel the previous utterance and SHALL NOT auto-play the new page until the user presses Play.

### Requirement 6: AI Learning Tools

**User Story:** As a user, I want to generate a summary and a quiz from the document, so that I can get the key points quickly and test my understanding.

#### Acceptance Criteria

1. WHEN the user clicks "Summarise" in the Learning_Tools panel, THE Learning_Tools SHALL send a POST request to `/api/ai/summarise` with the page range or full document text.
2. WHEN the server receives the summarise request, THE AI_Route SHALL return a structured summary (key points as a list, optionally with section headings).
3. WHEN a summary is received, THE Learning_Tools SHALL display it in a readable card within the panel.
4. WHEN the user clicks "Generate Quiz", THE Learning_Tools SHALL send a POST request to `/api/ai/quiz`, and THE AI_Route SHALL return 5 to 10 multiple-choice questions derived from the document content.
5. WHEN the user selects an answer in the quiz, THE Learning_Tools SHALL reveal the correct answer with a brief explanation.
6. WHILE an AI tool request is in flight, THE Learning_Tools SHALL show a loading state and disable the action buttons.
7. IF an error occurs on an AI_Route, THEN THE Learning_Tools SHALL show a user-friendly error message and preserve any previous content.

### Requirement 7: Performance

**User Story:** As a user, I want the application to load quickly and work offline after the first load, so that I can use it reliably.

#### Acceptance Criteria

1. THE Haunted_Library SHALL load the PDF.js worker from `/public` (a copied build artifact) and SHALL NOT fetch it from a CDN, so the app remains offline-capable after first load.
2. THE Landing_Page SHALL load in under 3 seconds on a standard broadband connection.
3. THE Haunted_Library SHALL defer all PDF and AI code with dynamic imports.

### Requirement 8: Security

**User Story:** As a user, I want my files and the service's credentials protected, so that my data stays private and keys are not exposed.

#### Acceptance Criteria

1. THE Haunted_Library SHALL keep LLM API keys only in server-side environment variables and SHALL NOT include any key in a client bundle, response body, or log.
2. THE Haunted_Library SHALL store uploaded files only in IndexedDB and SHALL NOT send any PDF binary to the server; only extracted text is sent to AI_Routes.
3. WHEN an AI_Route receives a request, THE AI_Route SHALL validate that the request body contains a non-empty string before calling the LLM.

### Requirement 9: Accessibility

**User Story:** As a user relying on assistive technology or with visual needs, I want an accessible interface, so that I can use every feature.

#### Acceptance Criteria

1. THE Haunted_Library SHALL provide an accessible label for every interactive control.
2. WHEN a panel opens or closes, THE Haunted_Library SHALL manage keyboard focus correctly.
3. THE Haunted_Library SHALL meet WCAG AA color contrast against the dark background.

### Requirement 10: Browser Support

**User Story:** As a user, I want the application to work in my browser, so that I can use it on the device I have.

#### Acceptance Criteria

1. THE Haunted_Library SHALL fully support Chromium-based browsers (Chrome, Edge).
2. THE Haunted_Library SHALL fully support Firefox.
3. THE Haunted_Library SHALL fully support Safari 16 and later, noting that the SpeechSynthesis voice list may differ.

---

### Requirement 11: Enchanted Characters

**User Story:** As a student, I want to choose between three AI characters with different strengths, so that I can ask questions, get explanations, or practise, all based on the book I selected.

#### Acceptance Criteria

1. THE app SHALL offer an Enchanted Characters section in the library and in the reader, showing The Librarian, The Scholar Witch and The Examiner as cards with a portrait, name, description and a button.
2. WHEN the user selects a character in the library, THE app SHALL open the chosen book in the reader with that character's panel open.
3. The Librarian SHALL answer questions about the selected book using the existing question-answering service and show page references.
4. The Scholar Witch SHALL explain topics from the selected book in simple language with an example and key terms, using the same question-answering service and grounding checks, and SHALL let the user ask for a shorter or more detailed explanation.
5. The Examiner SHALL ask practice questions generated by the existing quiz service, one at a time, offer up to two hints that come only from the question's verified source page and quote, and explain every answer.
6. Each character SHALL show suggested prompts, loading indicators and error messages, and SHALL explain when the book has no extractable text.
7. The Librarian and the Scholar Witch SHALL keep separate saved conversations per book; deleting a book SHALL delete them.
8. No character SHALL present information or page references that are not supported by the selected book.
