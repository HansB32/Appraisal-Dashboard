/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

// -----------------------------
// Helpers
// -----------------------------
function formatValue(value: number | string, currency: boolean): string {
  if (!currency) return Number(value || 0).toLocaleString();
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value || 0));
}

function safeMax(values: number[]): number {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const m = Math.max(...values);
  return Number.isFinite(m) ? m : 0;
}

interface ChartDataPoint {
    label: string;
    value: number;
    color?: string;
    segment1?: number;
    segment2?: number;
}

// =============================
// Simple Bar Chart (Vertical)
// =============================
export const SimpleBarChart: React.FC<{ data: ChartDataPoint[], height?: number, currency?: boolean }> = ({ data = [], height = 250, currency = false }) => {
  if (!Array.isArray(data) || data.length === 0) {
    return <div className="empty-chart">No data available</div>;
  }

  const width = 1000;
  const padding = 60;

  const maxValRaw = safeMax(data.map((d) => Number(d?.value || 0)));
  const maxValue = (maxValRaw > 0 ? maxValRaw : 1) * 1.1;

  const slotWidth = (width - 2 * padding) / data.length;
  const barWidth = slotWidth * 0.6;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="financial-chart">
      {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
        const y = padding + pct * (height - 2 * padding);
        return (
          <line
            key={pct}
            x1={padding}
            y1={y}
            x2={width - padding}
            y2={y}
            stroke="var(--grid-line)"
            strokeWidth="1"
          />
        );
      })}

      {data.map((d, i) => {
        const v = Number(d?.value || 0);
        const x = padding + i * slotWidth + (slotWidth - barWidth) / 2;
        const barHeight = (v / maxValue) * (height - 2 * padding);
        const y = height - padding - barHeight;

        return (
          <g key={i} className="chart-bar-group">
            <rect x={x} y={y} width={barWidth} height={barHeight} fill={d?.color || "var(--accent)"} rx="4" className="chart-bar" />
            <text x={x + barWidth / 2} y={y - 10} textAnchor="middle" fill="var(--text-main)" fontSize="12" fontWeight="600">
              {formatValue(v, currency)}
            </text>
            <text x={x + barWidth / 2} y={height - 20} textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="500">
              {String(d?.label ?? "")}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// =============================
// Stacked Bar Chart
// =============================
export const StackedBarChart: React.FC<{ data: ChartDataPoint[], height?: number, labels?: string[] }> = ({ data = [], height = 250, labels = ["Segment 1", "Segment 2"] }) => {
  if (!Array.isArray(data) || data.length === 0) {
    return <div className="empty-chart">No data available</div>;
  }

  const width = 1000;
  const padding = 60;
  const totals = data.map((d) => Number(d?.segment1 || 0) + Number(d?.segment2 || 0));
  const maxValue = (safeMax(totals) || 1) * 1.1;
  const slotWidth = (width - 2 * padding) / data.length;
  const barWidth = slotWidth * 0.5;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="financial-chart">
      <g transform={`translate(${width - padding - 180}, 30)`}>
        <circle cx="0" cy="0" r="6" fill="var(--accent)" />
        <text x="15" y="4" fill="var(--text-secondary)" fontSize="12">{labels[0]}</text>
        <circle cx="90" cy="0" r="6" fill="var(--warning)" />
        <text x="105" y="4" fill="var(--text-secondary)" fontSize="12">{labels[1]}</text>
      </g>
      {data.map((d, i) => {
        const s1 = Number(d?.segment1 || 0);
        const s2 = Number(d?.segment2 || 0);
        const x = padding + i * slotWidth + (slotWidth - barWidth) / 2;
        const h1 = (s1 / maxValue) * (height - 2 * padding);
        const h2 = (s2 / maxValue) * (height - 2 * padding);
        const y1 = height - padding - h1;
        const y2 = y1 - h2;
        return (
          <g key={i}>
            <rect x={x} y={y1} width={barWidth} height={h1} fill="var(--accent)" opacity="0.9" rx="2" />
            <rect x={x} y={y2} width={barWidth} height={h2} fill="var(--warning)" opacity="0.9" rx="2" />
            <text x={x + barWidth / 2} y={height - 20} textAnchor="middle" fill="var(--text-secondary)" fontSize="12">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

// =============================
// Donut Chart
// =============================
export const DonutChart: React.FC<{ data: ChartDataPoint[], size?: number }> = ({ data = [], size = 200 }) => {
  if (!Array.isArray(data) || data.length === 0) {
    return <div className="empty-chart">No data available</div>;
  }

  const totalRaw = data.reduce((acc, cur) => acc + Number(cur?.value || 0), 0);
  const total = totalRaw > 0 ? totalRaw : 1;
  const center = size / 2;
  const radius = size / 2 - 20;
  const holeRadius = radius * 0.6;
  let cumulative = 0;

  function coordsForPercent(percent: number): [number, number] {
    const x = center + radius * Math.cos(2 * Math.PI * percent);
    const y = center + radius * Math.sin(2 * Math.PI * percent);
    return [x, y];
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        {data.map((slice, i) => {
          const value = Number(slice?.value || 0);
          if (value <= 0) return null;
          const start = cumulative;
          const sliceAngle = value / total;
          cumulative += sliceAngle;
          const [startX, startY] = coordsForPercent(start);
          const [endX, endY] = coordsForPercent(cumulative);
          const largeArcFlag = sliceAngle > 0.5 ? 1 : 0;
          const d = [`M ${center} ${center}`, `L ${startX} ${startY}`, `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`, "Z"].join(" ");
          return <path key={i} d={d} fill={slice?.color} stroke="var(--bg-card)" strokeWidth="2" />;
        })}
        <circle cx={center} cy={center} r={holeRadius} fill="var(--bg-card)" />
        <text x={center} y={center} textAnchor="middle" dy=".3em" fill="var(--text-main)" fontSize="20" fontWeight="bold">
          {totalRaw.toLocaleString()}
        </text>
      </svg>
      <div className="chart-legend">
        {data.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
            <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: d?.color, marginRight: "10px" }} />
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
