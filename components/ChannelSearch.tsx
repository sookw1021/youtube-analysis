"use client";

import { useState } from "react";
import { Channel } from "@/types";

interface Props {
  onSelect: (channel: Channel) => void;
}

export default function ChannelSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setChannels([]);

    try {
      const res = await fetch(
        `/api/channel?q=${encodeURIComponent(query.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "검색에 실패했습니다.");
        return;
      }
      if (data.channels.length === 1) {
        onSelect(data.channels[0]);
      } else {
        setChannels(data.channels);
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="채널 URL, @핸들, 또는 채널명 입력"
          className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-800 placeholder-gray-400"
          data-testid="channel-search-input"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          data-testid="channel-search-button"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              검색 중
            </span>
          ) : "검색"}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm" data-testid="search-error">
          {error}
        </div>
      )}

      {channels.length > 1 && (
        <div className="mt-4 space-y-3" data-testid="channel-candidates">
          <p className="text-sm text-gray-500 font-medium">검색 결과 {channels.length}개 — 채널을 선택하세요</p>
          {channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => onSelect(ch)}
              className="w-full flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:border-red-400 hover:shadow-md transition-all text-left"
            >
              {ch.thumbnail && (
                <img
                  src={ch.thumbnail}
                  alt={ch.title}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{ch.title}</p>
                <p className="text-sm text-gray-500">
                  구독자 {ch.subscriberCount < 0 ? "비공개" : ch.subscriberCount.toLocaleString()}명
                </p>
              </div>
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
