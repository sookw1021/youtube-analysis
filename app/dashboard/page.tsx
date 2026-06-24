"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import ChannelHeader from "@/components/ChannelHeader";
import MetricCard from "@/components/MetricCard";
import InsightSummary from "@/components/InsightSummary";
import CommentList from "@/components/CommentList";
import { AnalysisResult } from "@/types";
import { formatNumber, formatPercent } from "@/lib/metrics";

const SentimentChart = dynamic(() => import("@/components/SentimentChart"), { ssr: false });
const TopicChart = dynamic(() => import("@/components/TopicChart"), { ssr: false });
const EngagementChart = dynamic(() => import("@/components/EngagementChart"), { ssr: false });

export default function DashboardPage() {
  const router = useRouter();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "videos" | "comments">("overview");

  useEffect(() => {
    const stored = sessionStorage.getItem("analysisResult");
    if (!stored) {
      router.replace("/");
      return;
    }
    try {
      setResult(JSON.parse(stored));
    } catch {
      router.replace("/");
    }
  }, [router]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <svg className="animate-spin w-10 h-10 text-red-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      </div>
    );
  }

  const { channel, videos, videoAnalyses, channelInsight, totalComments, overallSentiment, overallTopics, averageEngagementRate } = result;
  const totalSentiment = overallSentiment.positive + overallSentiment.negative + overallSentiment.neutral;
  const positiveRate = totalSentiment > 0 ? overallSentiment.positive / totalSentiment : 0;

  // All representative comments
  const allRepComments = videoAnalyses.flatMap((a) => a.representativeComments);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Back */}
        <button
          onClick={() => router.push(`/channel/${channel.id}`)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          영상 선택으로 돌아가기
        </button>

        <ChannelHeader channel={channel} selectedCount={videos.length} />

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            title="총 댓글 수"
            value={totalComments.toLocaleString()}
            subtitle={`${videos.length}개 영상 기준`}
            color="blue"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            }
          />
          <MetricCard
            title="긍정 비율"
            value={formatPercent(positiveRate)}
            subtitle="전체 댓글 대비"
            color="green"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            }
          />
          <MetricCard
            title="평균 참여율"
            value={formatPercent(averageEngagementRate)}
            subtitle="(좋아요+댓글)/조회수"
            color="orange"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
          />
          <MetricCard
            title="스팸 비율"
            value={formatPercent(
              videoAnalyses.reduce((s, v) => s + v.spamRatio, 0) / videoAnalyses.length
            )}
            subtitle="AI 분류 기준"
            color="red"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            }
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-fit">
          {(["overview", "videos", "comments"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {{ overview: "전체 분석", videos: "영상별 비교", comments: "대표 댓글" }[tab]}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-4">감성 분포</h3>
                <SentimentChart data={overallSentiment} />
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-4">주제 빈도 (상위 10개)</h3>
                <TopicChart data={overallTopics} />
              </div>
            </div>

            {/* Insight */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-xl">✨</span> AI 인사이트
              </h3>
              <InsightSummary insight={channelInsight} />
            </div>
          </div>
        )}

        {activeTab === "videos" && (
          <div className="space-y-6">
            {/* Engagement comparison chart */}
            {videos.length > 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-4">영상 간 참여율 비교</h3>
                <EngagementChart analyses={videoAnalyses} />
              </div>
            )}

            {/* Per-video cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {videoAnalyses.map((va) => {
                const video = videos.find((v) => v.id === va.videoId);
                const total = va.sentimentBreakdown.positive + va.sentimentBreakdown.negative + va.sentimentBreakdown.neutral;
                const posRate = total > 0 ? va.sentimentBreakdown.positive / total : 0;
                return (
                  <div
                    key={va.videoId}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    data-testid={`video-analysis-${va.videoId}`}
                  >
                    {video?.thumbnail && (
                      <div className="aspect-video bg-gray-100">
                        <img
                          src={video.thumbnail}
                          alt={va.videoTitle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-4 space-y-3">
                      <p className="font-semibold text-gray-900 text-sm line-clamp-2">{va.videoTitle}</p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-gray-50 rounded-xl p-2">
                          <p className="text-xs text-gray-500">댓글</p>
                          <p className="font-bold text-gray-800">{formatNumber(va.totalComments)}</p>
                        </div>
                        <div className="bg-green-50 rounded-xl p-2">
                          <p className="text-xs text-gray-500">긍정률</p>
                          <p className="font-bold text-green-700">{formatPercent(posRate)}</p>
                        </div>
                        <div className="bg-orange-50 rounded-xl p-2">
                          <p className="text-xs text-gray-500">참여율</p>
                          <p className="font-bold text-orange-700">{formatPercent(va.engagementRate)}</p>
                        </div>
                      </div>
                      {/* Sentiment bar */}
                      {total > 0 && (
                        <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
                          <div className="bg-green-400" style={{ flex: va.sentimentBreakdown.positive }} />
                          <div className="bg-gray-300" style={{ flex: va.sentimentBreakdown.neutral }} />
                          <div className="bg-red-400" style={{ flex: va.sentimentBreakdown.negative }} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "comments" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4">대표 댓글 (카테고리별)</h3>
            <CommentList comments={allRepComments} />
          </div>
        )}
      </div>
    </main>
  );
}
