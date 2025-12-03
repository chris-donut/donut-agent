import React from 'react';
import { X, Box, ShoppingBag, Shield, Zap, Activity, Gem } from 'lucide-react';
import { useCloneStore } from '../store';
import { cn } from './RetroComponents';

// --- NODE DEFINITIONS ---
const MARKETPLACE_ITEMS = [
  {
    category: 'ALPHA MODULES',
    items: [
      { type: 'card', label: 'RSI DIVERGENCE', rarity: 'UNCOMMON', description: 'Detects standard 14p RSI divergences.', defaultPrompt: 'Scan for RSI(14) divergence on 15m/1h timeframe.' },
      { type: 'card', label: 'WHALE TRACKER', rarity: 'RARE', description: 'Tracks wallets >$10M net worth.', defaultPrompt: 'Filter orderbook for block trades > $1M USD notional.' },
      { type: 'card', label: 'SENTIMENT GOD', rarity: 'LEGENDARY', description: 'Advanced NLP on CryptoTwitter.', defaultPrompt: 'Analyze CT sentiment velocity. Weight KOLS > 100k followers 2x.' },
    ]
  },
  {
    category: 'RISK GUARDRAILS',
    items: [
      { type: 'card', label: 'STOP LOSS MGR', rarity: 'COMMON', description: 'Basic trailing stop logic.', defaultPrompt: 'Set trailing stop at 2.5% deviation from entry.' },
      { type: 'card', label: 'VOLATILITY SHIELD', rarity: 'RARE', description: 'Reduces size during high VIX.', defaultPrompt: 'If IV > 80, reduce position size by 50%.' },
    ]
  },
  {
    category: 'EXECUTION',
    items: [
      { type: 'card', label: 'SNIPER ENTRY', rarity: 'UNCOMMON', description: 'Limit order front-running.', defaultPrompt: 'Place bid at Bid0 + 1 tick. Resubmit every 200ms.' },
      { type: 'card', label: 'TWAP ENGINE', rarity: 'COMMON', description: 'Time weighted avg price.', defaultPrompt: 'Split order into 10 chunks over 60 minutes.' },
    ]
  }
];

export const MarketplacePanel: React.FC = () => {
  const { isMarketplaceOpen, toggleMarketplace } = useCloneStore();

  const onDragStart = (event: React.DragEvent, nodeType: string, payload: any) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/payload', JSON.stringify(payload));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div 
      className={cn(
        "fixed top-16 left-16 bottom-0 w-[350px] bg-retro-black/95 border-r border-gray-800 z-40 transition-transform duration-300 transform flex flex-col shadow-[10px_0_30px_rgba(0,0,0,0.5)]",
        isMarketplaceOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
       {/* Header */}
       <div className="p-4 border-b border-gray-800 bg-black/40 flex justify-between items-center shrink-0">
        <h2 className="text-neon-orange font-bold tracking-widest text-sm flex items-center gap-2">
          <ShoppingBag size={16} /> NODE MARKETPLACE
        </h2>
        <button onClick={toggleMarketplace} className="text-gray-500 hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
         <div className="text-[10px] text-gray-500 italic text-center">
            Drag cards onto the canvas to install modules.
         </div>

         {MARKETPLACE_ITEMS.map((section) => (
            <div key={section.category} className="space-y-3">
                <div className="text-[10px] text-neon-blue font-bold tracking-widest border-b border-gray-800 pb-1">
                    {section.category}
                </div>
                <div className="grid grid-cols-1 gap-3">
                    {section.items.map((item) => (
                        <div
                           key={item.label}
                           draggable
                           onDragStart={(event) => onDragStart(event, 'card', item)}
                           className={cn(
                               "p-3 bg-gray-900/50 border rounded-sm cursor-grab active:cursor-grabbing hover:bg-gray-800 transition-all group relative overflow-hidden",
                               item.rarity === 'LEGENDARY' ? 'border-amber-500/50 hover:border-amber-400' :
                               item.rarity === 'RARE' ? 'border-cyber-pink/50 hover:border-cyber-pink' :
                               item.rarity === 'UNCOMMON' ? 'border-neon-blue/50 hover:border-neon-blue' :
                               'border-gray-700 hover:border-gray-500'
                           )}
                        >
                           <div className="flex justify-between items-start mb-1">
                                <span className={cn(
                                    "font-bold text-xs flex items-center gap-2",
                                    item.rarity === 'LEGENDARY' ? 'text-amber-400' :
                                    item.rarity === 'RARE' ? 'text-cyber-pink' :
                                    item.rarity === 'UNCOMMON' ? 'text-neon-blue' :
                                    'text-white'
                                )}>
                                    {item.rarity === 'LEGENDARY' ? <Gem size={12}/> : 
                                     item.rarity === 'RARE' ? <Zap size={12}/> :
                                     <Activity size={12}/>
                                    }
                                    {item.label}
                                </span>
                                <span className="text-[8px] bg-black px-1.5 py-0.5 rounded text-gray-500 font-mono border border-gray-800">
                                    {item.rarity}
                                </span>
                           </div>
                           <p className="text-[9px] text-gray-400 leading-relaxed">
                               {item.description}
                           </p>
                           {/* Shine Effect */}
                           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite] pointer-events-none"></div>
                        </div>
                    ))}
                </div>
            </div>
         ))}
      </div>
    </div>
  );
}