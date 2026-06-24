"use client";

import { Channel } from "@/types";
import { formatNumber } from "@/lib/metrics";

interface Props {
  channel: Channel;
  selectedCount?: number;
}

export default function ChannelHeader({ channel, selectedCount }: Props) {
  return (
    <div className="flex items-start gap-5 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      {channel.thumbnail && (
        <img
          src={channel.thumbnail}
          alt={channel.title}
          className="w-20 h-20 rounded-full object-cover flex-shrink-0 shadow"
        />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-2xl font-bold text-gray-900">{channel.title}</h2>
          {selectedCount !== undefined && selectedCount > 0 && (
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
              {selectedCount}개 선택됨
            </span>
          )}
        </div>
        {channel.description && (
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">{channel.description}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <Stat
            label="구독자"
            value={
              channel.subscriberCount < 0
                ? "비공개"
                : formatNumber(channel.subscriberCount)
            }
          />
          <Stat label="총 조회수" value={formatNumber(channel.viewCount)} />
          <Stat label="영상 수" value={formatNumber(channel.videoCount)} />
          <Stat
            label="개설일"
            value={new Date(channel.publishedAt).toLocaleDateString("ko-KR")}
          />
        </div>
        {channel.subscriberCount === -1 && (
          <p className="mt-2 text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-lg inline-block">
            구독자 수가 1,000 미만이거나 비공개 처리된 채널입니다.
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-gray-400 text-xs">{label}</span>
      <span className="font-semibold text-gray-800">{value}</span>
    </div>
  );
}
