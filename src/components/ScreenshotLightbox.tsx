import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectScreenshot } from '../types/portfolio';

interface ScreenshotLightboxProps {
  screenshots: ProjectScreenshot[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function ScreenshotLightbox({
  screenshots,
  activeIndex,
  onClose,
  onChangeIndex,
}: ScreenshotLightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % screenshots.length);
      }
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + screenshots.length) % screenshots.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, screenshots.length, onClose, onChangeIndex]);

  if (activeIndex === null || !screenshots[activeIndex]) return null;
  const current = screenshots[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={current.caption}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex w-full items-center justify-between text-white">
          <div>
            <p className="font-display text-sm font-semibold">{current.caption}</p>
            <p className="font-mono text-xs text-white/60">
              {activeIndex + 1} / {screenshots.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screenshot viewer"
            className="cursor-pointer rounded-lg border border-white/20 bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#08090C]">
          <img
            src={current.url}
            alt={current.caption}
            className="max-h-[78vh] w-auto object-contain"
          />

          {screenshots.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous screenshot"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + screenshots.length) % screenshots.length)
                }
                className="absolute left-3 cursor-pointer rounded-full border border-white/20 bg-black/60 p-2.5 text-white transition-colors hover:bg-black/85"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next screenshot"
                onClick={() => onChangeIndex((activeIndex + 1) % screenshots.length)}
                className="absolute right-3 cursor-pointer rounded-full border border-white/20 bg-black/60 p-2.5 text-white transition-colors hover:bg-black/85"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
