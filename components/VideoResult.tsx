"use client";
type Props = { videoURL: string };

export default function VideoResult({ videoURL }: Props) {
  return (
    <div className="w-full backdrop-blur-md bg-white/70 border border-[#eadfcd]/70 shadow-xl rounded-2xl p-5">
      <h2 className="text-lg font-semibold text-[var(--relive-ink)]">Your Revived Memory</h2>
      <div className="mt-3">
        <video src={videoURL} controls className="max-h-[480px] w-full rounded-xl border border-[var(--relive-border)] bg-black/70 shadow" />
      </div>
      <div className="mt-3 text-sm">
        <a
          href={videoURL}
          download
          className="inline-flex items-center rounded-full border border-[var(--relive-border)] bg-white/30 px-4 py-2 text-[var(--relive-ink)]/80 transition hover:bg-white/60"
        >
          Download video
        </a>
      </div>
    </div>
  );
}
