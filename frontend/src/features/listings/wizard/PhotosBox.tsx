"use client";
// #277, #278 Photos: 3 to 8 photos, JPG or PNG, 8 MB each (FR-012). Picked or dropped photos are
// uploaded one by one; the server checks each file again by its real content (#393).
import { X } from "lucide-react";
import { useState, type DragEvent } from "react";
import type { Listing } from "@/lib/api/listings";
import { ListingPhoto } from "../ListingPhoto";

const MAX_PHOTOS = 8;

type Props = {
  listing: Listing | null;
  busy: boolean;
  onAdd: (files: File[]) => void;
  onDelete: (imageNo: number) => void;
};

export function PhotosBox({ listing, busy, onAdd, onDelete }: Props) {
  const [over, setOver] = useState(false);
  const images = listing?.images ?? [];
  const pick = (list: FileList | null) => list && list.length && onAdd(Array.from(list));
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    pick(e.dataTransfer.files);
  };

  return (
    <section className="box col" style={{ gap: 14 }}>
      <div className="row sp">
        <b>Photos</b>
        <span className="xs mut">3 to 8 photos · JPG/PNG · 8 MB each</span>
      </div>
      <div className="upl">
        {images.map((img, i) => (
          <ListingPhoto key={img.imageNo} url={img.url} shape="sq">
            <button
              type="button"
              className="ib ph-x"
              aria-label={`Remove photo ${i + 1}`}
              style={{ width: 32, height: 32 }}
              disabled={busy}
              onClick={() => onDelete(img.imageNo)}
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </ListingPhoto>
        ))}
        {busy && (
          <div className="ph sq" aria-label="Uploading">
            <span className="spin animate-spin" style={{ width: 28, height: 28 }} />
          </div>
        )}
        {images.length < MAX_PHOTOS && !busy && (
          <label
            className={`ph sq ph-drop${over ? " over" : ""}`}
            onDragOver={(e) => (e.preventDefault(), setOver(true))}
            onDragLeave={() => setOver(false)}
            onDrop={drop}
          >
            <span>
              + Add photo
              <br />
              <span className="xs">or drag here</span>
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              multiple
              className="sr-only"
              onChange={(e) => {
                pick(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      <p className="xs mut">Tip: hang the outfit on a plain wall in daylight. Include front, back, dupatta and a close-up of the work.</p>
    </section>
  );
}
