
export enum GameView {
  CAMP = 'CAMP',
  MAP = 'MAP',
  MISSIONS = 'MISSIONS',
  LEADERBOARD = 'LEADERBOARD',
  UPLOAD = 'UPLOAD',
  STORE = 'STORE',
  HOMEWORK = 'HOMEWORK',
}

export interface ResourceState {
  wood: number;
  food: number;
  gems: number;
  gold: number;
  xp: number;
  level: number;
  day: number;
}

export interface Mission {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'boss';
  reward: {
    wood: number;
    food: number;
    xp: number;
    gold: number;
  };
  isCompleted: boolean;
  topic: string;
}

export interface MapZone {
  id: number;
  name: string;
  description: string;
  requiredLevel: number;
  isUnlocked: boolean;
  costToUnlock: number; // in gems
  secretFound: boolean;
}

export interface Player {
  id: string;
  name: string;
  level: number;
  score: number;
  isUser: boolean;
  avatar: string;
}

export interface Secret {
  title: string;
  lore: string;
  riddle: string;
  solution: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji or icon name
  unlockedAt?: Date;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  type: 'buff' | 'cosmetic' | 'tool';
  effect?: string;
  purchased: boolean;
}

export interface HomeworkAnalysis {
  summary: string;
  objectives: string[];
  keyConcepts: Array<{ concept: string; explanation: string }>;
  examPrep: string[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: Date;
  isSystem?: boolean;
}
