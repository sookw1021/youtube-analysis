"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChannelSearch from "@/components/ChannelSearch";
import { Channel } from "@/types";

export default function Home() {
  const router = useRouter();
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);

  function handleSelect(channel: Channel) {
    setSelectedChannel(channel);
    router.push(`/channel/${channel.id}`);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-20">
        {/* Logo / Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-black text-gray-900">YouTube 분석</h1>
              <p className="text-sm text-gray-500">채널·댓글 AI 인사이트 대시보드</p>
            </div>
          </div>
          <p className="text-gray-500 text-lg max-w-xl mx-auto leading-relaxed">
            채널을 검색하고 영상을 선택하면 댓글을 AI로 분석해
            <br />
            <strong className="text-gray-700">실행 가능한 인사이트</strong>를 시각화해드립니다.
          </p>
        </div>

        {/* Search */}
        <ChannelSearch onSelect={handleSelect} />

        {/* Features */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: "📊",
              title: "핵심 지표",
              desc: "조회수·좋아요율·참여율을 한눈에 파악",
            },
            {
              icon: "🤖",
              title: "AI 감성 분석",
              desc: "OpenAI로 긍/부정/주제 자동 분류",
            },
            {
              icon: "💡",
              title: "실행 인사이트",
              desc: "칭찬·불만·개선 제안 자동 도출",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm text-center"
            >
              <span className="text-4xl">{f.icon}</span>
              <h3 className="mt-3 font-bold text-gray-900">{f.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
