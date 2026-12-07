"use client";
// Outfit photos (#125): the main photo with the thumbnails in a row under it (DECISIONS 7 Dec 2026); choosing the main
// photo opens the viewer (#449). Photos come only from the provider's uploads.
import { useState } from "react";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { PhotoViewer } from "./PhotoViewer";

type Props = { name: string; images: { imageNo: number; url: string }[] };

export function Gallery({ name, images }: Props) {
  const [shown, setShown] = useState(0);
  const [viewing, setViewing] = useState(false);
  return (
    <div className="gal">
      <div className="th col" style={{ gap: 10 }}>
        {images.map((img, i) => (
          <button key={img.imageNo} type="button" className={i === shown ? "on" : undefined} aria-label={`Show photo ${i + 1}`}
            aria-pressed={i === shown} onClick={() => setShown(i)}>
            <ListingPhoto url={img.url} />
          </button>
        ))}
      </div>
      <button type="button" aria-label={`Open photo ${shown + 1} of ${images.length}`} onClick={() => setViewing(true)}>
        <ListingPhoto url={images[shown]?.url} shape="w" />
      </button>
      {viewing && (
        <PhotoViewer name={name} images={images} index={shown} onMove={setShown} onClose={() => setViewing(false)} />
      )}
    </div>
  );
}
