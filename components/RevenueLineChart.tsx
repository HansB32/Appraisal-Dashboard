
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';

interface RevenueLineChartProps {
    data: { label: string; revenue: number }[];
    maxRev: number;
}

const RevenueLineChart: React.FC<RevenueLineChartProps> = ({ data, maxRev }) => {
    const width = 1000;
    const height = 300;
    const padding = 60;
    
    const points = data.map((d, i) => {
        const x = padding + (i * (width - 2 * padding) / (data.length - 1));
        const y = (height - padding) - (d.revenue / (maxRev || 1) * (height - 2 * padding));
        return { x, y };
    });

    const linePath = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
    const areaPath = `${linePath} L ${points[points.length-1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
        <div className="revenue-line-chart-wrapper">
            <svg viewBox={`0 0 ${width} ${height}`} className="revenue-line-svg">
                <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>
                
                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map(pct => {
                    const y = padding + (pct * (height - 2 * padding));
                    return (
                        <line 
                            key={pct} 
                            x1={padding} y1={y} x2={width-padding} y2={y} 
                            stroke="var(--grid-line)" strokeWidth="1" 
                        />
                    );
                })}

                {/* Area and Line */}
                <path d={areaPath} fill="url(#areaGradient)" />
                <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" filter="url(#glow)" />

                {/* Data Points */}
                {points.map((p, i) => (
                    <g key={i} className="chart-data-point">
                        <circle cx={p.x} cy={p.y} r="6" fill="var(--bg-deep)" stroke="var(--accent)" strokeWidth="3" />
                        <text x={p.x} y={height - 20} textAnchor="middle" fill="var(--text-muted)" fontSize="12" fontWeight="500">
                            {data[i].label}
                        </text>
                        {data[i].revenue > 0 && (
                            <text x={p.x} y={p.y - 15} textAnchor="middle" fill="var(--text-main)" fontSize="10" fontWeight="700">
                                ${Math.round(data[i].revenue / 100) / 10}k
                            </text>
                        )}
                    </g>
                ))}
            </svg>
        </div>
    );
};

export default RevenueLineChart;
