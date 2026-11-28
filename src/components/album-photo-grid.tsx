"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox } from "@/components/lightbox";
import { type AlbumPhoto, publishedAlbumPhotos } from "@/data/albums";
import { cn } from "@/lib/utils";

interface AlbumPhotoGridProps {
  photos: AlbumPhoto[];
  albumTitle: string;
}

export function AlbumPhotoGrid({
  photos,
  albumTitle,
}: AlbumPhotoGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const published = publishedAlbumPhotos(photos);

  if (!published.length) {
    return <p className="text-center text-muted-foreground">No photos have been published for this album.</p>;
  }

  return (
    <>
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {published.map((photo, index) => {
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "group overflow-hidden rounded-xl text-left ring-1 ring-foreground/10 transition-all duration-300",
                "hover:scale-[1.02] hover:shadow-lg focus-visible:ring-2 focus-visible:ring-[#2F7D5A]",
              )}
              aria-label={`View photo: ${photo.title}`}
            >
              <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                <Image
                  src={photo.src}
                  alt={photo.image?.alt || photo.title}
                  width={480}
                  height={360}
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="bg-card px-3 py-2.5">
                <p className="text-sm font-medium text-card-foreground line-clamp-2">
                  {photo.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {selectedIndex !== null && (
        <Lightbox
          photos={published}
          initialIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          albumTitle={albumTitle}
        />
      )}
    </>
  );
}
