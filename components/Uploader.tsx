"use client";
import { useCallback, useRef, useState } from "react";

type Props = {
  disabled?: boolean;
  onUploaded: (payload: { imageUUID: string; previewUrl: string }) => void;
  previewUrl?: string;
};

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // ~10MB

export default function Uploader({ disabled, onUploaded, previewUrl }: Props) {
  const [localPreview, setLocalPreview] = useState<string | undefined>(previewUrl);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file.");
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError("Image too large (max ~10MB).");
        return;
      }
      setError(null);

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setLocalPreview(dataUrl);

      const resp = await fetch("/api/runware/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: dataUrl }),
      });
      if (!resp.ok) {
        const t = await resp.text();
        setError(`Upload failed: ${resp.status} ${t}`);
        return;
      }
      const data = (await resp.json()) as { imageUUID: string };
      onUploaded({ imageUUID: data.imageUUID, previewUrl: dataUrl });
    },
    [onUploaded]
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files),
    [handleFiles]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      setDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles, disabled]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragOver(true);
  }, [disabled]);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  return (
    <div className="w-full backdrop-blur-md bg-white/70 border border-[#eadfcd]/70 shadow-xl rounded-2xl p-5 transition hover:shadow-2xl">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Upload Photo</label>
      <div
        className={
          "mt-3 flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition " +
          (dragOver
            ? "border-[var(--relive-accent)] bg-[var(--relive-bg)]/60"
            : "border-[var(--relive-border)] bg-white/40") +
          (disabled ? " opacity-60" : " hover:bg-white/60")
        }
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onInputChange}
          disabled={disabled}
        />
        <p className="text-sm text-[var(--relive-slate)]">
          Drag & drop or click to select an image (max ~10MB)
        </p>
        {localPreview && (
          <img
            src={localPreview}
            alt="preview"
            className="mt-4 max-h-64 w-auto rounded-xl shadow"
          />
        )}
      </div>
      {error && (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  );
}
