"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: { positive: number; negative: number; neutral: number };
}

const COLORS = {
  positive: "#22c55e",
  negative: "#ef4444",
  neutral: "#94a3b8",
};

const LABELS = {
  positive: "긍정",
  negative: "부정",
  neutral: "중립",
};

export default function SentimentChart({ data }: Props) {
  const total = data.positive + data.negative + data.neutral;
  const chartData = [
    { name: LABELS.positive, value: data.positive, color: COLORS.positive },
    { name: LABELS.negative, value: data.negative, color: COLORS.negative },
    { name: LABELS.neutral, value: data.neutral, color: COLORS.neutral },
  ].filter((d) => d.value > 0);

  if (total === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
        데이터 없음
      </div>
    );
  }

  const positiveRate = ((data.positive / total) * 100).toFixed(1);
  const nps = (
    ((data.positive - data.negative) / total) * 100
  ).toFixed(1);

  return (
    <div>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [
              `${value}개 (${((Number(value) / total) * 100).toFixed(1)}%)`,
              "",
            ]}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-6 mt-2 text-sm text-gray-600">
        <span>긍정률 <strong className="text-green-600">{positiveRate}%</strong></span>
        <span>NPS 지수 <strong className={parseFloat(nps) >= 0 ? "text-green-600" : "text-red-500"}>{parseFloat(nps) >= 0 ? "+" : ""}{nps}</strong></span>
      </div>
    </div>
  );
}
