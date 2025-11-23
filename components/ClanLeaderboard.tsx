
import React, { useState, useEffect, useRef } from 'react';
import { Player, ChatMessage } from '../types';
import { Trophy, Crown, Users, Send, Share2, MessageSquare } from 'lucide-react';

interface ClanLeaderboardProps {
  players: Player[];
}

const BOT_MESSAGES = [
  "Just unlocked the Echo Canyon! Beware of the darkness...",
  "Does anyone have extra wood? I'm short for the campfire.",
  "Level 12 is tough, keep studying!",
  "Found a secret in the Whispering Woods!",
  "Who else is preparing for the Math exam?",
  "Survival Tip: Always check the store for XP boosts.",
  "My base camp is finally secure.",
  "Anyone want to form a party for the next boss?",
];

export const ClanLeaderboard: React.FC<ClanLeaderboardProps> = ({ players }) => {
  // Sort players by score
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '0', sender: 'System', text: 'Welcome to Global Server Forest_US_6', timestamp: new Date(), isSystem: true }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Simulate Bot Chat
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.6) { // 40% chance to chat every interval
        const randomPlayer = players.filter(p => !p.isUser)[Math.floor(Math.random() * (players.length - 1))];
        if (randomPlayer) {
          const msg = BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)];
          addMessage(randomPlayer.name, msg);
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [players]);

  const addMessage = (sender: string, text: string, isSystem = false) => {
    setMessages(prev => [...prev.slice(-20), { // Keep last 20 messages
      id: Date.now().toString() + Math.random(),
      sender,
      text,
      timestamp: new Date(),
      isSystem
    }]);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    const user = players.find(p => p.isUser);
    addMessage(user?.name || 'Me', newMessage);
    setNewMessage('');
  };

  const handleInvite = () => {
    navigator.clipboard.writeText(window.location.href);
    addMessage('System', 'Link copied to clipboard! Share it with friends.', true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
      {/* Left Column: Leaderboard */}
      <div className="lg:col-span-2 flex flex-col space-y-4">
        <div className="bg-slate-950 rounded-xl p-6 border border-slate-800 flex justify-between items-center shadow-lg">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Crown className="text-yellow-500" />
              Campfire Leaderboard
            </h2>
            <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Server: Forest_US_East_6
            </p>
          </div>
          <button 
            onClick={handleInvite}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            <Share2 size={16} />
            Invite Friends
          </button>
        </div>
        
        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 overflow-y-auto custom-scrollbar">
          {sortedPlayers.map((player, index) => (
            <div 
              key={player.id}
              className={`flex items-center p-4 border-b border-slate-800/50 last:border-0 hover:bg-slate-800/50 transition-colors ${
                player.isUser ? 'bg-emerald-900/20 border-l-4 border-l-emerald-500' : ''
              }`}
            >
              <div className="w-12 text-center font-mono text-xl font-bold text-slate-500 flex items-center justify-center">
                {index === 0 ? <Crown size={24} className="text-yellow-500" /> : 
                 index === 1 ? <span className="text-slate-300">#2</span> :
                 index === 2 ? <span className="text-amber-700">#3</span> :
                 `#${index + 1}`}
              </div>
              
              <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center mr-4 overflow-hidden relative">
                 <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
                 {!player.isUser && <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${player.isUser ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {player.name}
                  </span>
                  {player.isUser && <span className="bg-emerald-900 text-emerald-300 text-[10px] px-1 rounded border border-emerald-800 uppercase">You</span>}
                </div>
                <div className="text-xs text-slate-500 font-mono">Level {player.level} Scout</div>
              </div>
              
              <div className="text-right">
                <div className="font-mono text-yellow-500 font-bold">{player.score.toLocaleString()}</div>
                <div className="text-[10px] text-slate-600 uppercase">Score</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Global Chat */}
      <div className="lg:col-span-1 flex flex-col bg-slate-900 rounded-xl border border-slate-800 shadow-lg overflow-hidden">
         <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center gap-2">
            <MessageSquare size={18} className="text-slate-400" />
            <h3 className="font-bold text-slate-200">Campfire Chat</h3>
            <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded text-slate-400 flex items-center gap-1">
               <Users size={10} /> {players.length} Online
            </span>
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {messages.map((msg) => (
               <div key={msg.id} className={`flex flex-col ${msg.isSystem ? 'items-center' : 'items-start'}`}>
                  {msg.isSystem ? (
                     <span className="text-[10px] uppercase text-slate-500 font-bold bg-slate-800/50 px-2 py-0.5 rounded-full my-2">{msg.text}</span>
                  ) : (
                     <div className="max-w-[90%]">
                        <div className="flex items-baseline gap-2 mb-0.5">
                           <span className={`text-xs font-bold ${msg.sender === 'Me' ? 'text-emerald-400' : 'text-indigo-400'}`}>{msg.sender}</span>
                           <span className="text-[10px] text-slate-600">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div className={`text-sm p-2 rounded-lg ${msg.sender === 'Me' ? 'bg-emerald-900/30 text-slate-200' : 'bg-slate-800 text-slate-300'}`}>
                           {msg.text}
                        </div>
                     </div>
                  )}
               </div>
            ))}
            <div ref={chatEndRef} />
         </div>

         <form onSubmit={handleSendMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input 
               type="text" 
               value={newMessage}
               onChange={(e) => setNewMessage(e.target.value)}
               placeholder="Say something..."
               className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 p-2 rounded text-white">
               <Send size={16} />
            </button>
         </form>
      </div>
    </div>
  );
};
