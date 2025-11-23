
import React, { useState } from 'react';
import { Mission } from '../types';
import { CheckCircle, Circle, AlertTriangle, ShieldCheck, Coins } from 'lucide-react';

interface MissionsProps {
  missions: Mission[];
  onComplete: (missionId: string, success: boolean) => void;
}

export const Missions: React.FC<MissionsProps> = ({ missions, onComplete }) => {
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    if (activeMission && selectedOption !== null) {
      const correct = selectedOption === activeMission.correctAnswerIndex;
      setIsCorrect(correct);
      setShowResult(true);
      if (correct) {
        setTimeout(() => {
          onComplete(activeMission.id, true);
          handleClose();
        }, 2000);
      }
    }
  };

  const handleClose = () => {
    setActiveMission(null);
    setSelectedOption(null);
    setShowResult(false);
  };

  const availableMissions = missions.filter(m => !m.isCompleted);
  const completedMissions = missions.filter(m => m.isCompleted);

  if (activeMission) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded ${
              activeMission.difficulty === 'hard' ? 'bg-red-900 text-red-300' : 'bg-emerald-900 text-emerald-300'
            }`}>
              {activeMission.difficulty} Encounter
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-white mt-3">{activeMission.question}</h2>
          </div>
        </div>

        <div className="space-y-3 mb-8">
          {activeMission.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={showResult}
              className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between group ${
                showResult && idx === activeMission.correctAnswerIndex
                  ? 'bg-emerald-900/50 border-emerald-500 text-emerald-100'
                  : showResult && idx === selectedOption && idx !== activeMission.correctAnswerIndex
                  ? 'bg-red-900/50 border-red-500 text-red-100'
                  : selectedOption === idx
                  ? 'bg-slate-800 border-yellow-500'
                  : 'bg-slate-900/50 border-slate-700 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${
                  selectedOption === idx ? 'border-yellow-500 text-yellow-500' : 'border-slate-600 text-slate-600'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <span>{option}</span>
              </div>
              {showResult && idx === activeMission.correctAnswerIndex && <CheckCircle size={20} className="text-emerald-500" />}
            </button>
          ))}
        </div>

        {showResult && (
          <div className={`p-4 rounded-lg mb-4 ${isCorrect ? 'bg-emerald-950/50 border border-emerald-900' : 'bg-red-950/50 border border-red-900'}`}>
            <p className="text-sm">{activeMission.explanation}</p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button onClick={handleClose} className="px-4 py-2 text-slate-400 hover:text-white">Retreat</button>
          {!showResult && (
            <button 
              onClick={handleSubmit}
              disabled={selectedOption === null}
              className="px-6 py-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
            >
              Attempt Action
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="text-yellow-500" />
          Active Threats
        </h2>
        {availableMissions.length === 0 ? (
          <div className="p-8 border border-dashed border-slate-700 rounded-lg text-center text-slate-500">
            The forest is quiet. Upload more syllabus content to find new threats.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {availableMissions.map(m => (
              <div key={m.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg hover:border-slate-500 transition-colors group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20">
                   <AlertTriangle size={64} />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-mono text-slate-400 uppercase">{m.topic}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${m.difficulty === 'hard' ? 'bg-red-900 text-red-200' : 'bg-slate-700 text-slate-300'}`}>{m.difficulty}</span>
                  </div>
                  <h3 className="font-semibold text-lg text-slate-200 mb-4 line-clamp-2">{m.question}</h3>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex gap-2 text-xs font-mono">
                      <span className="text-wood-400">+{m.reward.wood} Wood</span>
                      <span className="text-yellow-400 flex items-center gap-0.5">+{m.reward.gold} <Coins size={10}/></span>
                      <span className="text-blue-400">+{m.reward.xp} XP</span>
                    </div>
                    <button 
                      onClick={() => setActiveMission(m)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded shadow-lg shadow-emerald-900/20"
                    >
                      Engage
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {completedMissions.length > 0 && (
        <div className="opacity-60">
          <h2 className="text-xl font-bold text-slate-400 mb-4 flex items-center gap-2">
            <ShieldCheck className="text-emerald-800" />
            Conquered Challenges
          </h2>
          <div className="space-y-2">
            {completedMissions.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-slate-900/30 rounded border border-slate-800">
                <span className="text-slate-500 line-through text-sm">{m.question}</span>
                <CheckCircle size={16} className="text-emerald-800" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
