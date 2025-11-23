
import React from 'react';
import { StoreItem, ResourceState } from '../types';
import { Coins, ShoppingBag, Check } from 'lucide-react';

interface StoreProps {
  items: StoreItem[];
  resources: ResourceState;
  onBuy: (itemId: string) => void;
}

export const Store: React.FC<StoreProps> = ({ items, resources, onBuy }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-slate-900/80 p-6 rounded-xl border border-slate-800">
         <div>
           <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="text-yellow-500" />
              Survival Outpost
           </h2>
           <p className="text-slate-400 text-sm">Spend your gold on gear and skills.</p>
         </div>
         <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-lg border border-yellow-900/30">
            <Coins className="text-yellow-400" />
            <span className="text-2xl font-mono font-bold text-yellow-400">{resources.gold}</span>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div 
            key={item.id}
            className={`relative p-6 rounded-xl border transition-all group ${
              item.purchased 
                ? 'bg-slate-900 border-slate-800 opacity-75' 
                : 'bg-slate-800 border-slate-700 hover:border-yellow-500/50'
            }`}
          >
            <div className="text-4xl mb-4">{item.icon}</div>
            <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
            <p className="text-xs text-slate-400 mb-4 h-8">{item.description}</p>
            
            {item.purchased ? (
               <button disabled className="w-full py-2 bg-slate-800 text-emerald-500 font-bold rounded flex items-center justify-center gap-2">
                  <Check size={18} /> Acquired
               </button>
            ) : (
               <button 
                 onClick={() => onBuy(item.id)}
                 disabled={resources.gold < item.cost}
                 className="w-full py-2 bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded transition-colors flex items-center justify-center gap-2"
               >
                 <Coins size={16} className={resources.gold < item.cost ? 'text-slate-500' : 'text-yellow-200'} />
                 Buy for {item.cost}
               </button>
            )}
            
            <div className="absolute top-4 right-4">
               <span className={`text-[10px] uppercase px-2 py-1 rounded border ${
                  item.type === 'buff' ? 'border-purple-900 text-purple-400 bg-purple-900/20' :
                  item.type === 'tool' ? 'border-blue-900 text-blue-400 bg-blue-900/20' :
                  'border-slate-700 text-slate-400 bg-slate-800'
               }`}>
                  {item.type}
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
