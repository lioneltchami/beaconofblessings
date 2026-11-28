export function isStockPhoto(src: string) {
  return src.startsWith("https://images.pexels.com/");
}

export function StockPhotoLabel({ src }: { src: string }) {
  if (!isStockPhoto(src)) return null;

  return (
    <span className="absolute right-3 top-3 z-10 rounded bg-black/80 px-2 py-1 text-xs font-medium text-white">
      Illustrative photo
    </span>
  );
}
