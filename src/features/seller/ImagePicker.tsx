"use client";
import Image from "next/image";
import { useId, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, UploadCloud, X } from "lucide-react";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGES, fileToCompressedDataUrl, validateImageFile } from "@/lib/images";

/** Local preview only: images are resized in the browser and kept in localStorage; nothing is uploaded. */
export function ImagePicker({ images, onChange, error }: { images: string[]; onChange: (next: string[]) => void; error?: string }) {
  const id = useId();
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const [drag, setDrag] = useState(false);

  const addFiles = async (files: File[]) => {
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
  const add = (e: ChangeEvent<HTMLInputElement>) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; void addFiles(files); };
  const drop = (e: DragEvent<HTMLLabelElement>) => { e.preventDefault(); setDrag(false); if (!busy && images.length < MAX_IMAGES) void addFiles(Array.from(e.dataTransfer.files)); };
  const full = images.length >= MAX_IMAGES;

  return (
    <div className="image-picker">
      <label htmlFor={id} className={`image-picker__drop${drag ? " is-drag" : ""}${full || busy ? " is-disabled" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={drop}>
        <UploadCloud size={28} aria-hidden="true" />
        <span className="image-picker__title">{busy ? "Processing…" : full ? "Maximum images added" : "Drag photos here or click to browse"}</span>
        <span className="image-picker__sub">JPG, PNG or WebP, up to 8 MB each. {images.length}/{MAX_IMAGES} added.</span>
        {!full && !busy && <span className="btn btn--outline btn--sm"><ImagePlus size={16} aria-hidden="true" /> Choose images</span>}
      </label>
      <input id={id} className="sr-only" type="file" multiple accept={ALLOWED_IMAGE_TYPES.join(",")} onChange={add} disabled={busy || full} />
      <p className="field__hint">The first image is the cover photo.</p>
      {(error || problems.length > 0) && <ul className="field__error" role="alert">{error && <li>{error}</li>}{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {images.length > 0 && (
        <ul className="image-picker__grid">{images.map((src, i) => (
          <li key={src.slice(-40) + i}><Image src={src} alt={`Selected image ${i + 1}`} width={240} height={180} unoptimized />{i === 0 && <span className="image-picker__cover">Cover</span>}
            <button type="button" className="image-picker__remove" aria-label={`Remove image ${i + 1}`} onClick={() => onChange(images.filter((_, j) => j !== i))}><X size={14} /></button></li>))}
        </ul>)}
    </div>
  );
}
