import IconButton, { iconProps } from "@/components/ui/IconButton";

export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 3;
export const ZOOM_STEP = 0.25;
export const ZOOM_DEFAULT = 1;

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export default function ZoomControls({ zoom, onZoomIn, onZoomOut, onReset }: ZoomControlsProps) {
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Zoom">
      <IconButton label="Zoom out" onClick={onZoomOut} disabled={zoom <= ZOOM_MIN}>
        <svg {...iconProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5M8 11h6" />
        </svg>
      </IconButton>
      <button
        type="button"
        onClick={onReset}
        aria-label={`Reset zoom, currently ${Math.round(zoom * 100)} percent`}
        title="Reset zoom"
        className="h-9 min-w-14 rounded border border-hl-purple px-2 text-sm tabular-nums text-hl-text transition-colors hover:border-hl-gold/60 focus-visible:outline-2 focus-visible:outline-hl-gold-glow"
      >
        {Math.round(zoom * 100)}%
      </button>
      <IconButton label="Zoom in" onClick={onZoomIn} disabled={zoom >= ZOOM_MAX}>
        <svg {...iconProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
        </svg>
      </IconButton>
    </div>
  );
}
