"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import ChannelHeader from "@/components/ChannelHeader";
import ChannelOverview from "@/components/ChannelOverview";
import VideoGrid from "@/components/VideoGrid";
import ProgressBar from "@/components/ProgressBar";
import { Channel, Video, AnalysisProgress } from "@/types";

export default function ChannelPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const videoSectionRef = useRef<HTMLDivElement>(null);

  const [channel, setChannel] = useState<Channel | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [loadingChannel, setLoadingChannel] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<"date" | "views" | "comments">("date");
  const [filter, setFilter] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState<AnalysisProgress>({
    stage: "collecting",
    message: "댓글 수집 중...",
    progress: 0,
  });
  const [error, setError] = useState("");

  // Load channel
  useEffect(() => {
    async function load() {
      setLoadingChannel(true);
      try {
        const res = await fetch(`/api/channel?id=${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "채널을 불러올 수 없습니다.");
          return;
        }
        setChannel(data.channels[0]);
      } catch {
        setError("네트워크 오류가 발생했습니다.");
      } finally {
        setLoadingChannel(false);
      }
    }
    load();
  }, [id]);

  // Load videos once channel is ready
  useEffect(() => {
    if (!channel) return;
    loadVideos(channel.uploadsPlaylistId, undefined, false);
  }, [channel]);

  const loadVideos = useCallback(
    async (playlistId: string, pageToken?: string, append = false) => {
      if (append) setLoadingMore(true);
      else setLoadingVideos(true);

      try {
        const params = new URLSearchParams({ playlistId });
        if (pageToken) params.set("pageToken", pageToken);
        const res = await fetch(`/api/videos?${params}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "영상 목록을 불러올 수 없습니다.");
          return;
        }
        setVideos((prev) => (append ? [...prev, ...data.videos] : data.videos));
        setNextPageToken(data.nextPageToken);
      } catch {
        setError("네트워크 오류가 발생했습니다.");
      } finally {
        setLoadingVideos(false);
        setLoadingMore(false);
      }
    },
    []
  );

  function handleToggle(videoId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  }

  function handleSelectAll() {
    setSelected(new Set(videos.filter((v) => !v.commentsDisabled).map((v) => v.id)));
  }

  function handleClearAll() {
    setSelected(new Set());
  }

  function scrollToVideoSection() {
    videoSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleAnalyze() {
    if (!channel || selected.size === 0) return;
    const selectedVideos = videos.filter((v) => selected.has(v.id));

    setAnalyzing(true);
    setProgress({ stage: "collecting", message: "댓글 수집 중...", progress: 10 });

    try {
      setProgress({ stage: "classifying", message: "AI 감성 분류 중...", progress: 40 });

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, videos: selectedVideos }),
      });

      setProgress({ stage: "summarizing", message: "인사이트 생성 중...", progress: 80 });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "분석에 실패했습니다.");
        setAnalyzing(false);
        return;
      }

      setProgress({ stage: "done", message: "분석 완료!", progress: 100 });

      sessionStorage.setItem("analysisResult", JSON.stringify(data));
      setTimeout(() => router.push("/dashboard"), 600);
    } catch {
      setError("분석 중 오류가 발생했습니다.");
      setAnalyzing(false);
    }
  }

  if (loadingChannel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <svg className="animate-spin w-10 h-10 text-red-500 mx-auto" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="text-gray-500">채널 정보 로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-5 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            처음으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* 뒤로가기 */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          채널 다시 검색
        </button>

        {/* ① 채널 헤더 */}
        {channel && <ChannelHeader channel={channel} />}

        {/* ② 채널 전체 분석 (YouTube API 데이터 기반, AI 불필요) */}
        {loadingVideos ? (
          <div className="space-y-4">
            {/* 스켈레톤 */}
            <div className="flex items-center gap-3">
              <div className="w-1 h-6 bg-red-500 rounded-full" />
              <div className="h-6 w-40 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-72 bg-gray-200 rounded-2xl animate-pulse" />
              <div className="h-72 bg-gray-200 rounded-2xl animate-pulse" />
            </div>
            <div className="h-48 bg-gray-200 rounded-2xl animate-pulse" />
          </div>
        ) : (
          <ChannelOverview channel={channel!} videos={videos} />
        )}

        {/* ③ 영상 선택 섹션으로 이동 CTA */}
        {!loadingVideos && videos.length > 0 && (
          <div className="flex justify-center">
            <button
              onClick={scrollToVideoSection}
              className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-red-500 text-red-600 rounded-2xl font-semibold hover:bg-red-50 transition-colors shadow-sm"
              data-testid="scroll-to-video-button"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              영상 선택해서 AI 댓글 분석하기
            </button>
          </div>
        )}

        {/* ④ 영상 선택 섹션 */}
        {!loadingVideos && (
          <div ref={videoSectionRef} className="scroll-mt-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1 h-6 bg-red-500 rounded-full" />
              <h2 className="text-xl font-bold text-gray-900">AI 댓글 분석할 영상 선택</h2>
              <span className="text-sm text-gray-400">분석할 영상을 체크하세요</span>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <VideoGrid
                videos={videos}
                selected={selected}
                onToggle={handleToggle}
                onSelectAll={handleSelectAll}
                onClearAll={handleClearAll}
                sortBy={sortBy}
                onSortChange={setSortBy}
                filter={filter}
                onFilterChange={setFilter}
              />

              {nextPageToken && (
                <div className="mt-6 text-center">
                  <button
                    onClick={() =>
                      loadVideos(channel!.uploadsPlaylistId, nextPageToken, true)
                    }
                    disabled={loadingMore}
                    className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  >
                    {loadingMore ? "로딩 중..." : "영상 더 보기"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ⑤ AI 분석 버튼 (sticky) */}
        {!loadingVideos && (
          <div className="sticky bottom-4 flex justify-center z-20">
            {analyzing ? (
              <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200 w-full max-w-md">
                <ProgressBar progress={progress} />
              </div>
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={selected.size === 0}
                className="px-10 py-4 bg-red-600 text-white rounded-2xl font-bold text-lg shadow-xl hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:shadow-2xl hover:-translate-y-0.5"
                data-testid="analyze-button"
              >
                {selected.size === 0
                  ? "영상을 선택하세요"
                  : `✨ ${selected.size}개 영상 AI 댓글 분석`}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
