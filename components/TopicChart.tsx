"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface Props {
  data: { topic: string; count: number }[];
}

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
  "#6366f1", "#a855f7", "#ec4899", "#14b8a6", "#f43f5e",
];

export default function TopicChart({ data }: Props) {
  const top = data.slice(0, 10);

  if (top.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
        데이터 없음
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        layout="vertical"
        data={top}
        margin={{ top: 4, right: 30, left: 4, bottom: 4 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis
          type="category"
          dataKey="topic"
          width={90}
          tick={{ fontSize: 12 }}
        />
        <Tooltip formatter={(value) => [`${value}개`, "댓글 수"]} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {top.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
