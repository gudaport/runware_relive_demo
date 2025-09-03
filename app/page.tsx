"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Uploader from "@/components/Uploader";
import PromptForm, { DefaultPrompts, StartOptions } from "@/components/PromptForm";
import VideoResult from "@/components/VideoResult";

export default function Home() {
  const [imageUUID, setImageUUID] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [options, setOptions] = useState<StartOptions>({
    duration: 5,
    cameraFixed: true,
    positivePrompt: DefaultPrompts.positive,
    negativePrompt: DefaultPrompts.negative,
    outputFormat: "MP4",
  });
  // const [taskUUID, setTaskUUID] = useState<string | null>(null);
  const [videoURL, setVideoURL] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const onUpload = useCallback((payload: { imageUUID: string; previewUrl: string }) => {
    setImageUUID(payload.imageUUID);
    setImagePreview(payload.previewUrl);
    setError(null);
  }, []);

  const onReset = useCallback(() => {
    setImageUUID(null);
    setImagePreview(null);
    setVideoURL(null);
    // setTaskUUID(null);
    setProcessing(false);
    setError(null);
    setOptions({
      duration: 5,
      cameraFixed: true,
      positivePrompt: DefaultPrompts.positive,
      negativePrompt: DefaultPrompts.negative,
      outputFormat: "MP4",
    });
  }, []);

  const canGenerate = useMemo(() => !!imageUUID && !processing, [imageUUID, processing]);

  const handleGenerate = useCallback(async () => {
    if (!imageUUID) return;
    setProcessing(true);
    setError(null);
    setVideoURL(null);
    try {
      const resp = await fetch("/api/runware/video/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUUID,
          duration: options.duration,
          cameraFixed: options.cameraFixed,
          positivePrompt: options.positivePrompt,
          negativePrompt: options.negativePrompt,
          seed: options.seed ?? undefined,
          outputFormat: options.outputFormat,
        }),
      });
      if (!resp.ok) {
        const t = await resp.text();
        throw new Error(`Start failed: ${resp.status} ${t}`);
      }
      const data = (await resp.json()) as { taskUUID: string };
      // setTaskUUID(data.taskUUID);

      // Start polling status
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const sresp = await fetch("/api/runware/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ taskUUID: data.taskUUID }),
          });
          if (!sresp.ok) throw new Error(`Status ${sresp.status}`);
          const sdata = (await sresp.json()) as
            | { status: "processing" }
            | { status: "success"; videoURL: string; cost?: number }
            | { status: "error"; errors?: unknown };
          if (sdata.status === "success") {
            setVideoURL(sdata.videoURL);
            setProcessing(false);
            if (pollRef.current) clearInterval(pollRef.current);
          } else if (sdata.status === "error") {
            setProcessing(false);
            setError("Runware returned an error during processing.");
            if (pollRef.current) clearInterval(pollRef.current);
          }
        } catch (e) {
          setProcessing(false);
          const msg = e instanceof Error ? e.message : "Error while polling status.";
          setError(msg);
          if (pollRef.current) clearInterval(pollRef.current);
        }
      }, 2000);
    } catch (e) {
      setProcessing(false);
      const msg = e instanceof Error ? e.message : "Failed to start video generation.";
      setError(msg);
    }
  }, [imageUUID, options]);

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-[var(--relive-ink)]">
            ReLive
          </h1>
          <p className="mt-2 text-base text-[var(--relive-slate)]">
            Bring old photos back to life.
          </p>
          <p className="mt-1 text-xs text-[var(--relive-slate)]/80">
            Upload only photos you own + have consent to animate.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Uploader
            disabled={processing}
            onUploaded={onUpload}
            previewUrl={imagePreview || undefined}
          />

          <PromptForm
            value={options}
            disabled={processing}
            onChange={setOptions}
            onGenerate={handleGenerate}
            onReset={onReset}
            canGenerate={canGenerate}
          />
        </div>

        {processing && (
          <div className="mt-6 inline-flex items-center gap-2 text-sm text-[var(--relive-accent-600)]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--relive-accent-600)] border-t-transparent" />
            Processing…
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {videoURL && (
          <div className="mt-8">
            <VideoResult videoURL={videoURL} />
          </div>
        )}
      </div>
    </main>
  );
}
