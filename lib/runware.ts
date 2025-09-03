import { NextResponse } from "next/server";

export const RUNWARE_API_URL = "https://api.runware.ai/v1";

export type RunwareTask = Record<string, unknown>;

export class RunwareError extends Error {
  status: number;
  errors?: unknown;
  constructor(message: string, status = 500, errors?: unknown) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function serverFetch(tasks: RunwareTask[]): Promise<unknown> {
  const key = process.env.RUNWARE_API_KEY;
  if (!key) {
    throw new RunwareError(
      "RUNWARE_API_KEY is missing. Set it in .env.local or your hosting provider’s env settings.",
      500
    );
  }
  const resp = await fetch(RUNWARE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(tasks),
  });

  const text = await resp.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new RunwareError(`Bad JSON from Runware: ${text}`, resp.status);
  }
  if (!resp.ok) {
    const d = data as Record<string, unknown> | null;
    const errors = d ? (d["errors"] ?? d["error"] ?? d) : d;
    throw new RunwareError("Runware API error", resp.status, errors);
  }
  return data;
}

export function isDataUrlImage(input: string): boolean {
  return /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(input);
}

export function uuid(): string {
  return crypto.randomUUID();
}

export function deepFindFirst(
  obj: unknown,
  predicate: (k: string, v: unknown) => boolean
): unknown {
  const stack: unknown[] = [obj];
  while (stack.length) {
    const curr = stack.shift();
    if (curr && typeof curr === "object") {
      if (Array.isArray(curr)) {
        for (const v of curr) {
          if (v && typeof v === "object") stack.push(v);
        }
      } else {
        for (const [k, v] of Object.entries(curr as Record<string, unknown>)) {
          if (predicate(k, v)) return v;
          if (v && typeof v === "object") stack.push(v);
        }
      }
    }
  }
  return undefined;
}

export function extractImageUUID(resp: unknown): string | undefined {
  // Try common locations, else search by key name
  const r = resp as Record<string, unknown> | null;
  if (r && typeof r["imageUUID"] === "string") return r["imageUUID"] as string;
  const inResponses = r && Array.isArray(r["responses"]) ? (r["responses"] as unknown[])[0] : undefined;
  if (inResponses && typeof (inResponses as Record<string, unknown>)["imageUUID"] === "string") {
    return (inResponses as Record<string, unknown>)["imageUUID"] as string;
  }
  const found = deepFindFirst(resp, (k, v) => k.toLowerCase() === "imageuuid" && typeof v === "string");
  return found as string | undefined;
}

export function extractStatus(resp: unknown): string | undefined {
  const s = deepFindFirst(resp, (k, v) => k.toLowerCase() === "status" && typeof v === "string");
  return s as string | undefined;
}

export function extractCost(resp: unknown): number | undefined {
  const c = deepFindFirst(resp, (k, v) => k.toLowerCase() === "cost" && (typeof v === "number" || typeof v === "string"));
  return typeof c === "string" ? Number(c) : (c as number | undefined);
}

export function extractVideoURL(resp: unknown): string | undefined {
  // Look for explicit field first
  const explicit = deepFindFirst(resp, (k, v) => k.toLowerCase() === "videourl" && typeof v === "string");
  if (typeof explicit === "string") return explicit as string;
  // Otherwise, look for any URL string that seems to be a video
  const url = deepFindFirst(resp, (k, v) => {
    if (typeof v !== "string") return false;
    if (!/^https?:\/\//.test(v)) return false;
    return /\.(mp4|webm)(\?|$)/i.test(v);
  });
  return url as string | undefined;
}

export function jsonError(err: unknown, fallbackStatus = 500) {
  if (err instanceof RunwareError) {
    return NextResponse.json({ message: err.message, errors: err.errors }, { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Unknown server error";
  return NextResponse.json({ message }, { status: fallbackStatus });
}

export type UploadBody = { imageDataUrl: string };
export type UploadResponse = { imageUUID: string };

export type StartBody = {
  imageUUID: string;
  duration?: 5 | 10;
  cameraFixed?: boolean;
  positivePrompt?: string;
  negativePrompt?: string;
  seed?: number;
  outputFormat?: "MP4" | "WEBM";
};
export type StartResponse = { taskUUID: string };

export type StatusBody = { taskUUID: string };
export type StatusResponse =
  | { status: "processing" }
  | { status: "success"; videoURL: string; cost?: number }
  | { status: "error"; errors?: unknown };
