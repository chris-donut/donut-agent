import React, { useState, useEffect, useRef } from 'react';
import { X, Play, RefreshCw, Terminal, Activity, Zap, Shield, CheckCircle2, TrendingUp, BarChart2, DollarSign, Target, Rocket } from 'lucide-react';
import { useCloneStore } from '../store';
import { RetroButton, cn, RetroSlider } from './RetroComponents';

interface LogEntry {
  id: string;
  timestamp: string;
  source: 'SYSTEM' | 'STRUCTURALIST' | 'QUANT' | 'STRATEGIST' | 'RISK' | 'EXECUTION';
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export const SimulationPanel: React.FC = () => {
  const { activeModal, openModal, simulation, setSimulation, toggleAsset, config, setSimulationConfig, setSimulationResults, setActiveView } = useCloneStore();
  const assets = ['BTC', 'ETH', 'SOL', 'DOGE', 'XRP', 'ARB', 'LINK', 'TIA'];
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [view, setView] = useState<'CONFIG' | 'RESULTS'>('CONFIG');
  const logContainerRef = useRef<HTMLDivElement>(null);

  const isOpen = activeModal === 'SIMULATION';

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = async (source: LogEntry['source'], message: string, type: LogEntry['type'] = 'info', delayMs = 200) => {
    await new Promise(r => setTimeout(r, delayMs));
    setLogs(prev => [...prev, {
      id: Math.random().toString(36),
      timestamp: new Date().toISOString().split('T')[1].slice(0, 8),
      source,
      message,
      type
    }]);
  };

  const calculateFakeResults = () => {
      // Generate some deterministic randomness based on config
      const volatilityMult = simulation.config.volatility / 50;
      const winBias = simulation.config.winRateBias / 100;
      const tradesCount = Math.floor(simulation.config.durationDays * (1 + Math.random() * 5));
      
      let balance = simulation.balance;
      const history = [balance];
      let wins = 0;
      let grossProfit = 0;
      let grossLoss = 0;

      for (let i = 0; i < tradesCount; i++) {
          const isWin = Math.random() < winBias;
          const size = balance * 0.05; // 5% risk per trade
          const changePct = (Math.random() * 0.05 + 0.01) * volatilityMult;
          
          if (isWin) {
              const profit = size * changePct * (1.5 + Math.random()); // R:R > 1.5
              balance += profit;
              grossProfit += profit;
              wins++;
          } else {
              const loss = size * changePct;
              balance -= loss;
              grossLoss += loss;
          }
          history.push(balance);
      }

      const totalPnl = balance - simulation.balance;
      const returnPct = (totalPnl / simulation.balance) * 100;
      const fees = tradesCount * 2.5; // Mock fees
      const netPnl = totalPnl - fees;

      return {
          totalPnl: netPnl,
          returnPct: (netPnl / simulation.balance) * 100,
          sharpe: (returnPct / 100) / (volatilityMult * 0.2) || 0, // Mock sharpe
          winRate: (wins / tradesCount) * 100,
          fees,
          trades: tradesCount,
          history
      };
  };

  const runSimulation = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]);
    setView('CONFIG');

    await addLog('SYSTEM', 'Initializing Cerberus Protocol v2.1.0...', 'info', 100);
    await addLog('SYSTEM', `Loading Config: ${config.template} [${config.role}]`, 'info', 300);
    
    // Simulate processing
    for (const asset of simulation.selectedAssets) {
      await addLog('SYSTEM', `Analyzing Asset Data: ${asset}-USD`, 'info', 200);
      const rand = Math.random();
      if (rand > 0.7) {
          await addLog('STRATEGIST', `${asset} Opportunity detected. Signal Strength: High.`, 'success');
          await addLog('EXECUTION', `Simulating trade sequence for ${asset}...`, 'info', 100);
      } else {
          await addLog('RISK', `${asset} Volatility outside params. Skipping.`, 'warning', 100);
      }
    }

    await addLog('SYSTEM', 'Calculating performance metrics...', 'info', 500);
    const results = calculateFakeResults();
    setSimulationResults(results);
    
    await addLog('SYSTEM', 'Simulation Complete.', 'success');
    setIsRunning(false);
    setView('RESULTS');
  };

  const handleDeployToLive = () => {
    openModal('NONE');
    setActiveView('LEADERBOARD');
  };

  return (
    <div 
      className={cn(
        "fixed top-16 left-16 bottom-0 w-[600px] bg-retro-black/95 border-r border-gray-800 z-40 transition-transform duration-300 transform flex flex-col shadow-[10px_0_30px_rgba(0,0,0,0.5)]",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-800 bg-black/40 flex justify-between items-center shrink-0">
        <h2 className="text-matrix-green font-bold tracking-widest text-sm flex items-center gap-2">
          <Terminal size={14} /> TRADE EVALUATION TEST
        </h2>
        <button onClick={() => openModal('NONE')} className="text-gray-500 hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* TABS */}
      {simulation.results && (
        <div className="flex border-b border-gray-800 bg-black/20">
            <button 
                onClick={() => setView('CONFIG')}
                className={cn("flex-1 py-3 text-xs font-bold tracking-wider hover:bg-white/5", view === 'CONFIG' ? "text-white border-b-2 border-neon-blue" : "text-gray-500")}
            >
                CONFIGURATION
            </button>
            <button 
                onClick={() => setView('RESULTS')}
                className={cn("flex-1 py-3 text-xs font-bold tracking-wider hover:bg-white/5", view === 'RESULTS' ? "text-matrix-green border-b-2 border-matrix-green" : "text-gray-500")}
            >
                RESULTS DASHBOARD
            </button>
        </div>
      )}

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative">
        
        {view === 'CONFIG' ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
            {/* SECTION 1: ASSETS */}
            <div className="space-y-3">
            <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Target Universe</div>
            <div className="flex gap-2 flex-wrap">
                {assets.map(asset => (
                <button
                    key={asset}
                    onClick={() => !isRunning && toggleAsset(asset)}
                    disabled={isRunning}
                    className={cn(
                    "px-4 py-2 rounded-sm text-xs font-bold border transition-all",
                    simulation.selectedAssets.includes(asset)
                        ? "bg-neon-blue/20 text-neon-blue border-neon-blue shadow-[0_0_10px_rgba(0,242,255,0.2)]"
                        : "bg-black text-gray-400 border-gray-700 hover:border-gray-500 disabled:opacity-50"
                    )}
                >
                    {asset}
                </button>
                ))}
            </div>
            </div>

            {/* SECTION 2: PARAMS */}
            <div className="space-y-6 border border-gray-800 bg-black/40 p-4 rounded">
                <div className="flex justify-between">
                     <div className="text-[10px] text-gray-500 font-bold uppercase">Simulation Config</div>
                     <div className="text-[10px] text-neon-orange font-mono">ID: {Math.random().toString(16).slice(2,8).toUpperCase()}</div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="text-[10px] text-gray-400 block mb-2">STARTING BALANCE</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                            <input 
                                type="number" 
                                value={simulation.balance}
                                onChange={(e) => setSimulation('balance', Number(e.target.value))}
                                className="w-full bg-black border border-gray-700 rounded p-2 pl-6 text-sm font-mono text-white focus:border-neon-blue focus:outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] text-gray-400 block mb-2">DURATION (DAYS)</label>
                        <input 
                            type="number" 
                            value={simulation.config.durationDays}
                            onChange={(e) => setSimulationConfig('durationDays', Number(e.target.value))}
                            className="w-full bg-black border border-gray-700 rounded p-2 text-sm font-mono text-white focus:border-neon-blue focus:outline-none"
                        />
                    </div>
                </div>

                <RetroSlider 
                    label="MARKET VOLATILITY SIMULATION"
                    stops={['LOW', 'NORMAL', 'HIGH', 'EXTREME']}
                    value={Math.floor(simulation.config.volatility / 26)}
                    onChange={(v) => setSimulationConfig('volatility', v * 33)}
                    color="neon-orange"
                />
            </div>

            {/* SECTION 3: CONSOLE */}
            <div className="flex flex-col h-[200px] bg-black border border-gray-800 rounded-sm overflow-hidden relative shadow-inner">
                <div className="bg-gray-900/80 p-2 border-b border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono pl-2">
                        <Terminal size={10} /> LIVE PROCESS
                    </div>
                </div>
                
                <div ref={logContainerRef} className="flex-1 p-3 overflow-y-auto font-mono text-[10px] space-y-2 custom-scrollbar">
                    {logs.map((log) => (
                        <div key={log.id} className="flex gap-2 animate-in slide-in-from-left-2 duration-200">
                            <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                            <span className={cn(
                                "font-bold shrink-0 w-20",
                                log.source === 'SYSTEM' && "text-gray-500",
                                log.source === 'STRUCTURALIST' && "text-purple-400",
                                log.source === 'QUANT' && "text-blue-400",
                                log.source === 'STRATEGIST' && "text-yellow-400",
                                log.source === 'RISK' && "text-orange-400",
                                log.source === 'EXECUTION' && "text-neon-blue",
                            )}>
                                {log.source}
                            </span>
                            <span className={cn(
                                "break-words flex-1",
                                log.type === 'error' && "text-red-500",
                                log.type === 'warning' && "text-yellow-200",
                                log.type === 'success' && "text-matrix-green",
                                log.type === 'info' && "text-gray-300",
                            )}>
                                {log.message}
                            </span>
                        </div>
                    ))}
                    {isRunning && <div className="h-4 w-2 bg-neon-blue animate-pulse mt-1"/>}
                </div>
            </div>
        </div>
        ) : (
        /* RESULTS VIEW */
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
            {simulation.results && (
            <>
                <div className="grid grid-cols-2 gap-4">
                     <div className="bg-matrix-green/10 border border-matrix-green/30 p-4 rounded relative overflow-hidden">
                        <div className="text-[10px] text-matrix-green font-bold uppercase tracking-widest mb-1">Total PnL</div>
                        <div className="text-2xl font-bold text-white font-mono">${simulation.results.totalPnl.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                        <TrendingUp className="absolute right-2 top-2 text-matrix-green opacity-20" size={40} />
                     </div>
                     <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded relative overflow-hidden">
                        <div className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-1">Sharpe Ratio</div>
                        <div className="text-2xl font-bold text-white font-mono">{simulation.results.sharpe.toFixed(2)}</div>
                        <Activity className="absolute right-2 top-2 text-blue-500 opacity-20" size={40} />
                     </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-gray-900 border border-gray-800 p-2 rounded">
                        <div className="text-[9px] text-gray-500 uppercase">Win Rate</div>
                        <div className="text-sm font-bold text-white">{simulation.results.winRate.toFixed(1)}%</div>
                    </div>
                    <div className="bg-gray-900 border border-gray-800 p-2 rounded">
                        <div className="text-[9px] text-gray-500 uppercase">Trades</div>
                        <div className="text-sm font-bold text-white">{simulation.results.trades}</div>
                    </div>
                    <div className="bg-gray-900 border border-gray-800 p-2 rounded">
                        <div className="text-[9px] text-gray-500 uppercase">Fees Paid</div>
                        <div className="text-sm font-bold text-red-400">-${simulation.results.fees.toFixed(0)}</div>
                    </div>
                </div>

                {/* EQUITY CURVE VISUALIZATION */}
                <div className="flex-1 bg-black border border-gray-800 rounded p-4 relative min-h-[200px] flex flex-col">
                     <div className="text-[10px] text-gray-500 font-bold uppercase mb-4 flex justify-between">
                        <span>Equity Curve</span>
                        <span className="text-neon-blue">+{(simulation.results.returnPct).toFixed(2)}%</span>
                     </div>
                     <div className="flex-1 flex items-end gap-1 w-full overflow-hidden">
                         {simulation.results.history.map((val, i, arr) => {
                             const min = Math.min(...arr);
                             const max = Math.max(...arr);
                             const range = max - min;
                             const height = ((val - min) / range) * 100;
                             return (
                                 <div 
                                    key={i} 
                                    className="flex-1 bg-neon-blue/50 hover:bg-neon-blue transition-colors rounded-t-sm"
                                    style={{ height: `${Math.max(height, 5)}%` }}
                                    title={`Day ${i}: $${val.toFixed(0)}`}
                                 />
                             )
                         })}
                     </div>
                </div>

                <div className="bg-gray-900/50 p-4 border border-gray-800 text-[10px] text-gray-400 leading-relaxed rounded">
                    <span className="text-neon-orange font-bold">ANALYSIS:</span> Agent demonstrated strong performance in high-volatility regime. Drawdown was managed within limits (Max DD: 1.2%). Suggest increasing position size for 'A' setups in next iteration.
                </div>
            </>
            )}
        </div>
        )}

      </div>

      {/* Footer */}
      <div className="p-4 bg-black/40 border-t border-gray-800 shrink-0">
        {view === 'RESULTS' ? (
          <div className="flex gap-2">
            <RetroButton onClick={() => setView('CONFIG')} className="flex-1">
              <RefreshCw size={14} className="inline mr-2"/> RESET
            </RetroButton>
            <RetroButton primary onClick={handleDeployToLive} className="flex-1">
              <Rocket size={14} className="inline mr-2"/> DEPLOY TO LIVE
            </RetroButton>
          </div>
        ) : (
          <RetroButton primary onClick={runSimulation} className={isRunning ? "opacity-50 cursor-not-allowed" : ""}>
             {isRunning ? <RefreshCw size={14} className="animate-spin inline mr-2"/> : <Play size={14} className="inline mr-2"/>}
             {isRunning ? 'PROCESSING...' : 'RUN SIMULATION'}
          </RetroButton>
        )}
      </div>
    </div>
  );
};