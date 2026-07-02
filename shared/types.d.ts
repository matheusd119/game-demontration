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
    cooldown: number;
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
export type EventType = 'PLAYER_JOIN' | 'PLAYER_LEAVE' | 'GAME_START' | 'GAME_END' | 'ATTACK' | 'SKILL_USE' | 'DAMAGE_TAKEN' | 'HEAL' | 'ENERGY_CHANGE' | 'COOLDOWN_UPDATE' | 'CHAT_MESSAGE' | 'PLAYER_MOVE';
export interface SocketEvents {
    'join_game': (data: JoinGameData) => void;
    'leave_game': () => void;
    'attack': (data: AttackData) => void;
    'use_skill': (data: SkillUseData) => void;
    'move_player': (data: MoveData) => void;
    'chat_message': (data: ChatData) => void;
    'find_match': () => void;
    'cancel_match': () => void;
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
export declare const SKILL_DEFINITIONS: Omit<Skill, 'currentCooldown'>[];
export declare const INITIAL_PLAYER_STATS: {
    maxHp: number;
    maxEnergy: number;
    baseDefense: number;
    energyRegen: number;
};
export declare const GAME_CONFIG: {
    arenaWidth: number;
    arenaHeight: number;
    playerSpeed: number;
    tickRate: number;
};
//# sourceMappingURL=types.d.ts.map