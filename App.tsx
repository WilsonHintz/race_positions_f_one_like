
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { RaceDataPoint } from './types';
import RaceChart from './components/RaceChart';
import Controls from './components/Controls';
import DataTable from './components/DataTable';
import LegendControls from './components/LegendControls';

const DEFAULT_DATA = `Day,Red Racer[#F87171],Blue Streak[#60A5FA],Green Fin[#34D399],Yellow Sub[#FBBF24],Purple Haze[#A78BFA]
1,1,3,2,5,4
2,2,1,3,4,5
3,1,2,4,5,3
4,1,3,2,4,5
5,2,1,3,5,4
6,1,2,4,3,5
7,1,3,2,5,4
8,2,1,4,3,5
9,1,2,3,5,4
10,1,3,2,4,5`;

const COLORS = [
    '#34D399', '#60A5FA', '#FBBF24', '#F87171', '#A78BFA', '#2DD4BF', '#F472B6', '#818CF8'
];

const App: React.FC = () => {
    const [rawData, setRawData] = useState<string>(DEFAULT_DATA);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [animationProgress, setAnimationProgress] = useState<number>(0);
    const [speed, setSpeed] = useState<number>(2); // days per second
    const [colors, setColors] = useState<Record<string, string>>({});
    const [sidebarWidth, setSidebarWidth] = useState(450);
    const [mainHeight, setMainHeight] = useState(700);
    const [isSmallScreen, setIsSmallScreen] = useState(false);

    const animationFrameRef = useRef<number>();
    const lastFrameTimeRef = useRef<number>();
    const speedRef = useRef(speed);
    const isResizingRef = useRef(false);
    const isResizingVerticalRef = useRef(false);
    const verticalDragRef = useRef({ startY: 0, startHeight: 0 });
    speedRef.current = speed;

    const { data, boatNames, totalDays, maxPosition, parsedColors } = useMemo(() => {
        const lines = rawData.trim().split('\n');
        if (lines.length < 2) return { data: [], boatNames: [], totalDays: 0, maxPosition: 0, parsedColors: {} };

        const headerParts = lines[0].split(',').slice(1);
        const newBoatNames: string[] = [];
        const newParsedColors: Record<string, string> = {};
        const colorRegex = /^(.*?)\[(#[0-9a-fA-F]{6})\]$/;

        headerParts.forEach(part => {
            const match = part.trim().match(colorRegex);
            if (match) {
                const name = match[1].trim();
                const color = match[2];
                newBoatNames.push(name);
                newParsedColors[name] = color;
            } else {
                newBoatNames.push(part.trim());
            }
        });

        const parsedData: RaceDataPoint[] = [];
        let maxPos = 0;

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            const day = parseInt(values[0], 10);
            if (isNaN(day)) continue;

            const dataPoint: RaceDataPoint = { day };
            newBoatNames.forEach((boatName, index) => {
                const position = parseInt(values[index + 1], 10);
                if (!isNaN(position)) {
                    dataPoint[boatName] = position;
                    if (position > maxPos) maxPos = position;
                }
            });
            parsedData.push(dataPoint);
        }
        
        const finalTotalDays = parsedData.length > 0 ? Math.max(...parsedData.map(d => d.day)) : 0;

        return {
            data: parsedData,
            boatNames: newBoatNames,
            totalDays: finalTotalDays,
            maxPosition: maxPos > 0 ? maxPos : newBoatNames.length,
            parsedColors: newParsedColors,
        };
    }, [rawData]);

    useEffect(() => {
        const newColors: Record<string, string> = {};
        boatNames.forEach((name, index) => {
            newColors[name] = parsedColors[name] || COLORS[index % COLORS.length];
        });
        setColors(newColors);
    }, [boatNames, parsedColors]);

    const animationData = useMemo(() => {
        if (data.length === 0 || animationProgress <= 0) return [];
        
        const progress = animationProgress;
        if (progress < 1 && progress > 0) {
            return [];
        }

        const currentDayIndex = Math.floor(progress) - 1;
        if (currentDayIndex < 0) return [];

        const baseData = data.slice(0, currentDayIndex + 1);

        if (progress % 1 === 0 || progress >= totalDays) {
            return baseData;
        }

        const nextDayIndex = currentDayIndex + 1;
        if (nextDayIndex >= data.length) return baseData;
        
        const currentPoint = data[currentDayIndex];
        const nextPoint = data[nextDayIndex];
        const fraction = progress - Math.floor(progress);

        const interpolatedPoint: RaceDataPoint = { day: progress };
        boatNames.forEach(name => {
            const startPos = currentPoint[name];
            const endPos = nextPoint[name];
            if (typeof startPos === 'number' && typeof endPos === 'number') {
                interpolatedPoint[name] = startPos + (endPos - startPos) * fraction;
            } else {
                interpolatedPoint[name] = startPos;
            }
        });

        return [...baseData, interpolatedPoint];

    }, [data, boatNames, totalDays, animationProgress]);

    const handlePlayPause = useCallback(() => {
        if (animationProgress >= totalDays && totalDays > 0) {
            setAnimationProgress(0);
            setIsPlaying(true);
        } else {
            setIsPlaying(prev => !prev);
        }
    }, [animationProgress, totalDays]);

    const handleReset = useCallback(() => {
        setIsPlaying(false);
        setAnimationProgress(0);
    }, []);

    const handleDayChange = useCallback((newProgress: number) => {
        setIsPlaying(false);
        setAnimationProgress(newProgress);
    }, []);

    const handleSpeedChange = useCallback((newSpeed: number) => {
        setSpeed(newSpeed);
    }, []);

    const handleColorChange = useCallback((boatName: string, newColor: string) => {
        setColors(prevColors => ({
            ...prevColors,
            [boatName]: newColor,
        }));
    }, []);

    useEffect(() => {
        const checkScreenSize = () => {
            setIsSmallScreen(window.innerWidth < 1024);
        };
        window.addEventListener('resize', checkScreenSize);
        checkScreenSize();
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    useEffect(() => {
        if (isPlaying) {
            lastFrameTimeRef.current = window.performance.now();
            const animate = (timestamp: number) => {
                const deltaTime = timestamp - (lastFrameTimeRef.current ?? timestamp);
                lastFrameTimeRef.current = timestamp;

                setAnimationProgress(prev => {
                    const newProgress = prev + (deltaTime / 1000) * speedRef.current;
                    if (newProgress >= totalDays) {
                        setIsPlaying(false);
                        return totalDays > 0 ? totalDays : 0;
                    }
                    return newProgress;
                });
                animationFrameRef.current = requestAnimationFrame(animate);
            };
            animationFrameRef.current = requestAnimationFrame(animate);
        } else {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        }
        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isPlaying, totalDays]);
    
    useEffect(() => {
        setAnimationProgress(0);
        setIsPlaying(false);
    }, [rawData]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isResizingRef.current) return;
        const newWidth = Math.max(350, Math.min(window.innerWidth * 0.6, e.clientX));
        setSidebarWidth(newWidth);
    }, []);

    const handleMouseUp = useCallback(() => {
        isResizingRef.current = false;
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto';
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    }, [handleMouseMove]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        isResizingRef.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [handleMouseMove, handleMouseUp]);

    const handleMouseMoveVertical = useCallback((e: MouseEvent) => {
        if (!isResizingVerticalRef.current) return;
        const deltaY = e.clientY - verticalDragRef.current.startY;
        const newHeight = verticalDragRef.current.startHeight + deltaY;
        setMainHeight(Math.max(400, Math.min(window.innerHeight - 200, newHeight)));
    }, []);

    const handleMouseUpVertical = useCallback(() => {
        isResizingVerticalRef.current = false;
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto';
        document.removeEventListener('mousemove', handleMouseMoveVertical);
        document.removeEventListener('mouseup', handleMouseUpVertical);
    }, [handleMouseMoveVertical]);

    const handleMouseDownVertical = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        isResizingVerticalRef.current = true;
        verticalDragRef.current = {
            startY: e.clientY,
            startHeight: mainHeight,
        };
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
        document.addEventListener('mousemove', handleMouseMoveVertical);
        document.addEventListener('mouseup', handleMouseUpVertical);
    }, [mainHeight, handleMouseMoveVertical, handleMouseUpVertical]);

    return (
        <div className="h-screen bg-cool-gray-900 text-cool-gray-100 p-4 sm:p-6 lg:p-8 flex flex-col overflow-hidden">
            <div className="max-w-full mx-auto flex-shrink-0">
                <header className="mb-8 text-center">
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                        Race positions
                    </h1>
                    <p className="mt-2 text-lg text-cool-gray-400">
                        Visualize position changes over time, just like in Formula 1.
                    </p>
                </header>
            </div>

            <div className="flex-grow flex flex-col min-h-0">
                <div 
                    className="flex flex-col"
                    style={{ height: `${mainHeight}px` }}
                >
                    <main className="flex-grow flex flex-col lg:flex-row gap-8 max-w-full mx-auto w-full min-h-0">
                        <div 
                            className="flex-shrink-0 flex flex-col gap-6 w-full lg:w-auto overflow-y-auto" 
                            style={{ width: isSmallScreen ? 'auto' : `${sidebarWidth}px` }}
                        >
                            <div className="bg-cool-gray-800 p-6 rounded-lg shadow-lg">
                                <h2 className="text-xl font-semibold mb-3 text-white">Data Input</h2>
                                <p className="text-sm text-cool-gray-400 mb-4">
                                    Paste your CSV data below. The first line should be headers. You can optionally specify a color for each racer in the header, e.g., <strong>Racer Name[#RRGGBB]</strong>.
                                </p>
                                <textarea
                                    value={rawData}
                                    onChange={(e) => setRawData(e.target.value)}
                                    className="w-full h-48 p-3 bg-cool-gray-900 border border-cool-gray-700 rounded-md text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                    placeholder="Day,Red Racer[#FF0000],Blue Streak..."
                                />
                            </div>
                            <div className="bg-cool-gray-800 p-6 rounded-lg shadow-lg">
                                <h2 className="text-xl font-semibold mb-4 text-white">Controls</h2>
                                <Controls
                                    isPlaying={isPlaying}
                                    animationProgress={animationProgress}
                                    totalDays={totalDays}
                                    speed={speed}
                                    onPlayPause={handlePlayPause}
                                    onReset={handleReset}
                                    onDayChange={handleDayChange}
                                    onSpeedChange={handleSpeedChange}
                                />
                            </div>
                            <div className="bg-cool-gray-800 p-6 rounded-lg shadow-lg">
                                <h2 className="text-xl font-semibold mb-4 text-white">Legend & Colors</h2>
                                <LegendControls 
                                    boatNames={boatNames}
                                    colors={colors}
                                    onColorChange={handleColorChange}
                                />
                            </div>
                            <div className="bg-cool-gray-800 p-4 rounded-lg shadow-lg max-h-96 overflow-auto">
                                <h2 className="text-xl font-semibold mb-4 text-white px-2">Live Data</h2>
                                <DataTable data={data} boatNames={boatNames} currentDay={Math.ceil(animationProgress)} colors={colors} />
                            </div>
                        </div>

                        <div 
                            onMouseDown={handleMouseDown}
                            className="hidden lg:flex w-3 cursor-col-resize bg-transparent hover:bg-blue-600/30 transition-colors rounded-full flex-shrink-0 items-center justify-center group"
                            aria-label="Resize panels"
                        >
                             <div className="w-1.5 h-12 bg-cool-gray-700 rounded-full group-hover:bg-blue-500 transition-colors"></div>
                        </div>
                        
                        <div className="flex-1 min-w-0 bg-cool-gray-800 p-6 rounded-lg shadow-lg flex flex-col justify-center items-center">
                            {data.length > 0 ? (
                                    <RaceChart
                                    data={animationData}
                                    boatNames={boatNames}
                                    totalDays={totalDays}
                                    maxPosition={maxPosition}
                                    colors={colors}
                                />
                            ) : (
                                <div className="text-center text-cool-gray-400">
                                    <h3 className="text-2xl font-semibold">No Data to Display</h3>
                                    <p className="mt-2">Please provide data in the correct format to start the visualization.</p>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
                 <div 
                    onMouseDown={handleMouseDownVertical}
                    className="w-full h-3 cursor-row-resize bg-transparent hover:bg-blue-600/30 transition-colors rounded-full mt-2 flex items-center justify-center group"
                    aria-label="Resize viewer height"
                >
                     <div className="h-1.5 w-16 bg-cool-gray-700 rounded-full group-hover:bg-blue-500 transition-colors"></div>
                </div>
            </div>
        </div>
    );
};

export default App;
