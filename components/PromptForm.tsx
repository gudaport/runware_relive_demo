"use client";
import { useCallback } from "react";

export type StartOptions = {
  duration: 5 | 10;
  cameraFixed: boolean;
  positivePrompt: string;
  negativePrompt?: string;
  seed?: number;
  outputFormat: "MP4" | "WEBM";
};

export const DefaultPrompts = {
  positive:
    "subtle, life-like micro-movements: gentle breathing and soft natural eye blinks; preserve the person’s identity and likeness from the reference photo; calm neutral expression with a faint warm smile; cinematic portrait, shallow depth of field; soft warm lighting (golden hour); high fidelity, natural skin texture; tender, nostalgic mood; no speaking",
  negative:
    "camera movement, pans, zooms, dolly shots, strong motion blur, lip-sync, open mouth, visible teeth, exaggerated blinking, head turns, warping, distortions, glitches, artifacts, flicker, text, captions, watermarks, logos, low quality, nsfw",
};

type Props = {
  value: StartOptions;
  disabled?: boolean;
  canGenerate?: boolean;
  onChange: (val: StartOptions) => void;
  onGenerate: () => void;
  onReset: () => void;
};

export default function PromptForm({ value, disabled, canGenerate, onChange, onGenerate, onReset }: Props) {
  const setField = useCallback(
    <K extends keyof StartOptions>(key: K, val: StartOptions[K]) => {
      onChange({ ...value, [key]: val });
    },
    [value, onChange]
  );

  return (
    <div className="w-full backdrop-blur-md bg-white/70 border border-[#eadfcd]/70 shadow-xl rounded-2xl p-5 transition hover:shadow-2xl">
      <div className="grid gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Positive Prompt</label>
          <textarea
            className="mt-2 w-full rounded-xl border border-[var(--relive-border)] bg-white/60 p-3 text-sm"
            rows={6}
            value={value.positivePrompt}
            onChange={(e) => setField("positivePrompt", e.target.value)}
            disabled={disabled}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Negative Prompt (optional)</label>
          <textarea
            className="mt-2 w-full rounded-xl border border-[var(--relive-border)] bg-white/60 p-3 text-sm"
            rows={5}
            value={value.negativePrompt || ""}
            onChange={(e) => setField("negativePrompt", e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Duration</label>
            <select
              className="mt-2 w-full rounded-xl border border-[var(--relive-border)] bg-white/60 p-2.5 text-sm"
              value={value.duration}
              onChange={(e) => setField("duration", Number(e.target.value) as 5 | 10)}
              disabled={disabled}
            >
              <option value={5}>5s</option>
              <option value={10}>10s</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Camera Fixed</label>
            <div className="mt-3 flex items-center gap-2">
              <input
                id="cameraFixed"
                type="checkbox"
                checked={value.cameraFixed}
                onChange={(e) => setField("cameraFixed", e.target.checked)}
                disabled={disabled}
              />
              <label htmlFor="cameraFixed" className="text-sm">Keep camera fixed</label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Seed (optional)</label>
            <input
              className="mt-2 w-full rounded-xl border border-[var(--relive-border)] bg-white/60 p-2.5 text-sm"
              type="number"
              value={value.seed ?? ""}
              onChange={(e) => setField("seed", e.target.value === "" ? undefined : Number(e.target.value))}
              disabled={disabled}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--relive-slate)]">Format</label>
            <select
              className="mt-2 w-full rounded-xl border border-[var(--relive-border)] bg-white/60 p-2.5 text-sm"
              value={value.outputFormat}
              onChange={(e) => setField("outputFormat", e.target.value as "MP4" | "WEBM")}
              disabled={disabled}
            >
              <option value="MP4">MP4</option>
              <option value="WEBM">WEBM</option>
            </select>
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            className="rounded-full bg-gradient-to-r from-[var(--relive-accent)] to-[var(--relive-accent-600)] px-5 py-2.5 text-sm font-medium text-[#3a2f16] shadow-sm transition hover:shadow-md hover:-translate-y-px active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={disabled || !canGenerate}
            onClick={onGenerate}
          >
            Generate
          </button>
          <button
            className="rounded-full border border-[var(--relive-border)] bg-white/30 px-5 py-2.5 text-sm font-medium text-[var(--relive-ink)]/80 transition hover:bg-white/60"
            disabled={disabled}
            onClick={onReset}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
