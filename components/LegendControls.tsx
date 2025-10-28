
import React from 'react';

interface LegendControlsProps {
    boatNames: string[];
    colors: Record<string, string>;
    onColorChange: (boatName: string, color: string) => void;
}

const LegendControls: React.FC<LegendControlsProps> = ({ boatNames, colors, onColorChange }) => {
    if (boatNames.length === 0) {
        return <p className="text-sm text-cool-gray-400">No racers to display.</p>;
    }
    
    return (
        <ul className="space-y-3">
            {boatNames.map((name) => (
                <li key={name} className="flex items-center justify-between">
                    <span className="text-cool-gray-200">{name}</span>
                    <label htmlFor={`${name}-color-picker`} className="relative w-8 h-8 cursor-pointer">
                        <input
                            id={`${name}-color-picker`}
                            type="color"
                            value={colors[name] || '#ffffff'}
                            onChange={(e) => onColorChange(name, e.target.value)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <span
                            className="absolute inset-0 w-full h-full rounded-md border-2 border-cool-gray-600"
                            style={{ backgroundColor: colors[name] || '#ffffff' }}
                        ></span>
                    </label>
                </li>
            ))}
        </ul>
    );
};

export default LegendControls;
