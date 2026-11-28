"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { AlbumPhoto } from "@/data/albums";
import { cn } from "@/lib/utils";

interface LightboxProps {
  photos: Array<AlbumPhoto & { src: string }>;
  initialIndex: number;
  onClose: () => void;
  albumTitle: string;
}

export function Lightbox({
  photos,
  initialIndex,
  onClose,
  albumTitle,
}: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);

  const photo = photos[currentIndex];

  const goNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      setDirection("right");
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, photos.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection("left");
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, goNext, goPrev]);

  // Lock body scroll while open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Reset direction after transition
  useEffect(() => {
    if (direction) {
      const t = setTimeout(() => setDirection(null), 300);
      return () => clearTimeout(t);
    }
  }, [direction, currentIndex]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer: ${albumTitle}`}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Close lightbox"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Photo counter */}
      <div className="absolute left-4 top-4 z-10 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white">
        {currentIndex + 1} / {photos.length}
      </div>

      {/* Previous button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          goPrev();
        }}
        disabled={currentIndex === 0}
        className={cn(
          "absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20",
          currentIndex === 0 && "cursor-not-allowed opacity-30",
        )}
        aria-label="Previous photo"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* Next button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          goNext();
        }}
        disabled={currentIndex === photos.length - 1}
        className={cn(
          "absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20",
          currentIndex === photos.length - 1 && "cursor-not-allowed opacity-30",
        )}
        aria-label="Next photo"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div
        className="mx-auto w-full max-w-2xl px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            "overflow-hidden rounded-2xl transition-all duration-300",
            direction === "right" && "animate-slide-left",
            direction === "left" && "animate-slide-right",
          )}
        >
          <div className="relative h-[60vh]">
            <Image
              src={photo.src}
              alt={photo.image?.alt || photo.title}
              fill
              sizes="(min-width: 672px) 640px, 95vw"
              className="object-contain"
            />
          </div>
          <div className="bg-[#21352B] px-6 py-4">
            <p className="text-sm text-[#FAF6F1]/60">{albumTitle}</p>
            <p className="font-medium text-white">{photo.title}</p>
            {photo.description && (
              <p className="mt-2 text-sm text-white/70">{photo.description}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
