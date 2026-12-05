import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  type TooltipContentProps,
} from 'recharts';

import styles from "./ManaValueChart.module.css";

export interface ManaCurveDatum {
    label: string;
    count: number;
}

export interface ManaValueChartProps {
    data: ManaCurveDatum[];
    height?: number;
    barColor?: string;
}

const ManaValueChart = ({ data, height = 175, barColor }: ManaValueChartProps) => {
    const isEmpty = data.every((d) => d.count === 0);

    if (isEmpty) {
        return (
            <div className={styles["chart-container"]} style={{ width: "100%", height, minHeight: 0 }}>
                <div className={styles["empty"]}>Import non-land cards to view mana curve</div>
            </div>
        );
    }

    // Relabel buckets as "0", "1", "2", ... up to the greatest CMC so the x-axis
    // shows equal-width category bars with ticks at every integer.
    const maxCMC = Math.max(1, ...data.map((d, i) => i));
    const labeledData = data.map((d, i) => ({ ...d, label: String(i) }));

    return (
        <div className={styles["chart-container"]} style={{ width: "100%", height, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={labeledData}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        height={22}
                    />
                    <YAxis
                        width={22}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                        domain={[0, (_max: number) => Math.max(4, Math.ceil(_max * 1.25))]}
                    />
                    <Tooltip
                        cursor={{ fill: "rgba(37, 99, 235, 0.06)" }}
                        contentStyle={{
                            border: "1px solid #e2e8f0",
                            borderRadius: 6,
                            fontSize: 12,
                            padding: "6px 8px",
                            background: "#ffffff",
                        }}
                        content={({ active, payload }: TooltipContentProps) => {
                            if (!active || payload.length === 0) return null;
                            const entry = payload[0];
                            return (
                                <div style={{ padding: "6px 8px", fontSize: 12, color: "#0f172a" }}>
                                    {String(entry.name)} MV: {String(entry.value)} cards
                                </div>
                            );
                        }}
                    />
                    <Bar
                        dataKey="count"
                        radius={[4, 4, 0, 0]}
                        fill={barColor ?? "#2563eb"}
                        maxBarSize={32}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default ManaValueChart;
