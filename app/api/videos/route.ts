import { NextRequest, NextResponse } from "next/server";
import { getVideos } from "@/lib/youtube";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const playlistId = searchParams.get("playlistId")?.trim();
  const pageToken = searchParams.get("pageToken") || undefined;
  const maxVideos = parseInt(searchParams.get("maxVideos") || "50", 10);

  if (!playlistId) {
    return NextResponse.json({ error: "playlistId 파라미터가 필요합니다." }, { status: 400 });
  }

  try {
    const result = await getVideos(playlistId, maxVideos, pageToken);
    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
