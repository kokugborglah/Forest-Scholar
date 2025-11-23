
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Missions } from './components/Missions';
import { MapView } from './components/MapView';
import { ClanLeaderboard } from './components/ClanLeaderboard';
import { SyllabusUploader } from './components/SyllabusUploader';
import { Store } from './components/Store';
import { HomeworkHelper } from './components/HomeworkHelper';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GameView, ResourceState, Mission, MapZone, Player, Badge, StoreItem } from './types';
import { generateMissionsFromSyllabus } from './services/geminiService';
import { Medal } from 'lucide-react';

// Mock Data
const MOCK_PLAYERS: Player[] = [
  { id: '1', name: 'ForestRanger_99', level: 12, score: 15400, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
  { id: '2', name: 'TentMaster', level: 11, score: 14200, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Garfield' },
  { id: '3', name: 'BearGryllsJr', level: 9, score: 9800, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bear' },
  // User will be inserted here
  { id: '5', name: 'CampFireSong', level: 8, score: 8500, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Annie' },
  { id: '6', name: 'PineCone', level: 7, score: 7200, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pine' },
  { id: '7', name: 'WolfPackLeader', level: 6, score: 6400, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wolf' },
  { id: '8', name: 'NightOwl', level: 5, score: 5100, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Owl' },
  { id: '9', name: 'TrailBlazer', level: 4, score: 4300, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Trail' },
  { id: '10', name: 'RiverRat', level: 4, score: 4100, isUser: false, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=River' },
];

const INITIAL_ZONES: MapZone[] = [
  { id: 1, name: "Base Camp", description: "Your starting point. Safe and familiar.", requiredLevel: 1, isUnlocked: true, costToUnlock: 0, secretFound: false },
  { id: 2, name: "Whispering Woods", description: "Ancient trees that seem to speak. Good for foraging.", requiredLevel: 3, isUnlocked: false, costToUnlock: 5, secretFound: false },
  { id: 3, name: "Echo Canyon", description: "A treacherous path with hidden caves.", requiredLevel: 5, isUnlocked: false, costToUnlock: 15, secretFound: false },
  { id: 4, name: "Shadow Lake", description: "Deep waters holding ancient secrets.", requiredLevel: 10, isUnlocked: false, costToUnlock: 30, secretFound: false },
  { id: 5, name: "The Elder Tree", description: "The source of all knowledge in the forest.", requiredLevel: 15, isUnlocked: false, costToUnlock: 50, secretFound: false },
];

const INITIAL_STORE: StoreItem[] = [
  { id: 'binocs', name: 'Scout Binoculars', description: 'Spot danger early. Unlocking zones costs 1 less Gem.', cost: 100, icon: '🔭', type: 'tool', purchased: false, effect: 'map_discount' },
  { id: 'knife', name: 'Survival Knife', description: 'A trusty tool. Aesthetic enhancement.', cost: 50, icon: '🔪', type: 'tool', purchased: false },
  { id: 'lens', name: 'Scholar\'s Lens', description: 'Read faster. Gain 10% more XP from missions.', cost: 200, icon: '🧐', type: 'buff', purchased: false, effect: 'xp_boost' },
  { id: 'tent_upgrade', name: 'Tent Upgrade', description: 'Sleep better. Camp looks cooler.', cost: 150, icon: '⛺', type: 'cosmetic', purchased: false },
];

const AVAILABLE_BADGES: Badge[] = [
  { id: 'first_blood', name: 'First Blood', description: 'Complete your first mission', icon: '🩸' },
  { id: 'survivor', name: 'Survivor', description: 'Reach Level 5', icon: '🔥' },
  { id: 'tycoon', name: 'Tycoon', description: 'Amass 100 Gold', icon: '💰' },
  { id: 'scholar', name: 'Scholar', description: 'Complete 5 missions', icon: '📚' },
];

export default function App() {
  const [hasProfile, setHasProfile] = useState(false);
  const [view, setView] = useState<GameView>(GameView.CAMP);
  const [resources, setResources] = useState<ResourceState>({
    wood: 0,
    food: 5,
    gems: 0,
    gold: 0,
    xp: 0,
    level: 1,
    day: 1
  });
  
  const [missions, setMissions] = useState<Mission[]>([]);
  const [zones, setZones] = useState<MapZone[]>(INITIAL_ZONES);
  const [players, setPlayers] = useState<Player[]>(MOCK_PLAYERS);
  const [storeItems, setStoreItems] = useState<StoreItem[]>(INITIAL_STORE);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Persistence Logic ---
  useEffect(() => {
    const savedData = localStorage.getItem('forestScholar_save');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setResources(parsed.resources);
        setMissions(parsed.missions);
        setZones(parsed.zones);
        setStoreItems(parsed.storeItems);
        setBadges(parsed.badges);
        
        // Restore User Player in list
        if (parsed.userProfile) {
           setPlayers(prev => {
             const filtered = prev.filter(p => !p.isUser);
             return [...filtered, parsed.userProfile];
           });
           setHasProfile(true);
        }
      } catch (e) {
        console.error("Failed to load save game", e);
      }
    }
  }, []);

  useEffect(() => {
    if (hasProfile) {
      const userPlayer = players.find(p => p.isUser);
      const saveObject = {
        resources,
        missions,
        zones,
        storeItems,
        badges,
        userProfile: userPlayer
      };
      localStorage.setItem('forestScholar_save', JSON.stringify(saveObject));
    }
  }, [resources, missions, zones, storeItems, badges, players, hasProfile]);

  // --- Simulation Logic (Live Server Feel) ---
  useEffect(() => {
    if (!hasProfile) return;
    
    const interval = setInterval(() => {
      setPlayers(prev => prev.map(p => {
        if (!p.isUser) {
          // 30% chance for a bot to gain score
          if (Math.random() > 0.7) {
            return { ...p, score: p.score + Math.floor(Math.random() * 50) };
          }
        }
        return p;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [hasProfile]);


  // --- Handlers ---

  const handleStartGame = (name: string, avatar: string) => {
    const newUser: Player = {
      id: `user-${Date.now()}`,
      name,
      level: 1,
      score: 0,
      isUser: true,
      avatar
    };
    setPlayers(prev => [...prev, newUser]);
    setHasProfile(true);
    setView(GameView.CAMP);
  };

  // Badge Logic
  useEffect(() => {
    const newBadges: Badge[] = [];
    const completedCount = missions.filter(m => m.isCompleted).length;

    if (completedCount >= 1 && !badges.find(b => b.id === 'first_blood')) {
      newBadges.push({ ...AVAILABLE_BADGES[0], unlockedAt: new Date() });
    }
    if (completedCount >= 5 && !badges.find(b => b.id === 'scholar')) {
       newBadges.push({ ...AVAILABLE_BADGES[3], unlockedAt: new Date() });
    }
    if (resources.level >= 5 && !badges.find(b => b.id === 'survivor')) {
      newBadges.push({ ...AVAILABLE_BADGES[1], unlockedAt: new Date() });
    }
    if (resources.gold >= 100 && !badges.find(b => b.id === 'tycoon')) {
      newBadges.push({ ...AVAILABLE_BADGES[2], unlockedAt: new Date() });
    }

    if (newBadges.length > 0) {
      setBadges(prev => [...prev, ...newBadges]);
      // Note: In a real app, use a proper toast. Alert is intrusive but works for demo.
      // alert(`New Badge Unlocked: ${newBadges[0].name}!`); 
    }
  }, [resources, missions, badges]);

  // Level Up Logic
  useEffect(() => {
    const nextLevelXP = resources.level * 100;
    if (resources.xp >= nextLevelXP) {
      setResources(prev => ({
        ...prev,
        level: prev.level + 1,
        gems: prev.gems + 2
      }));
      // Sync user level to player list
      setPlayers(prev => prev.map(p => p.isUser ? { ...p, level: resources.level + 1 } : p));
    }
  }, [resources.xp, resources.level]);

  const handleUploadSyllabus = async (data: string | { inlineData: { data: string, mimeType: string } }) => {
    setIsProcessing(true);
    try {
      const newMissions = await generateMissionsFromSyllabus(data);
      setMissions(prev => [...prev, ...newMissions]);
      setView(GameView.MISSIONS);
    } catch (error) {
      alert("Failed to analyze syllabus. Please ensure API Key is set or try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMissionComplete = (missionId: string, success: boolean) => {
    setMissions(prev => prev.map(m => m.id === missionId ? { ...m, isCompleted: true } : m));
    
    if (success) {
      const mission = missions.find(m => m.id === missionId);
      if (mission) {
        const hasXpBoost = storeItems.find(i => i.id === 'lens' && i.purchased);
        const xpReward = hasXpBoost ? Math.floor(mission.reward.xp * 1.1) : mission.reward.xp;

        setResources(prev => ({
          ...prev,
          wood: prev.wood + mission.reward.wood,
          food: prev.food + mission.reward.food,
          xp: prev.xp + xpReward,
          gold: prev.gold + mission.reward.gold,
          day: prev.day + 1
        }));
        
        setPlayers(prev => prev.map(p => 
          p.isUser ? { ...p, score: p.score + xpReward } : p
        ));
      }
    }
  };

  const handleUnlockZone = (zoneId: number, cost: number) => {
    const hasBinocs = storeItems.find(i => i.id === 'binocs' && i.purchased);
    const finalCost = hasBinocs ? Math.max(0, cost - 1) : cost;

    if (resources.gems >= finalCost) {
      setResources(prev => ({ ...prev, gems: prev.gems - finalCost }));
      setZones(prev => prev.map(z => z.id === zoneId ? { ...z, isUnlocked: true } : z));
    } else {
      alert("Not enough Gems!");
    }
  };

  const handleBuyStoreItem = (itemId: string) => {
     const item = storeItems.find(i => i.id === itemId);
     if (item && !item.purchased && resources.gold >= item.cost) {
        setResources(prev => ({ ...prev, gold: prev.gold - item.cost }));
        setStoreItems(prev => prev.map(i => i.id === itemId ? { ...i, purchased: true } : i));
        alert(`Bought ${item.name}!`);
     }
  };

  if (!hasProfile) {
    return <WelcomeScreen onStart={handleStartGame} />;
  }

  return (
    <Layout view={view} setView={setView} resources={resources}>
      {view === GameView.CAMP && (
        <div className="space-y-8">
           <div className="text-center py-10">
            <h2 className="text-4xl font-bold mb-4 font-mono text-emerald-500">Base Camp</h2>
            <p className="text-slate-400 mb-8">Prepare for the next 99 nights.</p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setView(GameView.MISSIONS)} className="px-6 py-3 bg-emerald-700 rounded-lg font-bold hover:bg-emerald-600">Scout Missions</button>
              <button onClick={() => setView(GameView.HOMEWORK)} className="px-6 py-3 bg-blue-700 rounded-lg font-bold hover:bg-blue-600">Battle Strategy</button>
              <button onClick={() => setView(GameView.STORE)} className="px-6 py-3 bg-yellow-700 rounded-lg font-bold hover:bg-yellow-600">Visit Store</button>
            </div>
           </div>

           {/* Badges Section */}
           <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Medal className="text-purple-500" />
                Badge Collection
              </h3>
              {badges.length === 0 ? (
                 <p className="text-slate-500 text-sm italic">Complete missions and earn gold to unlock badges.</p>
              ) : (
                <div className="flex flex-wrap gap-4">
                  {badges.map(badge => (
                    <div key={badge.id} className="flex items-center gap-3 bg-slate-800 p-3 rounded-lg border border-slate-700" title={badge.description}>
                       <span className="text-2xl">{badge.icon}</span>
                       <div>
                          <div className="font-bold text-sm">{badge.name}</div>
                          <div className="text-[10px] text-slate-500">Unlocked</div>
                       </div>
                    </div>
                  ))}
                </div>
              )}
           </div>
        </div>
      )}
      
      {view === GameView.MISSIONS && (
        <Missions missions={missions} onComplete={handleMissionComplete} />
      )}
      
      {view === GameView.MAP && (
        <MapView zones={zones} resources={resources} onUnlockZone={handleUnlockZone} />
      )}
      
      {view === GameView.LEADERBOARD && (
        <ClanLeaderboard players={players} />
      )}
      
      {view === GameView.UPLOAD && (
        <SyllabusUploader onUpload={handleUploadSyllabus} isProcessing={isProcessing} />
      )}

      {view === GameView.STORE && (
        <Store items={storeItems} resources={resources} onBuy={handleBuyStoreItem} />
      )}

      {view === GameView.HOMEWORK && (
        <HomeworkHelper />
      )}
    </Layout>
  );
}
