
import React from 'react';
import { RaceDataPoint } from '../types';

interface DataTableProps {
    data: RaceDataPoint[];
    boatNames: string[];
    currentDay: number;
    colors: Record<string, string>;
}

const DataTable: React.FC<DataTableProps> = ({ data, boatNames, currentDay, colors }) => {
    if (data.length === 0) {
        return <p className="text-cool-gray-400 p-4">No data available.</p>;
    }
    return (
        <table className="w-full text-sm text-left text-cool-gray-300">
            <thead className="text-xs text-cool-gray-300 uppercase bg-cool-gray-700 sticky top-0">
                <tr>
                    <th scope="col" className="px-4 py-3 rounded-tl-lg">Day</th>
                    {boatNames.map(name => (
                        <th key={name} scope="col" className="px-4 py-3">
                            <div className="flex items-center">
                                <span 
                                    className="w-3 h-3 rounded-full mr-2 inline-block" 
                                    style={{ backgroundColor: colors[name] || '#ffffff' }}
                                ></span>
                                {name}
                            </div>
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {data.map((row) => (
                    <tr
                        key={row.day}
                        className={`border-b border-cool-gray-700 transition-colors duration-300 ${row.day === currentDay ? 'bg-blue-600/30' : 'hover:bg-cool-gray-700/50'}`}
                    >
                        <td className="px-4 py-2 font-medium text-white">{row.day}</td>
                        {boatNames.map(name => (
                            <td key={`${name}-${row.day}`} className="px-4 py-2">{row[name] ?? 'N/A'}</td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default DataTable;
