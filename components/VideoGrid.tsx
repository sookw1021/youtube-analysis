"use client";

import { Video } from "@/types";
import { formatNumber } from "@/lib/metrics";

interface Props {
  videos: Video[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  sortBy: "date" | "views" | "comments";
  onSortChange: (s: "date" | "views" | "comments") => void;
  filter: string;
  onFilterChange: (f: string) => void;
}

export default function VideoGrid({
  videos,
  selected,
  onToggle,
  onSelectAll,
  onClearAll,
  sortBy,
  onSortChange,
  filter,
  onFilterChange,
}: Props) {
  const filtered = videos.filter((v) =>
    v.title.toLowerCase().includes(filter.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "date")
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    if (sortBy === "views") return b.viewCount - a.viewCount;
    return b.commentCount - a.commentCount;
  });

  const allSelected = sorted.length > 0 && sorted.every((v) => selected.has(v.id));
  const totalSelectedComments = videos
    .filter((v) => selected.has(v.id))
    .reduce((s, v) => s + v.commentCount, 0);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          placeholder="영상 제목 검색..."
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          data-testid="video-filter-input"
        />
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as "date" | "views" | "comments")}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
          data-testid="sort-select"
        >
          <option value="date">최신순</option>
          <option value="views">조회수순</option>
          <option value="comments">댓글 많은 순</option>
        </select>
        <button
          onClick={allSelected ? onClearAll : onSelectAll}
          className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
          data-testid="select-all-button"
        >
          {allSelected ? "전체 해제" : "전체 선택"}
        </button>
      </div>

      {/* Selection summary */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl text-sm text-red-700">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            <strong>{selected.size}개</strong> 선택 — 예상 댓글 수:{" "}
            <strong>{totalSelectedComments.toLocaleString()}개</strong>
          </span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="video-grid">
        {sorted.map((video) => {
          const isSelected = selected.has(video.id);
          const disabled = video.commentsDisabled;
          return (
            <div
              key={video.id}
              onClick={() => !disabled && onToggle(video.id)}
              className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                disabled
                  ? "opacity-50 cursor-not-allowed border-gray-200 bg-gray-50"
                  : isSelected
                  ? "border-red-500 shadow-lg bg-white"
                  : "border-gray-200 hover:border-red-300 hover:shadow bg-white"
              }`}
              data-testid={`video-card-${video.id}`}
            >
              {/* Checkbox overlay */}
              <div className="absolute top-3 left-3 z-10">
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center border-2 ${
                    isSelected
                      ? "bg-red-600 border-red-600"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {isSelected && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>

              {/* Thumbnail */}
              <div className="relative aspect-video bg-gray-100">
                {video.thumbnail ? (
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.723v6.554a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                    </svg>
                  </div>
                )}
                {/* Shorts 배지 */}
                {video.isShorts && (
                  <div className="absolute top-2 right-2">
                    <span className="text-white text-xs font-bold bg-red-600 px-1.5 py-0.5 rounded">
                      Shorts
                    </span>
                  </div>
                )}
                {disabled && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white text-xs font-medium bg-black/60 px-2 py-1 rounded">
                      댓글 비활성
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">{video.title}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(video.publishedAt).toLocaleDateString("ko-KR")}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span>조회 {formatNumber(video.viewCount)}</span>
                  <span>좋아요 {formatNumber(video.likeCount)}</span>
                  <span>댓글 {formatNumber(video.commentCount)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <div className="py-12 text-center text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4v16M17 4v16M3 8h18M3 16h18" />
          </svg>
          <p>검색 결과가 없습니다.</p>
        </div>
      )}
    </div>
  );
}
