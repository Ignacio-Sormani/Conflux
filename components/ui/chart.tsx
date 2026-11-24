"use client";

import { cn } from "@/lib/utils";

export { ResponsiveContainer } from "recharts";
export { BarChart, Bar } from "recharts";
export { LineChart, Line } from "recharts";
export { PieChart, Pie, Cell } from "recharts";
export { AreaChart, Area } from "recharts";
export { XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export function ChartContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      {children}
    </div>
  );
}

interface ChartTooltipEntry {
  name?: string | number;
  value?: string | number | ReadonlyArray<string | number>;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<ChartTooltipEntry>;
  label?: string | number;
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-3 shadow-lg">
      <p className="mb-1 text-sm font-medium text-neutral-900">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="text-sm text-neutral-600">
          <span className="font-medium" style={{ color: entry.color }}>
            {entry.name}:
          </span>{" "}
          {entry.value}
        </p>
      ))}
    </div>
  );
}

export const chartColors = {
  primary: "hsl(204, 100%, 60%)",
  secondary: "hsl(267, 100%, 59%)",
  success: "hsl(142, 71%, 45%)",
  warning: "hsl(38, 92%, 50%)",
  danger: "hsl(0, 84%, 60%)",
  neutral: "hsl(0, 0%, 45%)",
  gradient: ["#33AEFF", "#8A2DFF"],
};
