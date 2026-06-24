import { Comment, Video, VideoAnalysis } from "@/types";

export function computeVideoAnalysis(
  video: Video,
  comments: Comment[]
): VideoAnalysis {
  const classified = comments.filter((c) => c.sentiment);

  const sentimentBreakdown = {
    positive: classified.filter((c) => c.sentiment === "positive").length,
    negative: classified.filter((c) => c.sentiment === "negative").length,
    neutral: classified.filter((c) => c.sentiment === "neutral").length,
  };

  // Topic distribution
  const topicMap = new Map<string, number>();
  for (const c of classified) {
    if (c.topic) {
      topicMap.set(c.topic, (topicMap.get(c.topic) || 0) + 1);
    }
  }
  const topicDistribution = Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const spamCount = classified.filter((c) => c.isSpam).length;
  const spamRatio = classified.length > 0 ? spamCount / classified.length : 0;

  // Representative comments: top 2 per sentiment
  const representativeComments = [
    ...classified
      .filter((c) => c.sentiment === "positive" && !c.isSpam)
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, 2),
    ...classified
      .filter((c) => c.sentiment === "negative" && !c.isSpam)
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, 2),
  ];

  const views = video.viewCount || 1;
  const engagementRate = (video.likeCount + video.commentCount) / views;
  const likeRate = video.likeCount / views;
  const commentRate = video.commentCount / views;

  return {
    videoId: video.id,
    videoTitle: video.title,
    totalComments: comments.length,
    sentimentBreakdown,
    topicDistribution,
    spamRatio,
    representativeComments,
    engagementRate,
    likeRate,
    commentRate,
  };
}

export function mergeTopics(
  analyses: VideoAnalysis[]
): { topic: string; count: number }[] {
  const topicMap = new Map<string, number>();
  for (const a of analyses) {
    for (const t of a.topicDistribution) {
      topicMap.set(t.topic, (topicMap.get(t.topic) || 0) + t.count);
    }
  }
  return Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);
}

export function mergeSentiments(analyses: VideoAnalysis[]): {
  positive: number;
  negative: number;
  neutral: number;
} {
  return analyses.reduce(
    (acc, a) => ({
      positive: acc.positive + a.sentimentBreakdown.positive,
      negative: acc.negative + a.sentimentBreakdown.negative,
      neutral: acc.neutral + a.sentimentBreakdown.neutral,
    }),
    { positive: 0, negative: 0, neutral: 0 }
  );
}

export function formatNumber(n: number): string {
  if (n < 0) return "비공개";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(2)}%`;
}
