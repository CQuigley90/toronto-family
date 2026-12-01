import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";

/* Gives the browser a short-lived token to upload one recording or photo straight to the private store. */
const PATH = /^media\/[a-f0-9-]{36}\/[A-Za-z0-9._-]{1,120}$/;

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body, request,
      onBeforeGenerateToken: async (pathname) => {
        if (!PATH.test(pathname)) throw new Error("That file name isn't allowed.");
        return {
          allowedContentTypes: ["audio/*", "video/webm", "video/mp4", "image/*", "application/pdf"],
          maximumSizeInBytes: 200 * 1024 * 1024,
          addRandomSuffix: false,
          validUntil: Date.now() + 30 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
