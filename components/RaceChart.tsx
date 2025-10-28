
import React, { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Label,
} from 'recharts';
import { RaceDataPoint } from '../types';

interface RaceChartProps {
    data: RaceDataPoint[];
    boatNames: string[];
    totalDays: number;
    maxPosition: number;
    colors: Record<string, string>;
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const sortedPayload = [...payload].sort((a, b) => a.value - b.value);
        return (
            <div className="bg-cool-gray-700 p-4 border border-cool-gray-600 rounded-lg shadow-xl">
                <p className="font-bold text-cool-gray-100 mb-2">{`Day ${Number(label).toFixed(2)}`}</p>
                <ul className="space-y-1">
                    {sortedPayload.map((entry, index) => (
                        <li key={`item-${index}`} style={{ color: entry.color }} className="text-sm font-medium">
                            <span>{`${Math.round(Number(entry.value))}. ${entry.name}`}</span>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    return null;
};

const EndOfLineLabel: React.FC<any> = ({ x, y, index, dataLength, boatName, color }) => {
    // Only render the label for the last data point
    if (index !== dataLength - 1 || dataLength === 0) {
        return null;
    }

    return (
        <text 
            x={x} 
            y={y} 
            dx={8} 
            dy={5} 
            fill={color}
            fontSize={14}
            fontWeight="bold"
            textAnchor="start"
            style={{
                paintOrder: 'stroke',
                stroke: '#1F2937', // Corresponds to bg-cool-gray-800
                strokeWidth: '3px',
                strokeLinejoin: 'round',
            }}
        >
            {boatName}
        </text>
    );
};

const RaceChart: React.FC<RaceChartProps> = ({ data, boatNames, totalDays, maxPosition, colors }) => {
    const yAxisTicks = useMemo(() => {
        return Array.from({ length: maxPosition }, (_, i) => i + 1);
    }, [maxPosition]);

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                data={data}
                margin={{
                    top: 20,
                    right: 120,
                    left: 0,
                    bottom: 20,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
                <XAxis
                    dataKey="day"
                    type="number"
                    domain={[1, totalDays > 1 ? totalDays : 2]}
                    tick={{ fill: '#D1D5DB', fontSize: 12 }}
                    axisLine={{ stroke: '#6B7280' }}
                    tickLine={{ stroke: '#6B7280' }}
                >
                    <Label value="Day" offset={-15} position="insideBottom" fill="#D1D5DB" />
                </XAxis>
                <YAxis
                    reversed={true}
                    domain={[1, maxPosition]}
                    ticks={yAxisTicks}
                    tick={{ fill: '#D1D5DB', fontSize: 12 }}
                    axisLine={{ stroke: '#6B7280' }}
                    tickLine={{ stroke: '#6B7280' }}
                    allowDecimals={false}
                >
                     <Label value="Position" angle={-90} position="insideLeft" style={{ textAnchor: 'middle', fill: '#D1D5DB' }} />
                </YAxis>
                <Tooltip content={<CustomTooltip />} />
                {boatNames.map((name) => (
                    <Line
                        key={name}
                        type="monotone"
                        dataKey={name}
                        stroke={colors[name] || '#ffffff'}
                        strokeWidth={3}
                        dot={false}
                        isAnimationActive={false}
                        label={<EndOfLineLabel dataLength={data.length} boatName={name} color={colors[name] || '#ffffff'} />}
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default RaceChart;
