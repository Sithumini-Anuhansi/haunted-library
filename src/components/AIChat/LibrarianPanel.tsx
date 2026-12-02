"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import CharacterChatPanel from "@/components/Characters/CharacterChatPanel";

interface LibrarianPanelProps {
  doc: PDFDocumentProxy;
  bookId: string;
  onGoToPage: (page: number) => void;
  onClose: () => void;
  onBack?: () => void;
}

/** The Librarian: ask questions about the open book and get answers with page references. */
export default function LibrarianPanel(props: LibrarianPanelProps) {
  return <CharacterChatPanel {...props} character="librarian" />;
}
