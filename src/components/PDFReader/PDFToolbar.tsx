"use client";

import IconButton, { iconProps } from "@/components/ui/IconButton";
import BookmarkControls from "./BookmarkControls";
import PageNavigation from "./PageNavigation";
import ZoomControls from "./ZoomControls";

interface PDFToolbarProps {
  page: number;
  pageCount: number;
  zoom: number;
  bookmarks: number[];
  searchOpen: boolean;
  voiceOpen: boolean;
  charactersOpen: boolean;
  summaryOpen: boolean;
  quizOpen: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  /** Pins the toolbar below the site navigation bar. */
  stickyTop: string;
  onPageChange: (page: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onToggleBookmark: () => void;
  onToggleSearch: () => void;
  onToggleVoice: () => void;
  onToggleCharacters: () => void;
  onToggleSummary: () => void;
  onToggleQuiz: () => void;
  onToggleFullscreen: () => void;
  onDownload: () => void;
}

export default function PDFToolbar(props: PDFToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Reader controls"
      style={{ top: props.stickyTop }}
      className="sticky z-20 flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 rounded-xl border border-hl-gold/30 bg-gradient-to-b from-hl-purple-dark/95 to-hl-black/90 p-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(227,199,138,0.18)] backdrop-blur-md sm:gap-x-4 sm:p-3 [&>[role=group]]:rounded-lg [&>[role=group]]:bg-hl-black/35 [&>[role=group]]:p-1 [&>[role=group]]:ring-1 [&>[role=group]]:ring-hl-purple/50"
    >
      <PageNavigation page={props.page} pageCount={props.pageCount} onChange={props.onPageChange} />
      <ZoomControls
        zoom={props.zoom}
        onZoomIn={props.onZoomIn}
        onZoomOut={props.onZoomOut}
        onReset={props.onZoomReset}
      />
      <BookmarkControls
        page={props.page}
        bookmarks={props.bookmarks}
        onToggle={props.onToggleBookmark}
        onJump={props.onPageChange}
      />
      <div className="flex items-center gap-1.5" role="group" aria-label="Tools">
        <IconButton label="Search in book" active={props.searchOpen} onClick={props.onToggleSearch}>
          <svg {...iconProps}>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </IconButton>
        <IconButton label="Enchanted Characters" active={props.charactersOpen} onClick={props.onToggleCharacters}>
          <svg {...iconProps}>
            <path d="M9 4c-3.3 0-5 2.4-5 5.6V20h10V9.6C14 6.4 12.3 4 9 4z" />
            <path d="M7.2 10.5h.01M10.8 10.5h.01" strokeWidth={2.6} />
            <path d="M17 3l.9 2.1L20 6l-2.1.9L17 9l-.9-2.1L14 6l2.1-.9zM18.5 13l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" />
          </svg>
        </IconButton>
        <IconButton label="Spell of Summarization" active={props.summaryOpen} onClick={props.onToggleSummary}>
          <svg {...iconProps}>
            <path d="M7 4h11a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-1M7 4a2 2 0 0 0-2 2v11a3 3 0 0 0 3 3h9a2 2 0 0 0 2-2V9" />
            <path d="M9 12h6M9 16h4" />
          </svg>
        </IconButton>
        <IconButton label="Trial of Knowledge" active={props.quizOpen} onClick={props.onToggleQuiz}>
          <svg {...iconProps}>
            <path d="M12 2.5l8.5 9.5-8.5 9.5L3.5 12z" />
            <path d="M9.8 9.6a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.4M12 16.3h.01" />
          </svg>
        </IconButton>
        <IconButton label="Whispering Pages (read aloud)" active={props.voiceOpen} onClick={props.onToggleVoice}>
          <svg {...iconProps}>
            <path d="M11 5L6 9H3v6h3l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
          </svg>
        </IconButton>
        {props.fullscreenSupported && (
          <IconButton
            label={props.isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            active={props.isFullscreen}
            onClick={props.onToggleFullscreen}
          >
            <svg {...iconProps}>
              {props.isFullscreen ? (
                <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
              ) : (
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              )}
            </svg>
          </IconButton>
        )}
        <IconButton label="Download original PDF" onClick={props.onDownload}>
          <svg {...iconProps}>
            <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
