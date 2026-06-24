"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Channel, Video, AnalysisResult } from "@/types";
import { formatPercent } from "@/lib/metrics";
import InsightSummary from "@/components/InsightSummary";
import CommentList from "@/components/CommentList";

const PieChart = dynamic(() => import("recharts").then((m) => m.PieChart), { ssr: false });
const Pie = dynamic(() => import("recharts").then((m) => m.Pie), { ssr: false });
const Cell = dynamic(() => import("recharts").then((m) => m.Cell), { ssr: false });
const BarChart = dynamic(() => import("recharts").then((m) => m.BarChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then((m) => m.Bar), { ssr: false });
const XAxis = dynamic(() => import("recharts").then((m) => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then((m) => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then((m) => m.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then((m) => m.Tooltip), { ssr: false });
const Legend = dynamic(() => import("recharts").then((m) => m.Legend), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then((m) => m.ResponsiveContainer), { ssr: false });

const SENTIMENT_COLORS = { positive: "#22c55e", negative: "#ef4444", neutral: "#94a3b8" };
const TOPIC_COLORS = ["#ef4444","#f97316","#eab308","#22c55e","#06b6d4","#6366f1","#a855f7","#ec4899","#14b8a6","#f43f5e"];

interface Props {
  channel: Channel;
  videos: Video[];
  /** "regular" = 일반·라이브, "shorts" = Shorts */
  category: "regular" | "shorts";
}

type Stage = "idle" | "loading" | "done" | "error";

const AUTO_PICK = 5; // 자동 선택 영상 수

export default function ChannelAIAnalysis({ channel, videos, category }: Props) {
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [progressMsg, setProgressMsg] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [activeSection, setActiveSection] = useState<"sentiment" | "topics" | "insight" | "comments">("sentiment");

  // 해당 카테고리에서 조회수 상위 N개 자동 선택 (댓글 활성화된 것만)
  const candidates = videos
    .filter((v) => !v.commentsDisabled)
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, AUTO_PICK);

  async function runAnalysis() {
    if (candidates.length === 0) return;
    setStage("loading");
    setProgressMsg("댓글 수집 중...");
    setProgressPct(15);

    try {
      // 약간의 딜레이로 UI 반응성 확보
      await new Promise((r) => setTimeout(r, 300));
      setProgressMsg("AI 감성 분류 중...");
      setProgressPct(45);

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, videos: candidates }),
      });

      setProgressMsg("인사이트 생성 중...");
      setProgressPct(85);

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "분석 실패");
        setStage("error");
        return;
      }

      setProgressPct(100);
      await new Promise((r) => setTimeout(r, 400));
      setResult(data as AnalysisResult);
      setStage("done");
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다.");
      setStage("error");
    }
  }

  const categoryLabel = category === "regular" ? "일반·라이브" : "Shorts";
  const accentColor = category === "regular" ? "red" : "purple";
  const accentHex = category === "regular" ? "#ef4444" : "#a855f7";

  // ── idle ──────────────────────────────────────────────────────────────
  if (stage === "idle") {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center space-y-5">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-3xl border border-gray-100">
            ✨
          </div>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">AI {categoryLabel} 채널 분석</h3>
          <p className="mt-1 text-sm text-gray-500">
            조회수 상위 <strong>{candidates.length}개</strong> 영상의 댓글을 AI로 분석해
            <br />감성·주제·인사이트를 자동으로 도출합니다.
          </p>
        </div>

        {/* 자동 선택 영상 미리보기 */}
        {candidates.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {candidates.map((v) => (
              <div
                key={v.id}
                className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-xl border border-gray-200 text-xs text-gray-600 shadow-sm"
              >
                {v.thumbnail && (
                  <img src={v.thumbnail} alt="" className="w-6 h-4 object-cover rounded" />
                )}
                <span className="max-w-[120px] truncate">{v.title}</span>
              </div>
            ))}
          </div>
        )}

        {candidates.length === 0 ? (
          <p className="text-sm text-gray-400">댓글이 활성화된 영상이 없습니다.</p>
        ) : (
          <button
            onClick={runAnalysis}
            className={`inline-flex items-center gap-2 px-8 py-3 rounded-2xl font-bold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all ${
              accentColor === "red" ? "bg-red-600 hover:bg-red-700" : "bg-purple-600 hover:bg-purple-700"
            }`}
            data-testid="ai-channel-analyze-button"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI 전체 분석 시작
          </button>
        )}
      </div>
    );
  }

  // ── loading ───────────────────────────────────────────────────────────
  if (stage === "loading") {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center space-y-5">
        <div className="flex justify-center">
          <svg className="animate-spin w-10 h-10" style={{ color: accentHex }} viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-700">{progressMsg}</p>
        <div className="max-w-sm mx-auto space-y-1">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%`, backgroundColor: accentHex }}
            />
          </div>
          <p className="text-xs text-right text-gray-400">{progressPct}%</p>
        </div>
      </div>
    );
  }

  // ── error ─────────────────────────────────────────────────────────────
  if (stage === "error") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-4">
        <p className="text-red-700 font-medium">{errorMsg}</p>
        <button
          onClick={() => { setStage("idle"); setErrorMsg(""); }}
          className="px-5 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 text-sm"
        >
          다시 시도
        </button>
      </div>
    );
  }

  // ── done ──────────────────────────────────────────────────────────────
  if (!result) return null;

  const { overallSentiment, overallTopics, channelInsight, videoAnalyses } = result;
  const total = overallSentiment.positive + overallSentiment.negative + overallSentiment.neutral;
  const positiveRate = total > 0 ? overallSentiment.positive / total : 0;
  const nps = total > 0 ? ((overallSentiment.positive - overallSentiment.negative) / total) * 100 : 0;

  const sentimentPie = [
    { name: "긍정", value: overallSentiment.positive, color: SENTIMENT_COLORS.positive },
    { name: "부정", value: overallSentiment.negative, color: SENTIMENT_COLORS.negative },
    { name: "중립", value: overallSentiment.neutral, color: SENTIMENT_COLORS.neutral },
  ].filter((d) => d.value > 0);

  const topTopics = overallTopics.slice(0, 10).map((t, i) => ({
    ...t,
    color: TOPIC_COLORS[i % TOPIC_COLORS.length],
  }));

  const allRepComments = videoAnalyses.flatMap((a) => a.representativeComments);

  const sections = [
    { id: "sentiment" as const, label: "감성 분포" },
    { id: "topics" as const, label: "주제 분포" },
    { id: "insight" as const, label: "AI 인사이트" },
    { id: "comments" as const, label: "대표 댓글" },
  ];

  return (
    <div className="space-y-5" data-testid="ai-channel-analysis-result">
      {/* 결과 헤더 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">✨</span>
          <div>
            <p className="font-bold text-gray-900">AI {categoryLabel} 채널 분석 완료</p>
            <p className="text-xs text-gray-500">
              상위 {candidates.length}개 영상 · 총 {result.totalComments.toLocaleString()}개 댓글 분석
            </p>
          </div>
        </div>
        <button
          onClick={() => { setStage("idle"); setResult(null); }}
          className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 px-3 py-1.5 rounded-xl transition-colors"
        >
          초기화
        </button>
      </div>

      {/* 요약 지표 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
          <p className="text-xs text-green-600 font-medium">긍정 비율</p>
          <p className="mt-1 text-2xl font-black text-green-700">{formatPercent(positiveRate)}</p>
        </div>
        <div className={`rounded-2xl p-4 text-center border ${nps >= 0 ? "bg-blue-50 border-blue-100" : "bg-red-50 border-red-100"}`}>
          <p className={`text-xs font-medium ${nps >= 0 ? "text-blue-600" : "text-red-600"}`}>NPS 지수</p>
          <p className={`mt-1 text-2xl font-black ${nps >= 0 ? "text-blue-700" : "text-red-700"}`}>
            {nps >= 0 ? "+" : ""}{nps.toFixed(1)}
          </p>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
          <p className="text-xs text-gray-500 font-medium">총 댓글</p>
          <p className="mt-1 text-2xl font-black text-gray-800">{result.totalComments.toLocaleString()}</p>
        </div>
      </div>

      {/* 내부 탭 */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-full overflow-x-auto">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeSection === s.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* 섹션별 내용 */}
      {activeSection === "sentiment" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {total > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={sentimentPie} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
                    {sentimentPie.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}개 (${((Number(v) / total) * 100).toFixed(1)}%)`, ""]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-1 text-sm text-gray-600">
                <span>긍정률 <strong className="text-green-600">{formatPercent(positiveRate)}</strong></span>
                <span>NPS <strong className={nps >= 0 ? "text-blue-600" : "text-red-500"}>{nps >= 0 ? "+" : ""}{nps.toFixed(1)}</strong></span>
              </div>
            </>
          ) : (
            <p className="text-center text-gray-400 py-8">데이터 없음</p>
          )}
        </div>
      )}

      {activeSection === "topics" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {topTopics.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart layout="vertical" data={topTopics} margin={{ top: 2, right: 20, left: 4, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="topic" width={100} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}개`, "댓글 수"]} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {topTopics.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-400 py-8">데이터 없음</p>
          )}
        </div>
      )}

      {activeSection === "insight" && (
        <InsightSummary insight={channelInsight} />
      )}

      {activeSection === "comments" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <CommentList comments={allRepComments} />
        </div>
      )}
    </div>
  );
}
