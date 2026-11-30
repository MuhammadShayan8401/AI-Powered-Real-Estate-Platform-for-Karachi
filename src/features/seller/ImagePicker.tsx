"use client";
import Image from "next/image";
import { useId, useState, type ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGES, fileToCompressedDataUrl, validateImageFile } from "@/lib/images";

/** Local preview only: images are resized in the browser and kept in localStorage; nothing is uploaded. */
export function ImagePicker({ images, onChange, error }: { images: string[]; onChange: (next: string[]) => void; error?: string }) {
  const id = useId();
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const add = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []); e.target.value = "";
    if (!files.length) return;
    const issues: string[] = []; const next = [...images]; setBusy(true);
    for (const file of files) {
      if (next.length >= MAX_IMAGES) { issues.push(`Only ${MAX_IMAGES} images are allowed per listing.`); break; }
      const bad = validateImageFile(file);
      if (bad) { issues.push(bad); continue; }
      try { next.push(await fileToCompressedDataUrl(file)); } catch { issues.push(`${file.name}: this image could not be read.`); }
    }
    setBusy(false); setProblems(issues); onChange(next);
  };

  return (
    <fieldset className="chip-group image-picker">
      <legend className="field__label">Property images (up to {MAX_IMAGES}, JPG, PNG or WebP, 8 MB each)</legend>
      <label htmlFor={id} className="btn btn--outline btn--sm image-picker__btn"><ImagePlus size={16} /> {busy ? "Processing…" : "Choose images"}</label>
      <input id={id} className="sr-only" type="file" multiple accept={ALLOWED_IMAGE_TYPES.join(",")} onChange={add} disabled={busy || images.length >= MAX_IMAGES} />
      <p className="field__hint">Previews are resized and kept in this browser only. Nothing is uploaded to a server. The first image is the cover photo.</p>
      {(error || problems.length > 0) && <ul className="field__error" role="alert">{error && <li>{error}</li>}{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {images.length > 0 && (
        <ul className="image-picker__grid">{images.map((src, i) => (
          <li key={src.slice(-40) + i}><Image src={src} alt={`Selected image ${i + 1}`} width={240} height={180} unoptimized />{i === 0 && <span className="image-picker__cover">Cover</span>}
            <button type="button" className="image-picker__remove" aria-label={`Remove image ${i + 1}`} onClick={() => onChange(images.filter((_, j) => j !== i))}><X size={14} /></button></li>))}
        </ul>)}
    </fieldset>
  );
}
