import React from 'react';

interface RetroSliderProps {
  label: string;
  stops: string[];
  value: number;
  onChange: (value: number) => void;
}

export const RetroSlider: React.FC<RetroSliderProps> = ({ label, stops, value, onChange }) => {
  const stepPercentage = 100 / (stops.length - 1);

  return (
    <div className="flex flex-col gap-2 mb-6">
      <label className="text-neon-orange font-bold text-sm tracking-wider">{label}</label>
      <div className="relative h-10 py-3 select-none group">
        {/* Track */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-2 bg-slate-900 rounded-full border border-slate-700"></div>
        
        {/* Fill */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 left-0 h-2 bg-neon-blue rounded-l-full shadow-[0_0_10px_rgba(0,242,255,0.5)] transition-all duration-300"
          style={{ width: `${value * stepPercentage}%` }}
        ></div>
        
        {/* Thumb */}
        <div 
            className="absolute top-1/2 -translate-y-1/2 w-4 h-6 bg-black border-2 border-neon-orange cursor-pointer shadow-[0_0_10px_rgba(255,107,0,0.8)] hover:scale-110 transition-transform z-10"
             style={{ left: `calc(${value * stepPercentage}% - 8px)` }}
        ></div>
        
        {/* Clickable Zones (Invisible) for easy testing */}
        <div className="absolute inset-0 flex z-0">
            {stops.map((_, i) => (
                <div key={i} onClick={() => onChange(i)} className="flex-1 cursor-pointer hover:bg-white/5 transition-colors" />
            ))}
        </div>
      </div>
      {/* Labels */}
      <div className="flex justify-between text-[10px] text-blue-400 font-mono uppercase">
          {stops.map((stop, i) => (
             <span key={stop} className={i === value ? "text-neon-blue font-bold shadow-neon-blue drop-shadow-sm" : ""}>{stop}</span>
          ))}
      </div>
    </div>
  );
};

interface RetroButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
}

export const RetroButton: React.FC<RetroButtonProps> = ({ children, onClick, primary }) => (
  <button 
    onClick={onClick}
    className={`
      px-6 py-3 font-mono font-bold tracking-widest text-sm transition-all active:translate-y-1 w-full sm:w-auto
      ${primary 
        ? 'bg-neon-orange text-black border-b-4 border-[#994000] hover:brightness-110 shadow-[0_0_15px_rgba(255,107,0,0.4)]' 
        : 'bg-transparent text-neon-blue border border-neon-blue hover:bg-neon-blue/10'}
    `}
  >
    {children}
  </button>
);