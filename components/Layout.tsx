
import React from 'react';
import { Tent, Map, ScrollText, Users, UploadCloud, ShoppingBag, Coins, BookOpen } from 'lucide-react';
import { GameView, ResourceState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  view: GameView;
  setView: (view: GameView) => void;
  resources: ResourceState;
}

export const Layout: React.FC<LayoutProps> = ({ children, view, setView, resources }) => {
  const navItems = [
    { id: GameView.CAMP, label: 'Camp', icon: Tent },
    { id: GameView.MISSIONS, label: 'Missions', icon: ScrollText },
    { id: GameView.MAP, label: 'Map', icon: Map },
    { id: GameView.HOMEWORK, label: 'Strategy', icon: BookOpen },
    { id: GameView.STORE, label: 'Store', icon: ShoppingBag },
    { id: GameView.LEADERBOARD, label: 'Clan', icon: Users },
    { id: GameView.UPLOAD, label: 'Syllabus', icon: UploadCloud },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Header Stats */}
      <div className="md:hidden bg-slate-950 p-4 flex justify-between items-center border-b border-slate-800 sticky top-0 z-50">
         <div className="flex items-center gap-2">
            <span className="text-yellow-500 font-mono">Day {resources.day}</span>
            <span className="bg-forest-900 px-2 py-0.5 rounded text-xs text-forest-300">Lvl {resources.level}</span>
         </div>
         <div className="flex gap-3 text-sm font-mono">
            <span className="text-wood-400">🪵 {resources.wood}</span>
            <span className="text-yellow-400 flex items-center gap-1"><Coins size={12}/> {resources.gold}</span>
            <span className="text-purple-400">💎 {resources.gems}</span>
         </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-950 border-r border-slate-800 h-screen sticky top-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold tracking-tighter text-emerald-500">FOREST<br/>SCHOLAR</h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">99 Nights Survival</p>
        </div>
        
        {/* Resource HUD Desktop */}
        <div className="p-6 space-y-4 bg-slate-900/50">
          <div className="flex justify-between items-end">
            <span className="text-xs uppercase text-slate-400 font-semibold">Survival Day</span>
            <span className="text-xl font-mono text-yellow-500">{resources.day}</span>
          </div>
           <div className="flex justify-between items-end">
            <span className="text-xs uppercase text-slate-400 font-semibold">Level</span>
            <span className="text-xl font-mono text-white">{resources.level}</span>
          </div>
          <div className="h-px bg-slate-800 my-2"></div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <div className="text-xs text-slate-500">Wood</div>
                <div className="text-lg font-mono text-wood-400">{resources.wood}</div>
             </div>
             <div>
                <div className="text-xs text-slate-500">Food</div>
                <div className="text-lg font-mono text-red-400">{resources.food}</div>
             </div>
             <div>
                <div className="text-xs text-slate-500">Gems</div>
                <div className="text-lg font-mono text-purple-400">{resources.gems}</div>
             </div>
             <div>
                <div className="text-xs text-slate-500">Gold</div>
                <div className="text-lg font-mono text-yellow-400 flex items-center gap-1">
                   <Coins size={14} /> {resources.gold}
                </div>
             </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                view === item.id 
                  ? 'bg-forest-900/50 text-emerald-400 border border-forest-800' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-cover bg-center bg-fixed relative" style={{ backgroundImage: 'linear-gradient(rgba(2, 6, 23, 0.9), rgba(2, 6, 23, 0.95)), url("https://picsum.photos/1920/1080?grayscale&blur=2")'}}>
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950 border-t border-slate-800 flex justify-around p-3 z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex flex-col items-center gap-1 ${
              view === item.id ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] uppercase font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
