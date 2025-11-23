import React, { useState } from 'react';
import { MapZone, ResourceState, Secret } from '../types';
import { Lock, MapPin, Eye, BrainCircuit } from 'lucide-react';
import { generateSecretWithThinking } from '../services/geminiService';

interface MapViewProps {
  zones: MapZone[];
  resources: ResourceState;
  onUnlockZone: (zoneId: number, cost: number) => void;
}

export const MapView: React.FC<MapViewProps> = ({ zones, resources, onUnlockZone }) => {
  const [loadingSecret, setLoadingSecret] = useState(false);
  const [activeSecret, setActiveSecret] = useState<Secret | null>(null);

  const handleConsultElderTree = async () => {
    setLoadingSecret(true);
    try {
      // Hardcoded topic for now, but in a real app could be the most recent syllabus topic
      const secret = await generateSecretWithThinking("Survival in the Wilderness & Biology", resources.level);
      setActiveSecret(secret);
    } catch (e) {
      alert("The Elder Tree is silent. Try again later.");
    } finally {
      setLoadingSecret(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <MapPin className="text-emerald-500" />
            Expedition Map
         </h2>
         <button 
           onClick={handleConsultElderTree}
           disabled={loadingSecret}
           className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-indigo-900/50 border border-indigo-400"
         >
           {loadingSecret ? (
             <span className="animate-pulse">Consulting...</span>
           ) : (
             <>
               <BrainCircuit size={18} />
               Consult Elder Tree (Secret)
             </>
           )}
         </button>
      </div>

      {activeSecret && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
           <div className="bg-slate-900 border border-indigo-500 max-w-lg w-full p-6 rounded-2xl shadow-2xl relative">
              <button 
                onClick={() => setActiveSecret(null)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >✕</button>
              <h3 className="text-xl font-bold text-indigo-400 mb-2">{activeSecret.title}</h3>
              <div className="prose prose-invert prose-sm mb-4">
                 <p className="italic text-slate-300">{activeSecret.lore}</p>
                 <div className="bg-indigo-950/50 p-4 rounded border border-indigo-900 my-4">
                   <p className="font-bold text-white">Riddle:</p>
                   <p>{activeSecret.riddle}</p>
                 </div>
                 <details className="mt-4">
                    <summary className="cursor-pointer text-indigo-300 text-xs">Reveal Answer</summary>
                    <p className="mt-2 text-white font-bold">{activeSecret.solution}</p>
                 </details>
              </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {zones.map((zone) => (
          <div 
            key={zone.id}
            className={`relative rounded-xl overflow-hidden aspect-[4/5] border-2 transition-all ${
              zone.isUnlocked 
                ? 'border-emerald-600/50 shadow-xl shadow-emerald-900/20' 
                : 'border-slate-800 grayscale opacity-75'
            }`}
          >
            {/* Background Image Placeholder */}
            <img 
              src={`https://picsum.photos/400/500?random=${zone.id}`} 
              alt={zone.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-6 flex flex-col justify-end">
              {zone.isUnlocked ? (
                <>
                  <div className="mb-2">
                    <h3 className="text-xl font-bold text-white">{zone.name}</h3>
                    <p className="text-xs text-slate-300 line-clamp-2">{zone.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-2 py-1 bg-emerald-900/80 text-emerald-300 text-xs rounded border border-emerald-700">Explored</span>
                    {zone.secretFound && <span className="px-2 py-1 bg-indigo-900/80 text-indigo-300 text-xs rounded border border-indigo-700">Secret Found</span>}
                  </div>
                </>
              ) : (
                <div className="text-center space-y-3">
                  <Lock className="mx-auto text-slate-400 mb-2" size={32} />
                  <h3 className="text-xl font-bold text-slate-300">{zone.name}</h3>
                  <div className="text-xs text-slate-400 font-mono">Requires Level {zone.requiredLevel}</div>
                  
                  <button
                    onClick={() => onUnlockZone(zone.id, zone.costToUnlock)}
                    disabled={resources.level < zone.requiredLevel || resources.gems < zone.costToUnlock}
                    className="w-full py-2 bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-bold rounded shadow-lg transition-colors flex items-center justify-center gap-2"
                  >
                    Unlock ({zone.costToUnlock} <span className="text-purple-200">💎</span>)
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Placeholder for future expansion */}
        <div className="rounded-xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center p-8 text-slate-600 aspect-[4/5]">
           <Map size={48} className="mb-4 opacity-20" />
           <span className="text-sm font-mono uppercase tracking-widest text-center">Uncharted Territory<br/>(Coming Soon)</span>
        </div>
      </div>
    </div>
  );
};