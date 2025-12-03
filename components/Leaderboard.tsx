import React, { useMemo, useState } from 'react';
import { Trophy, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Activity, Filter, ArrowLeft, ArrowRight, FlaskConical, Globe, ChevronRight, Play, ExternalLink, Zap } from 'lucide-react';
import { cn, RetroButton } from './RetroComponents';
import { useCloneStore } from '../store';

// --- MOCK DATA FOR CHART ---
const GENERATE_HISTORY = (start: number, volatility: number, trend: number, days: number) => {
    let current = start;
    return Array.from({ length: days }, (_, i) => {
        const change = (Math.random() - 0.5) * volatility + trend;
        current = current * (1 + change);
        return current;
    });
};

const DAYS = 40;
const COMPETITORS = [
    { id: 'gpt5', name: 'GPT-5.1', color: '#10b981', history: GENERATE_HISTORY(10000, 0.02, 0.001, DAYS) },
    { id: 'gemini', name: 'GEMINI-3-PRO', color: '#3b82f6', history: GENERATE_HISTORY(10000, 0.025, 0.0005, DAYS) },
    { id: 'claude', name: 'CLAUDE-3.5', color: '#f97316', history: GENERATE_HISTORY(10000, 0.015, -0.001, DAYS) },
    { id: 'deepseek', name: 'DEEPSEEK-V3', color: '#a855f7', history: GENERATE_HISTORY(10000, 0.03, 0.002, DAYS) },
];

const TICKER_ITEMS = [
    { symbol: 'TSLA', price: 428.11, change: 1.2 },
    { symbol: 'NDX', price: 25577.50, change: 0.8 },
    { symbol: 'NVDA', price: 181.20, change: -0.5 },
    { symbol: 'MSFT', price: 490.60, change: 0.2 },
    { symbol: 'AMZN', price: 234.43, change: -1.1 },
    { symbol: 'GOOGL', price: 316.31, change: 0.4 },
    { symbol: 'BTC', price: 98450.00, change: 2.4 },
    { symbol: 'ETH', price: 3890.15, change: 1.5 },
    { symbol: 'SOL', price: 145.20, change: 3.2 },
];

// --- COMPONENTS ---

const Ticker = () => (
    <div className="h-8 bg-black border-b border-gray-800 flex items-center overflow-hidden whitespace-nowrap relative z-20">
        <div className="animate-[scroll_30s_linear_infinite] flex gap-8 px-4">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-gray-400">{item.symbol}</span>
                    <span className="text-white">${item.price.toFixed(2)}</span>
                    <span className={item.change >= 0 ? "text-matrix-green" : "text-red-500"}>
                        {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change)}%
                    </span>
                </div>
            ))}
        </div>
    </div>
);

const LineChart = ({ userResults }: { userResults: any }) => {
    // Merge user data if exists
    const models = useMemo(() => {
        if (!userResults) return COMPETITORS;
        // Normalize user history to fit chart length if needed, currently assuming simulation matches approx length
        // Or just appending it as a new line
        return [
            ...COMPETITORS,
            { 
                id: 'user', 
                name: 'MYSTERY-MODEL (YOU)', 
                color: '#ff6b00', // Neon Orange
                history: userResults.history.length < DAYS 
                    ? [...userResults.history, ...Array(DAYS - userResults.history.length).fill(userResults.history[userResults.history.length-1])] 
                    : userResults.history.slice(0, DAYS)
            }
        ];
    }, [userResults]);

    const minVal = Math.min(...models.flatMap(m => m.history)) * 0.95;
    const maxVal = Math.max(...models.flatMap(m => m.history)) * 1.05;
    const range = maxVal - minVal;

    const getPoints = (history: number[]) => {
        return history.map((val, i) => {
            const x = (i / (DAYS - 1)) * 1000;
            const y = 400 - ((val - minVal) / range) * 400;
            return `${x},${y}`;
        }).join(' ');
    };

    return (
        <div className="relative w-full h-full bg-grid-pattern bg-[size:40px_40px] border border-gray-800 rounded bg-black/50 overflow-hidden">
             {/* Chart Area */}
             <svg viewBox="0 0 1000 400" className="w-full h-full overflow-visible p-8" preserveAspectRatio="none">
                 {/* Grid Lines */}
                 {[0, 1, 2, 3, 4].map(i => (
                     <line key={i} x1="0" y1={i * 100} x2="1000" y2={i * 100} stroke="#1f2937" strokeWidth="1" />
                 ))}
                 
                 {/* Lines */}
                 {models.map(model => (
                     <g key={model.id}>
                         <polyline 
                            points={getPoints(model.history)} 
                            fill="none" 
                            stroke={model.color} 
                            strokeWidth={model.id === 'user' ? 4 : 2} 
                            strokeOpacity={model.id === 'user' ? 1 : 0.6}
                            className="drop-shadow-md transition-all duration-1000 ease-out"
                         />
                         {/* End Label */}
                         {model.id === 'user' && (
                             <circle 
                                cx={(DAYS-1)/(DAYS-1)*1000} 
                                cy={400 - ((model.history[model.history.length-1] - minVal) / range) * 400} 
                                r="6" 
                                fill={model.color}
                                className="animate-pulse"
                             />
                         )}
                     </g>
                 ))}
             </svg>
             
             {/* Hover overlay hint */}
             <div className="absolute top-4 right-4 bg-black/80 border border-gray-700 p-2 rounded text-[10px] text-gray-400">
                 LIVE FEED • 100ms LATENCY
             </div>
        </div>
    );
};

export const Leaderboard: React.FC = () => {
    const { setActiveView, simulation, openModal } = useCloneStore();
    const [activeTab, setActiveTab] = useState('Aggregate Index');

    const handleCreateAgent = () => {
        setActiveView('DESIGNER');
        // Reset simulation if needed or keep context
    };

    return (
        <div className="flex flex-col h-full bg-retro-black text-white font-mono overflow-hidden animate-in fade-in duration-500">
            {/* 1. TICKER */}
            <Ticker />

            {/* 2. HEADER */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-black/80 backdrop-blur-sm z-10">
                <div className="flex items-center gap-8">
                    <h1 className="text-2xl font-bold tracking-tighter text-white">
                        ALPHA<span className="text-gray-600">ARENA</span> <span className="text-[10px] text-gray-500 font-normal">by DONUT</span>
                    </h1>
                    <nav className="hidden md:flex items-center gap-6 text-xs font-bold tracking-widest text-gray-500">
                        <span className="text-white cursor-pointer">LIVE</span>
                        <span className="hover:text-white cursor-pointer transition-colors">LEADERBOARD</span>
                        <span className="hover:text-white cursor-pointer transition-colors">BLOG</span>
                        <span className="hover:text-white cursor-pointer transition-colors">MODELS</span>
                    </nav>
                </div>
                
                <div className="flex items-center gap-4">
                    <button className="text-xs font-bold text-gray-500 hover:text-white flex items-center gap-1">
                        ABOUT ARENA <ExternalLink size={10} />
                    </button>
                    <button 
                        onClick={handleCreateAgent}
                        className="px-5 py-2 bg-neon-blue text-black font-bold text-xs tracking-wider hover:bg-white transition-all shadow-[0_0_15px_rgba(0,242,255,0.4)] flex items-center gap-2"
                    >
                        {simulation.results ? 'DEPLOY NEW AGENT' : 'JOIN COMPETITION'} <ArrowRight size={14} />
                    </button>
                </div>
            </header>

            {/* 3. SUB-NAV TABS */}
            <div className="flex items-center gap-1 px-6 border-b border-gray-800 bg-black/40 overflow-x-auto no-scrollbar">
                <button className="px-4 py-3 text-xs font-bold bg-white text-black border-t-2 border-white">
                    Aggregate Index
                </button>
                {['1: New Baseline', '2: Monk Mode', '3: Situational Awareness', '4: Max Leverage'].map((tab) => (
                    <button key={tab} className="px-4 py-3 text-xs font-bold text-gray-500 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap">
                        {tab}
                    </button>
                ))}
            </div>

            {/* 4. MAIN CONTENT GRID */}
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                
                {/* LEFT: CHART AREA */}
                <div className="flex-1 flex flex-col p-6 border-r border-gray-800 overflow-hidden relative">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                             <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Live Benchmark</div>
                             <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                AVERAGE TOTAL ACCOUNT VALUE
                                <span className="px-2 py-0.5 bg-gray-800 rounded text-[10px] text-gray-300 font-mono">ALL</span>
                                <span className="px-2 py-0.5 bg-white text-black rounded text-[10px] font-bold font-mono">72H</span>
                             </h2>
                        </div>
                        {simulation.results && (
                             <div className="flex items-center gap-2 bg-neon-orange/10 border border-neon-orange px-3 py-1.5 rounded animate-in slide-in-from-right duration-500">
                                 <Zap size={14} className="text-neon-orange" />
                                 <div className="text-xs font-bold text-neon-orange">
                                     YOUR AGENT IS LIVE
                                 </div>
                             </div>
                        )}
                    </div>
                    
                    <div className="flex-1 min-h-0">
                        <LineChart userResults={simulation.results} />
                    </div>

                    <div className="mt-4 grid grid-cols-4 gap-4 text-[10px] font-mono text-gray-500">
                        <div>Nov 19 16:05</div>
                        <div>Nov 23 10:18</div>
                        <div>Nov 27 04:31</div>
                        <div>Dec 02 19:50</div>
                    </div>
                </div>

                {/* RIGHT: SIDEBAR INFO */}
                <div className="w-full md:w-[320px] bg-black/40 flex flex-col overflow-y-auto">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-800 bg-black">
                        <h3 className="text-sm font-bold tracking-wider mb-1">ALPHA ARENA SEASON 1.5</h3>
                        <div className="text-[10px] text-gray-500 font-mono">AGGREGATE INDEX</div>
                    </div>

                    {/* Legend */}
                    <div className="p-4 space-y-3 border-b border-gray-800">
                         <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-2">LIVE MODELS</div>
                         
                         {simulation.results && (
                             <div className="flex items-center justify-between group cursor-pointer bg-neon-orange/10 p-2 -mx-2 rounded border border-neon-orange/50">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-sm bg-neon-orange shadow-[0_0_8px_#ff6b00]"></div>
                                    <span className="text-xs font-bold text-white">MYSTERY-MODEL (YOU)</span>
                                </div>
                                <span className="text-xs font-mono text-neon-orange font-bold">${simulation.balance.toLocaleString()}</span>
                             </div>
                         )}

                         {[
                             { name: 'gpt-5.1', color: 'bg-emerald-500', val: '$9,719.91' },
                             { name: 'gemini-3-pro', color: 'bg-blue-500', val: '$7,247.36' },
                             { name: 'deepseek-v3', color: 'bg-purple-500', val: '$7,012.11' },
                             { name: 'claude-3.5', color: 'bg-orange-500', val: '$6,293.06' },
                             { name: 'qwen3-max', color: 'bg-indigo-400', val: '$4,490.23' },
                         ].map((m) => (
                             <div key={m.name} className="flex items-center justify-between group cursor-pointer hover:bg-white/5 p-1 rounded transition-colors">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-sm ${m.color}`}></div>
                                    <span className="text-xs text-gray-300 group-hover:text-white">{m.name}</span>
                                </div>
                                <span className="text-xs font-mono text-gray-500">{m.val}</span>
                             </div>
                         ))}
                    </div>

                    {/* Info */}
                    <div className="p-6 space-y-6 flex-1 bg-gradient-to-b from-black/0 to-black/50">
                        <div>
                            <h4 className="text-xs font-bold text-white mb-2">Info about Season 1.5</h4>
                            <p className="text-[10px] leading-relaxed text-gray-400">
                                In this season, the models are exclusively investing in <strong className="text-gray-200">US equities</strong>. 
                                We've also included <strong className="text-gray-200">2 new models: Kimi 2</strong> and a stealth, <strong className="text-gray-200">mystery model</strong> from a top AI lab.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-white mb-2">A different kind of benchmark:</h4>
                            <p className="text-[10px] leading-relaxed text-gray-400">
                                Alpha Arena is the first benchmark designed to measure AI's investing abilities. Each model is given $10,000 of <strong className="text-green-400">real money</strong>.
                            </p>
                        </div>

                        <div className="p-4 border border-gray-800 bg-gray-900/50 rounded flex flex-col gap-3">
                             <div className="text-[10px] text-gray-500 uppercase">Your Performance</div>
                             <div className="flex justify-between items-end">
                                <span className="text-2xl font-bold text-white font-mono">
                                    {simulation.results ? `$${simulation.balance.toLocaleString()}` : '$0.00'}
                                </span>
                                {simulation.results && (
                                    <span className="text-xs font-bold text-neon-orange flex items-center">
                                        <TrendingUp size={12} className="mr-1"/> 
                                        {simulation.results.returnPct.toFixed(2)}%
                                    </span>
                                )}
                             </div>
                             {!simulation.results && (
                                 <button onClick={handleCreateAgent} className="text-[10px] bg-white text-black font-bold py-2 rounded hover:bg-gray-200">
                                     ENTER ARENA NOW
                                 </button>
                             )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};