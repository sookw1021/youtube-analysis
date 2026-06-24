"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { VideoAnalysis } from "@/types";

interface Props {
  analyses: VideoAnalysis[];
}

export default function EngagementChart({ analyses }: Props) {
  const data = analyses.map((a) => ({
    name: a.videoTitle.length > 20 ? a.videoTitle.slice(0, 20) + "…" : a.videoTitle,
    참여율: parseFloat((a.engagementRate * 100).toFixed(3)),
    좋아요율: parseFloat((a.likeRate * 100).toFixed(3)),
    댓글율: parseFloat((a.commentRate * 100).toFixed(3)),
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 4, right: 20, left: 4, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11 }}
          angle={-30}
          textAnchor="end"
          interval={0}
        />
        <YAxis
          tick={{ fontSize: 11 }}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip formatter={(v) => [`${v}%`]} />
        <Legend wrapperStyle={{ paddingTop: 8 }} />
        <Bar dataKey="참여율" fill="#ef4444" radius={[3, 3, 0, 0]} />
        <Bar dataKey="좋아요율" fill="#f97316" radius={[3, 3, 0, 0]} />
        <Bar dataKey="댓글율" fill="#6366f1" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
