import { NextRequest, NextResponse } from "next/server";
import { getComments } from "@/lib/youtube";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId")?.trim();
  const maxComments = parseInt(searchParams.get("maxComments") || "200", 10);

  if (!videoId) {
    return NextResponse.json({ error: "videoId 파라미터가 필요합니다." }, { status: 400 });
  }

  try {
    const comments = await getComments(videoId, maxComments);
    return NextResponse.json({ comments });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
