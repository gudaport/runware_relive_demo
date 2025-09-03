import { NextResponse } from "next/server";
import { StatusBody, StatusResponse, extractCost, extractStatus, extractVideoURL, jsonError, serverFetch } from "@/lib/runware";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as StatusBody;
    const taskUUID = body?.taskUUID;
    if (!taskUUID || typeof taskUUID !== "string") {
      return NextResponse.json({ message: "taskUUID required" }, { status: 400 });
    }

    const tasks = [{ taskType: "getResponse", taskUUID }];
    const resp = await serverFetch(tasks);

    const status = (extractStatus(resp) || "").toLowerCase();
    const videoURL = extractVideoURL(resp);
    const cost = extractCost(resp);

    if (status === "success" && typeof videoURL === "string") {
      const out: StatusResponse = { status: "success", videoURL, cost };
      return NextResponse.json(out);
    }
    if (status && ["queued", "processing", "running", "pending"].includes(status)) {
      const out: StatusResponse = { status: "processing" };
      return NextResponse.json(out);
    }
    // Unknown status - treat as still processing if no errors detected
    if (!status && !videoURL) {
      return NextResponse.json({ status: "processing" } as StatusResponse);
    }
    // Otherwise, consider an error
    return NextResponse.json({ status: "error", errors: resp } as StatusResponse, { status: 502 });
  } catch (err) {
    return jsonError(err);
  }
}

