import { NextResponse } from "next/server";
import { UploadBody, UploadResponse, isDataUrlImage, serverFetch, uuid, extractImageUUID, jsonError } from "@/lib/runware";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as UploadBody;
    const { imageDataUrl } = body || {};
    if (!imageDataUrl || typeof imageDataUrl !== "string" || !isDataUrlImage(imageDataUrl)) {
      return NextResponse.json({ message: "Invalid imageDataUrl. Expect data:image/*;base64,..." }, { status: 400 });
    }
    const taskUUID = uuid();
    const tasks = [
      {
        taskType: "imageUpload",
        taskUUID,
        image: imageDataUrl,
      },
    ];
    const resp = await serverFetch(tasks);
    const imageUUID = extractImageUUID(resp);
    if (!imageUUID) {
      return NextResponse.json(
        { message: "Unable to extract imageUUID from Runware response.", raw: resp },
        { status: 502 }
      );
    }
    const out: UploadResponse = { imageUUID };
    return NextResponse.json(out);
  } catch (err) {
    return jsonError(err);
  }
}

