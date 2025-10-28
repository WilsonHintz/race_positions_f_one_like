
import React from 'react';
import { PlayIcon, PauseIcon, ResetIcon } from './icons';

interface ControlsProps {
    isPlaying: boolean;
    animationProgress: number;
    totalDays: number;
    speed: number;
    onPlayPause: () => void;
    onReset: () => void;
    onDayChange: (day: number) => void;
    onSpeedChange: (speed: number) => void;
}

const Controls: React.FC<ControlsProps> = ({
    isPlaying,
    animationProgress,
    totalDays,
    speed,
    onPlayPause,
    onReset,
    onDayChange,
    onSpeedChange,
}) => {
    const isFinished = animationProgress >= totalDays && totalDays > 0;
    const currentDayForDisplay = Math.floor(animationProgress);

    return (
        <div className="space-y-5">
            <div className="flex items-center space-x-4">
                <button
                    onClick={onPlayPause}
                    disabled={totalDays === 0}
                    className="flex items-center justify-center w-14 h-14 bg-blue-600 hover:bg-blue-700 disabled:bg-cool-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-full transition-transform transform active:scale-95 shadow-lg"
                    aria-label={isPlaying ? "Pause" : "Play"}
                >
                    {isFinished ? <ResetIcon /> : (isPlaying ? <PauseIcon /> : <PlayIcon />)}
                </button>
                <button
                    onClick={onReset}
                    disabled={totalDays === 0}
                    className="flex items-center justify-center w-14 h-14 bg-cool-gray-600 hover:bg-cool-gray-700 disabled:bg-cool-gray-600/50 disabled:cursor-not-allowed text-white font-bold rounded-full transition-transform transform active:scale-95 shadow-lg"
                    aria-label="Reset"
                >
                    <ResetIcon />
                </button>
                <div className="flex-grow text-center">
                    <span className="text-4xl font-bold tracking-tighter text-white">{currentDayForDisplay}</span>
                    <span className="text-lg text-cool-gray-400"> / {totalDays} Days</span>
                </div>
            </div>

            <div className="space-y-2">
                <label htmlFor="day-slider" className="text-sm font-medium text-cool-gray-300">Timeline</label>
                <input
                    id="day-slider"
                    type="range"
                    min="0"
                    max={totalDays}
                    step="0.05"
                    value={animationProgress}
                    onChange={(e) => onDayChange(Number(e.target.value))}
                    disabled={totalDays === 0}
                    className="w-full h-2 bg-cool-gray-700 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed"
                />
            </div>

            <div className="space-y-2">
                <label htmlFor="speed-slider" className="text-sm font-medium text-cool-gray-300">
                    Speed: <span className="font-semibold text-white">{speed}x</span>
                </label>
                <input
                    id="speed-slider"
                    type="range"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={speed}
                    onChange={(e) => onSpeedChange(Number(e.target.value))}
                    className="w-full h-2 bg-cool-gray-700 rounded-lg appearance-none cursor-pointer"
                />
            </div>
        </div>
    );
};

export default Controls;
