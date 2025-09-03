import { NextResponse } from "next/server";
import { StartBody, StartResponse, serverFetch, uuid, jsonError } from "@/lib/runware";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as StartBody;
    const imageUUID = body?.imageUUID;
    if (!imageUUID || typeof imageUUID !== "string") {
      return NextResponse.json({ message: "imageUUID required" }, { status: 400 });
    }
    const duration: 5 | 10 = body?.duration === 10 ? 10 : 5;
    const cameraFixed = body?.cameraFixed !== false; // default true
    const positivePrompt = body?.positivePrompt ||
      "subtle, life-like micro-movements: gentle breathing and soft natural eye blinks; preserve the person’s identity and likeness from the reference photo; calm neutral expression with a faint warm smile; cinematic portrait, shallow depth of field; soft warm lighting (golden hour); high fidelity, natural skin texture; tender, nostalgic mood; no speaking";
    const negativePrompt = body?.negativePrompt ||
      "camera movement, pans, zooms, dolly shots, strong motion blur, lip-sync, open mouth, visible teeth, exaggerated blinking, head turns, warping, distortions, glitches, artifacts, flicker, text, captions, watermarks, logos, low quality, nsfw";
    const outputFormat: "MP4" | "WEBM" = body?.outputFormat === "WEBM" ? "WEBM" : "MP4";
    const seed = typeof body?.seed === "number" ? body?.seed : undefined;

    const taskUUID = uuid();
    type VideoInferenceTask = {
      taskType: "videoInference";
      taskUUID: string;
      deliveryMethod: "async";
      outputType: "URL";
      outputFormat: "MP4" | "WEBM";
      model: string;
      duration: 5 | 10;
      positivePrompt: string;
      negativePrompt?: string;
      frameImages: { inputImage: string; frame: "first" }[];
      providerSettings: { bytedance: { cameraFixed: boolean } };
      seed?: number;
    };

    const payload: VideoInferenceTask = {
      taskType: "videoInference",
      taskUUID,
      deliveryMethod: "async",
      outputType: "URL",
      outputFormat,
      model: "bytedance:1@1",
      duration,
      positivePrompt,
      frameImages: [
        {
          inputImage: imageUUID,
          frame: "first",
          // Omit width/height to let Runware auto-choose
        },
      ],
      providerSettings: { bytedance: { cameraFixed } },
    };
    if (typeof seed === "number") payload.seed = seed;

    await serverFetch([payload]);
    const out: StartResponse = { taskUUID };
    return NextResponse.json(out);
  } catch (err) {
    return jsonError(err);
  }
}
