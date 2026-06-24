interface Props {
  title: string;
  value: string;
  subtitle?: string;
  color?: "red" | "green" | "blue" | "purple" | "orange";
  icon?: React.ReactNode;
}

const colorMap = {
  red: "bg-red-50 border-red-100 text-red-600",
  green: "bg-green-50 border-green-100 text-green-600",
  blue: "bg-blue-50 border-blue-100 text-blue-600",
  purple: "bg-purple-50 border-purple-100 text-purple-600",
  orange: "bg-orange-50 border-orange-100 text-orange-600",
};

export default function MetricCard({
  title,
  value,
  subtitle,
  color = "blue",
  icon,
}: Props) {
  return (
    <div
      className={`p-5 rounded-2xl border ${colorMap[color]} flex items-start gap-4`}
      data-testid="metric-card"
    >
      {icon && (
        <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0 shadow-sm">
          {icon}
        </div>
      )}
      <div>
        <p className="text-xs font-medium uppercase tracking-wide opacity-70">{title}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
        {subtitle && <p className="mt-0.5 text-xs opacity-60">{subtitle}</p>}
      </div>
    </div>
  );
}
