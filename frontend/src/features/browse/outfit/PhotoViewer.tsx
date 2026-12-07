"use client";
// #449 photo viewer: "Photo n of N", the photo, thumbnails, Close and Next photo. Escape closes and
// the arrow keys move between photos.
import { useEffect, useRef } from "react";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

type Props = {
  name: string;
  images: { imageNo: number; url: string }[];
  index: number;
  onMove: (i: number) => void;
  onClose: () => void;
};

export function PhotoViewer({ name, images, index, onMove, onClose }: Props) {
  const close = useRef<HTMLButtonElement>(null);
  const count = images.length;

  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove((index + 1) % count);
      if (e.key === "ArrowLeft") onMove((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onMove, onClose]);

  return (
    <div className="scrim fixed inset-0 z-[60]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      style={{ fontFamily: "var(--fs)", color: "var(--ink)", cursor: "default" }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${count}`}
        style={{ maxWidth: 560, maxHeight: "calc(100vh - 48px)", overflowY: "auto" }}>
        <h3 className="h3" style={{ marginBottom: 8 }}>Photo {index + 1} of {count}</h3>
        <p className="sm mut">{name}</p>
        <ListingPhoto url={images[index]?.url} shape="w" style={{ marginTop: 12, maxHeight: "60vh", marginInline: "auto" }} />
        <div className="row" style={{ marginTop: 12, gap: 8 }}>
          {images.map((img, i) => (
            <button key={img.imageNo} type="button" onClick={() => onMove(i)} aria-label={`Photo ${i + 1}`} aria-pressed={i === index}
              style={{ all: "unset", cursor: "pointer", width: 70, outline: i === index ? "2px solid var(--red)" : undefined }}>
              <ListingPhoto url={img.url} shape="sq" />
            </button>
          ))}
        </div>
        <div className="row end" style={{ marginTop: 20 }}>
          <button ref={close} type="button" className="btn btn-l" onClick={onClose}>Close</button>
          {count > 1 && (
            <button type="button" className="btn btn-s" onClick={() => onMove((index + 1) % count)}>Next photo</button>
          )}
        </div>
      </div>
    </div>
  );
}
