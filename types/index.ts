export interface Channel {
  id: string;
  title: string;
  thumbnail: string;
  description: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  publishedAt: string;
  uploadsPlaylistId: string;
}

export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  commentsDisabled: boolean;
  durationSeconds: number;
  isShorts: boolean;
}

export interface Comment {
  id: string;
  videoId: string;
  author: string;
  text: string;
  likeCount: number;
  publishedAt: string;
  sentiment?: "positive" | "negative" | "neutral";
  topic?: string;
  isSpam?: boolean;
}

export interface VideoAnalysis {
  videoId: string;
  videoTitle: string;
  totalComments: number;
  sentimentBreakdown: { positive: number; negative: number; neutral: number };
  topicDistribution: { topic: string; count: number }[];
  spamRatio: number;
  representativeComments: Comment[];
  engagementRate: number;
  likeRate: number;
  commentRate: number;
}

export interface ChannelInsight {
  summary: string;
  topPraises: string[];
  topComplaints: string[];
  suggestions: string[];
}

export interface AnalysisResult {
  channel: Channel;
  videos: Video[];
  videoAnalyses: VideoAnalysis[];
  channelInsight: ChannelInsight;
  totalComments: number;
  overallSentiment: { positive: number; negative: number; neutral: number };
  overallTopics: { topic: string; count: number }[];
  averageEngagementRate: number;
}

export interface AnalysisProgress {
  stage: "collecting" | "classifying" | "summarizing" | "done";
  message: string;
  progress: number;
}
