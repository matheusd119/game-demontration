import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { Player, GameState, GameEvent, SKILL_DEFINITIONS, SkillState, MatchData } from '../types/shared';

interface GameContextType {
  socket: Socket | null;
  isConnected: boolean;
  gameState: GameState | null;
  playerId: string | null;
  playerName: string;
  setPlayerName: (name: string) => void;
  joinGame: () => void;
  findMatch: () => void;
  cancelMatch: () => void;
  attack: (targetId: string) => void;
  useSkill: (skillKey: 'Q' | 'E' | 'R', targetId: string) => void;
  movePlayer: (x: number, y: number) => void;
  sendChatMessage: (message: string) => void;
  leaveGame: () => void;
  skills: Record<string, SkillState[]>;
  damageNumbers: Array<{ id: string; value: number; x: number; y: number; timestamp: number }>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [skills, setSkills] = useState<Record<string, SkillState[]>>({});
  const [damageNumbers, setDamageNumbers] = useState<Array<{ id: string; value: number; x: number; y: number; timestamp: number }>>([]);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('game_state', (state: GameState) => {
      setGameState(state);
      
      // Update skill cooldowns
      if (state.players && playerId) {
        const playerSkills = state.skills[playerId] || SKILL_DEFINITIONS.map(s => ({
          ...s,
          currentCooldown: 0,
          isReady: true,
        }));
        setSkills(prev => ({
          ...prev,
          [playerId]: playerSkills,
        }));
      }
    });

    newSocket.on('game_event', (event: GameEvent) => {
      handleGameEvent(event);
    });

    newSocket.on('match_found', (data: MatchData) => {
      console.log('🎯 Match found!', data);
    });

    newSocket.on('player_joined', (player: Player) => {
      console.log('👤 Player joined:', player.name);
    });

    newSocket.on('player_left', (playerId: string) => {
      console.log('👋 Player left:', playerId);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const handleGameEvent = useCallback((event: GameEvent) => {
    switch (event.type) {
      case 'ATTACK':
      case 'SKILL_USE':
        // Add damage number for visual feedback
        if (event.payload.damage) {
          const targetPlayer = gameState?.players[event.payload.targetId];
          if (targetPlayer) {
            setDamageNumbers(prev => [
              ...prev,
              {
                id: `${event.type}-${event.timestamp}`,
                value: event.payload.damage,
                x: targetPlayer.position.x,
                y: targetPlayer.position.y,
                timestamp: Date.now(),
              },
            ]);
            
            // Clean up old damage numbers after animation
            setTimeout(() => {
              setDamageNumbers(prev => prev.filter(dn => dn.id !== `${event.type}-${event.timestamp}`));
            }, 1000);
          }
        }
        break;
      case 'GAME_END':
        // Play victory/defeat sound
        break;
    }
  }, [gameState]);

  // Update skill cooldowns
  useEffect(() => {
    if (!socket || !gameState || !playerId) return;

    const interval = setInterval(() => {
      setSkills(prev => {
        const playerSkills = prev[playerId];
        if (!playerSkills) return prev;

        const updatedSkills = playerSkills.map(skill => {
          const room = Array.from(gameState.skills[playerId] || []);
          const skillData = room.find(s => s.key === skill.key);
          
          if (skillData && skillData.currentCooldown > 0) {
            const remaining = Math.max(0, skillData.currentCooldown - Date.now() / 1000);
            return {
              ...skill,
              currentCooldown: remaining,
              isReady: remaining <= 0,
            };
          }
          return skill;
        });

        return {
          ...prev,
          [playerId]: updatedSkills,
        };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [socket, gameState, playerId]);

  const joinGame = useCallback(() => {
    if (!socket || !playerName.trim()) return;
    
    socket.emit('join_game', { playerName: playerName.trim() });
  }, [socket, playerName]);

  const findMatch = useCallback(() => {
    if (!socket) return;
    socket.emit('find_match');
  }, [socket]);

  const cancelMatch = useCallback(() => {
    if (!socket) return;
    socket.emit('cancel_match');
  }, [socket]);

  const attack = useCallback((targetId: string) => {
    if (!socket) return;
    socket.emit('attack', { targetId });
  }, [socket]);

  const useSkill = useCallback((skillKey: 'Q' | 'E' | 'R', targetId: string) => {
    if (!socket) return;
    socket.emit('use_skill', { skillKey, targetId });
  }, [socket]);

  const movePlayer = useCallback((x: number, y: number) => {
    if (!socket) return;
    socket.emit('move_player', { x, y });
  }, [socket]);

  const sendChatMessage = useCallback((message: string) => {
    if (!socket) return;
    socket.emit('chat_message', { message });
  }, [socket]);

  const leaveGame = useCallback(() => {
    if (!socket) return;
    socket.emit('leave_game');
    setGameState(null);
    setPlayerId(null);
  }, [socket]);

  const value: GameContextType = {
    socket,
    isConnected,
    gameState,
    playerId,
    playerName,
    setPlayerName,
    joinGame,
    findMatch,
    cancelMatch,
    attack,
    useSkill,
    movePlayer,
    sendChatMessage,
    leaveGame,
    skills,
    damageNumbers,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
