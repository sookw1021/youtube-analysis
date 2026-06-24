import { NextRequest, NextResponse } from "next/server";
import { getComments } from "@/lib/youtube";
import { classifyComments, generateInsight } from "@/lib/openai";
import { computeVideoAnalysis, mergeTopics, mergeSentiments } from "@/lib/metrics";
import { Video, Comment, AnalysisResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { channel, videos } = body as { channel: { id: string; title: string; thumbnail: string; description: string; subscriberCount: number; viewCount: number; videoCount: number; publishedAt: string; uploadsPlaylistId: string }; videos: Video[] };

    if (!channel || !videos || videos.length === 0) {
      return NextResponse.json({ error: "channel과 videos가 필요합니다." }, { status: 400 });
    }

    // Collect comments for each video
    const allCommentsByVideo: Map<string, Comment[]> = new Map();
    for (const video of videos) {
      if (video.commentsDisabled) {
        allCommentsByVideo.set(video.id, []);
        continue;
      }
      try {
        const comments = await getComments(video.id, 100);
        allCommentsByVideo.set(video.id, comments);
      } catch {
        allCommentsByVideo.set(video.id, []);
      }
    }

    // Classify all comments together
    const allComments: Comment[] = [];
    for (const comments of allCommentsByVideo.values()) {
      allComments.push(...comments);
    }

    const classifiedAll = await classifyComments(allComments);

    // Map classified back to videos
    const classifiedMap = new Map<string, Comment>();
    for (const c of classifiedAll) {
      classifiedMap.set(c.id, c);
    }

    // Compute per-video analysis
    const videoAnalyses = videos.map((video) => {
      const rawComments = allCommentsByVideo.get(video.id) || [];
      const classified = rawComments.map((c) => classifiedMap.get(c.id) || c);
      return computeVideoAnalysis(video, classified);
    });

    // Generate channel insight
    const sampleComments = classifiedAll
      .filter((c) => !c.isSpam && c.text.length > 10)
      .slice(0, 50);
    const channelInsight = await generateInsight(videoAnalyses, sampleComments);

    const overallSentiment = mergeSentiments(videoAnalyses);
    const overallTopics = mergeTopics(videoAnalyses);
    const totalComments = videoAnalyses.reduce((s, v) => s + v.totalComments, 0);
    const averageEngagementRate =
      videoAnalyses.reduce((s, v) => s + v.engagementRate, 0) / videoAnalyses.length;

    const result: AnalysisResult = {
      channel,
      videos,
      videoAnalyses,
      channelInsight,
      totalComments,
      overallSentiment,
      overallTopics,
      averageEngagementRate,
    };

    return NextResponse.json(result);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "알 수 없는 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
