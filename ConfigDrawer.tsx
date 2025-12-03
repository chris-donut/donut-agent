import React from 'react';
import { useCloneStore } from './store';
import { RetroSlider, RetroButton } from './components/RetroComponents';
import { X } from 'lucide-react';

export const ConfigDrawer: React.FC = () => {
  const { isConfigPanelOpen, config, setConfig, toggleConfigPanel } = useCloneStore();
  
  // Maps for display logic
  const sensitivityLabels = ['PATTERNS', 'CAUTIOUS', 'CONFIRM', 'SQUEEZE'];
  const timeframeLabels = ['SCALP', 'INTRADAY', 'SWING', 'HOLDER'];

  return (
    <div 
      className={`
        fixed top-16 left-0 bottom-0 w-full sm:w-[400px] bg-black/95 border-r border-neon-orange z-40 
        transition-transform duration-300 transform 
        ${isConfigPanelOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="p-6 h-full overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
            <h2 className="text-xl text-neon-orange font-bold tracking-widest animate-pulse">CLONE DNA</h2>
            <button onClick={toggleConfigPanel} className="text-gray-500 hover:text-white sm:hidden">
                <X size={24} />
            </button>
        </div>
        
        <RetroSlider 
          label="MOMENTUM SENSITIVITY" 
          stops={sensitivityLabels}
          value={config.momentumSensitivity}
          onChange={(v) => setConfig('momentumSensitivity', v)}
        />
        
        <RetroSlider 
          label="TIMEFRAME" 
          stops={timeframeLabels}
          value={config.timeframe}
          onChange={(v) => setConfig('timeframe', v)}
        />

        <div className="mt-8 p-4 border border-blue-900 bg-blue-900/10 rounded backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-50"></div>
          <h3 className="text-neon-blue text-xs mb-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-neon-blue rounded-full animate-ping"></span>
            GENERATED PROMPT PREVIEW
          </h3>
          <p className="text-xs text-gray-400 font-mono leading-relaxed">
            "Act as a trader with <span className="text-white font-bold bg-white/10 px-1">Level {config.momentumSensitivity + 1}</span> aggression. 
            Focus on <span className="text-white font-bold bg-white/10 px-1">{timeframeLabels[config.timeframe]}</span> charts. 
            Execute trades only when funding is positive..."
          </p>
        </div>
        
        <div className="mt-auto pt-8 flex gap-4">
            <RetroButton primary>SAVE CONFIG</RetroButton>
            <RetroButton onClick={toggleConfigPanel}>CLOSE</RetroButton>
        </div>
      </div>
    </div>
  );
};