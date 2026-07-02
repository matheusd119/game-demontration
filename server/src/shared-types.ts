// Shared types for Arena Nexus game
export interface Player {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  defense: number;
  position: Position;
  avatar?: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface Skill {
  id: string;
  key: 'Q' | 'E' | 'R';
  name: string;
  description: string;
  damage: number;
  energyCost: number;
  cooldown: number; // in seconds
  currentCooldown: number;
  type: 'damage' | 'heal' | 'buff' | 'debuff';
}

export interface GameState {
  players: Record<string, Player>;
  skills: Record<string, Skill[]>;
  status: 'waiting' | 'playing' | 'finished';
  winner?: string;
  startTime?: number;
  endTime?: number;
}

export interface GameEvent {
  type: EventType;
  payload: any;
  timestamp: number;
}

export type EventType = 
  | 'PLAYER_JOIN'
  | 'PLAYER_LEAVE'
  | 'GAME_START'
  | 'GAME_END'
  | 'ATTACK'
  | 'SKILL_USE'
  | 'DAMAGE_TAKEN'
  | 'HEAL'
  | 'ENERGY_CHANGE'
  | 'COOLDOWN_UPDATE'
  | 'CHAT_MESSAGE'
  | 'PLAYER_MOVE';

export interface SocketEvents {
  // Client to Server
  'join_game': (data: JoinGameData) => void;
  'leave_game': () => void;
  'attack': (data: AttackData) => void;
  'use_skill': (data: SkillUseData) => void;
  'move_player': (data: MoveData) => void;
  'chat_message': (data: ChatData) => void;
  'find_match': () => void;
  'cancel_match': () => void;

  // Server to Client
  'game_state': (state: GameState) => void;
  'game_event': (event: GameEvent) => void;
  'match_found': (data: MatchData) => void;
  'matchmaking_error': (error: string) => void;
  'player_joined': (player: Player) => void;
  'player_left': (playerId: string) => void;
}

export interface JoinGameData {
  playerName: string;
}

export interface AttackData {
  targetId: string;
}

export interface SkillUseData {
  skillKey: 'Q' | 'E' | 'R';
  targetId: string;
}

export interface MoveData {
  x: number;
  y: number;
}

export interface ChatData {
  message: string;
}

export interface MatchData {
  opponent: Player;
  gameId: string;
}

export interface MatchHistoryEntry {
  id: string;
  player1Name: string;
  player2Name: string;
  winnerId: string;
  duration: number;
  date: Date;
}

export interface LeaderboardEntry {
  playerId: string;
  playerName: string;
  wins: number;
  losses: number;
  winRate: number;
  rating: number;
}

// Skill definitions
export const SKILL_DEFINITIONS: Omit<Skill, 'currentCooldown'>[] = [
  {
    id: 'quick_strike',
    key: 'Q',
    name: 'Quick Strike',
    description: 'A fast attack dealing moderate damage',
    damage: 15,
    energyCost: 20,
    cooldown: 3,
    type: 'damage',
  },
  {
    id: 'power_blast',
    key: 'E',
    name: 'Power Blast',
    description: 'A powerful attack with high damage',
    damage: 30,
    energyCost: 40,
    cooldown: 6,
    type: 'damage',
  },
  {
    id: 'ultimate_nexus',
    key: 'R',
    name: 'Nexus Ultimate',
    description: 'Devastating ultimate ability',
    damage: 50,
    energyCost: 80,
    cooldown: 12,
    type: 'damage',
  },
];

export const INITIAL_PLAYER_STATS = {
  maxHp: 100,
  maxEnergy: 100,
  baseDefense: 10,
  energyRegen: 5, // per second
};

export const GAME_CONFIG = {
  arenaWidth: 800,
  arenaHeight: 600,
  playerSpeed: 5,
  tickRate: 60, // updates per second
};
