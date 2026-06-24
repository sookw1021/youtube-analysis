"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Channel, Video } from "@/types";
import { formatNumber, formatPercent } from "@/lib/metrics";
import MetricCard from "@/components/MetricCard";
import ChannelAIAnalysis from "@/components/ChannelAIAnalysis";

const BarChart = dynamic(() => import("recharts").then((m) => m.BarChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then((m) => m.Bar), { ssr: false });
const XAxis = dynamic(() => import("recharts").then((m) => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then((m) => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then((m) => m.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then((m) => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then((m) => m.ResponsiveContainer), { ssr: false });

interface Props {
  channel: Channel;
  videos: Video[];
}

type Tab = "regular" | "shorts";

export default function ChannelOverview({ channel, videos }: Props) {
  const [tab, setTab] = useState<Tab>("regular");

  if (videos.length === 0) return null;

  const regularVideos = videos.filter((v) => !v.isShorts);
  const shortsVideos = videos.filter((v) => v.isShorts);

  return (
    <div className="space-y-6" data-testid="channel-overview">
      {/* 섹션 헤더 */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-6 bg-red-500 rounded-full" />
        <h2 className="text-xl font-bold text-gray-900">채널 전체 분석</h2>
        <span className="text-sm text-gray-400">
          일반·라이브 {regularVideos.length}개 · Shorts {shortsVideos.length}개
        </span>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-fit">
        <TabButton
          active={tab === "regular"}
          onClick={() => setTab("regular")}
          icon="🎬"
          label={`일반·라이브 (${regularVideos.length})`}
          testId="tab-regular"
        />
        <TabButton
          active={tab === "shorts"}
          onClick={() => setTab("shorts")}
          icon="⚡"
          label={`Shorts (${shortsVideos.length})`}
          testId="tab-shorts"
        />
      </div>

      {tab === "regular" && (
        <>
          <VideoSection
            videos={regularVideos}
            accentColor="#3b82f6"
            barColor="#3b82f6"
            engagementColor="#f97316"
            emptyMessage="일반 영상이 없습니다."
          />
          {/* AI 전체 분석 */}
          <AISectionDivider />
          <ChannelAIAnalysis channel={channel} videos={regularVideos} category="regular" />
        </>
      )}
      {tab === "shorts" && (
        <>
          <VideoSection
            videos={shortsVideos}
            accentColor="#ef4444"
            barColor="#ef4444"
            engagementColor="#a855f7"
            emptyMessage="Shorts 영상이 없습니다."
          />
          {/* AI 전체 분석 */}
          <AISectionDivider />
          <ChannelAIAnalysis channel={channel} videos={shortsVideos} category="shorts" />
        </>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  testId,
}: {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  testId: string;
}) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
        active
          ? "bg-white text-gray-900 shadow-sm"
          : "text-gray-500 hover:text-gray-700"
      }`}
    >
      <span>{icon}</span>
      {label}
    </button>
  );
}

function VideoSection({
  videos,
  accentColor,
  barColor,
  engagementColor,
  emptyMessage,
}: {
  videos: Video[];
  accentColor: string;
  barColor: string;
  engagementColor: string;
  emptyMessage: string;
}) {
  if (videos.length === 0) {
    return (
      <div className="py-12 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">
        {emptyMessage}
      </div>
    );
  }

  const totalViews = videos.reduce((s, v) => s + v.viewCount, 0);
  const totalLikes = videos.reduce((s, v) => s + v.likeCount, 0);
  const totalComments = videos.reduce((s, v) => s + v.commentCount, 0);
  const avgViews = totalViews / videos.length;
  const avgEngagement =
    videos.reduce(
      (s, v) => s + (v.viewCount > 0 ? (v.likeCount + v.commentCount) / v.viewCount : 0),
      0
    ) / videos.length;
  const avgLikeRate =
    videos.reduce((s, v) => s + (v.viewCount > 0 ? v.likeCount / v.viewCount : 0), 0) /
    videos.length;
  const avgCommentRate =
    videos.reduce((s, v) => s + (v.viewCount > 0 ? v.commentCount / v.viewCount : 0), 0) /
    videos.length;

  // 상위 10개
  const topByViews = [...videos]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10)
    .map((v) => ({
      name: v.title.length > 22 ? v.title.slice(0, 22) + "…" : v.title,
      조회수: v.viewCount,
    }));

  const topByEngagement = [...videos]
    .filter((v) => v.viewCount > 0)
    .sort(
      (a, b) =>
        (b.likeCount + b.commentCount) / b.viewCount -
        (a.likeCount + a.commentCount) / a.viewCount
    )
    .slice(0, 10)
    .map((v) => ({
      name: v.title.length > 22 ? v.title.slice(0, 22) + "…" : v.title,
      참여율: parseFloat(
        (((v.likeCount + v.commentCount) / v.viewCount) * 100).toFixed(3)
      ),
    }));

  // 월별 업로드
  const monthMap = new Map<string, number>();
  for (const v of videos) {
    const m = v.publishedAt.slice(0, 7);
    monthMap.set(m, (monthMap.get(m) || 0) + 1);
  }
  const uploadByMonth = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([month, count]) => ({ month: month.slice(2), 업로드: count }));

  return (
    <div className="space-y-6">
      {/* 지표 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="평균 조회수"
          value={formatNumber(Math.round(avgViews))}
          subtitle={`총 ${formatNumber(totalViews)} 조회`}
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          }
        />
        <MetricCard
          title="평균 참여율"
          value={formatPercent(avgEngagement)}
          subtitle="(좋아요+댓글)/조회수"
          color="orange"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <MetricCard
          title="평균 좋아요율"
          value={formatPercent(avgLikeRate)}
          subtitle={`총 ${formatNumber(totalLikes)} 좋아요`}
          color="red"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          }
        />
        <MetricCard
          title="평균 댓글율"
          value={formatPercent(avgCommentRate)}
          subtitle={`총 ${formatNumber(totalComments)} 댓글`}
          color="purple"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          }
        />
      </div>

      {/* 차트 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 조회수 Top 10 */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: barColor }} />
            조회수 TOP {topByViews.length}
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              layout="vertical"
              data={topByViews}
              margin={{ top: 2, right: 16, left: 4, bottom: 2 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => formatNumber(v)} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [formatNumber(Number(v)), "조회수"]} />
              <Bar dataKey="조회수" fill={barColor} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 참여율 Top 10 */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: engagementColor }} />
            참여율 TOP {topByEngagement.length}
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              layout="vertical"
              data={topByEngagement}
              margin={{ top: 2, right: 16, left: 4, bottom: 2 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [`${v}%`, "참여율"]} />
              <Bar dataKey="참여율" fill={engagementColor} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 월별 업로드 빈도 */}
      {uploadByMonth.length >= 2 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            최근 12개월 업로드 빈도
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={uploadByMonth}
              margin={{ top: 2, right: 16, left: 4, bottom: 2 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} tickFormatter={(v) => `${v}개`} />
              <Tooltip formatter={(v) => [`${v}개`, "업로드 수"]} />
              <Bar dataKey="업로드" fill={accentColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

function AISectionDivider() {
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="flex-1 h-px bg-gray-200" />
      <div className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-full">
        <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <span className="text-xs font-semibold text-amber-700">AI 전체 채널 분석</span>
      </div>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}
