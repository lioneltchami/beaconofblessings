"use client";

import { Calendar, ImageIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type Album, albumCategories, publishedAlbumPhotos } from "@/data/albums";
import type { SanityImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

interface GalleryGridProps {
	albums: Array<Album & { coverImage?: SanityImage }>;
}

export function GalleryGrid({ albums }: GalleryGridProps) {
	const [selected, setSelected] = useState<string>("all");
	const available = albums.flatMap((album) => {
		const photos = publishedAlbumPhotos(album.photos);
		const first = photos[0];
		if (!first) return [];

		return [{
			...album,
			photoCount: photos.length,
			cover: album.coverImage?.asset?.url
				? { src: album.coverImage.asset.url, alt: album.coverImage.alt || album.title }
				: { src: first.src, alt: first.image?.alt || first.title },
		}];
	});
	const categories = albumCategories.filter(
		(cat) => cat.value === "all" || available.some((album) => album.category === cat.value),
	);
	const showFilters = categories.length > 2;
	const active = showFilters && categories.some((cat) => cat.value === selected)
		? selected
		: "all";

	const filtered =
		active === "all"
			? available
			: available.filter((album) => album.category === active);

	if (!available.length) {
		return (
			<div className="text-center text-muted-foreground">
				<p>No photo albums have been published yet.</p>
				<Link href="/projects/archive" className="mt-3 inline-block font-semibold text-foreground underline">
					View completed projects
				</Link>
			</div>
		);
	}

	return (
		<div>
			{showFilters && (
			<div
				className="flex flex-wrap justify-center gap-2"
				role="group"
				aria-label="Filter albums by category"
			>
				{categories.map((cat) => {
					const isActive = active === cat.value;
					return (
						<button
							key={cat.value}
							type="button"
							onClick={() => setSelected(cat.value)}
							className={cn(
								"rounded-full px-4 py-1.5 text-sm font-medium transition-all",
								isActive
									? "bg-brand-teal text-brand-ivory shadow-sm"
									: "bg-gray-100 text-gray-600 hover:bg-gray-200",
							)}
							aria-pressed={isActive}
						>
							{cat.label}
						</button>
					);
				})}
			</div>
			)}

			{/* Grid */}
			<div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", showFilters && "mt-10")}>
				{filtered.map((album) => {
					return (
						<Link
							key={album.slug}
							href={`/gallery/${encodeURIComponent(album.slug)}`}
							className="group"
						>
							<Card className="flex flex-col transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
								<div className="aspect-[4/3] overflow-hidden rounded-t-xl bg-gray-100">
									<Image
										src={album.cover.src}
										alt={album.cover.alt}
										width={640}
										height={480}
										sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
										className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
									/>
								</div>

								<CardHeader>
								<div className="flex items-center justify-between gap-2">
									<span className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-foreground">
										{album.category}
									</span>
									<span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
										<ImageIcon className="h-3 w-3" />
										{album.photoCount} {album.photoCount === 1 ? "photo" : "photos"}
									</span>
								</div>
								<CardTitle className="text-base">{album.title}</CardTitle>
							</CardHeader>

							<CardContent className="flex-1">
								<p className="text-sm text-muted-foreground line-clamp-2">
									{album.description}
								</p>
								<div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
									<Calendar className="h-3 w-3" />
									{album.date}
								</div>
							</CardContent>
							</Card>
						</Link>
					);
				})}
			</div>
		</div>
	);
}
