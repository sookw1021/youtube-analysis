import { NextRequest, NextResponse } from "next/server";
import { searchChannels, getChannelById } from "@/lib/youtube";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const id = searchParams.get("id")?.trim();

  if (!q && !id) {
    return NextResponse.json({ error: "q 또는 id 파라미터가 필요합니다." }, { status: 400 });
  }

  try {
    if (id) {
      const channel = await getChannelById(id);
      if (!channel) {
        return NextResponse.json({ error: "채널을 찾을 수 없습니다." }, { status: 404 });
      }
      return NextResponse.json({ channels: [channel] });
    }

    const channels = await searchChannels(q!);
    if (channels.length === 0) {
      return NextResponse.json({ error: "채널을 찾을 수 없습니다." }, { status: 404 });
    }
    return NextResponse.json({ channels });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
