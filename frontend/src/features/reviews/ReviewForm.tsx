"use client";
// #241 to #244 the review fields: 1 to 5 stars ("Rate the outfit", one rating, DECISIONS 7 Dec 2026),
// the written review with its counter, and one optional photo checked here for type and size before
// the server checks it again (D2, D15).
import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type ReviewValues = { rating: number; comment: string; photo: File | null };
type Props = { values: ReviewValues; tried: boolean; min: number; onChange: (v: Partial<ReviewValues>) => void };

const MAX_BYTES = 8 * 1024 * 1024;

export function ReviewForm({ values, tried, min, onChange }: Props) {
  const [photoError, setPhotoError] = useState("");
  const length = values.comment.trim().length;
  const preview = useMemo(() => (values.photo ? URL.createObjectURL(values.photo) : ""), [values.photo]);
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  function pick(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > MAX_BYTES) {
      setPhotoError(`${file.name} is ${Math.ceil(file.size / 1048576)} MB. Upload a JPG or PNG under 8 MB.`);
      return;
    }
    setPhotoError("");
    onChange({ photo: file });
  }

  return (
    <>
      <div className={`fld${tried && !values.rating ? " err" : ""}`}>
        <b>Rate the outfit</b>
        <span className="xs mut">Fit, condition and how it matched the photos</span>
        <div className="row stars-in" role="radiogroup" aria-label="Rating" style={{ gap: 6, marginTop: 8 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={values.rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={n <= values.rating ? "on" : undefined} onClick={() => onChange({ rating: n })}>★</button>
          ))}
        </div>
        {tried && !values.rating && <span className="msg">Choose 1 to 5 stars</span>}
      </div>
      <div className={`fld${tried && length < min ? " err" : ""}`}>
        <label htmlFor="review">Your review</label>
        <textarea id="review" className="in" maxLength={1000} value={values.comment} style={{ minHeight: 110 }}
          onChange={(e) => onChange({ comment: e.target.value })} />
        <span className={tried && length < min ? "msg" : "xs mut"}>
          {tried && length < min ? `At least ${min} characters (${length} so far)` : `${values.comment.length} / 1000`}
        </span>
      </div>
      <div className="col" style={{ gap: 8 }}>
        <b className="sm">Add a photo (optional)</b>
        <div className="row" style={{ gap: 10 }}>
          {preview && (
            <div className="ph pic sq" style={{ width: 96 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
              <img src={preview} alt="Chosen review photo" />
              <button type="button" className="ib ph-x" aria-label="Remove photo" style={{ width: 28, height: 28, top: 6, right: 6 }}
                onClick={() => onChange({ photo: null })}><X size={14} strokeWidth={1.5} /></button>
            </div>
          )}
          {!preview && (
            <label className="ph sq ph-add" style={{ width: 96 }}>
              <span className="sm">+ Add</span>
              <input type="file" accept="image/jpeg,image/png" className="sr-only" aria-label="Add a review photo"
                onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ""))} />
            </label>
          )}
        </div>
        {photoError && <span className="msg" role="alert" style={{ color: "var(--er)" }}>{photoError}</span>}
      </div>
    </>
  );
}
