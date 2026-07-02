import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { 
  Player, 
  GameState, 
  GameEvent, 
  Skill, 
  SKILL_DEFINITIONS, 
  INITIAL_PLAYER_STATS,
  GAME_CONFIG,
  SocketEvents,
  JoinGameData,
  AttackData,
  SkillUseData,
  MoveData,
  ChatData
} from '../../../shared/types.js';

interface GameRoom {
  id: string;
  players: Map<string, Player>;
  state: GameState;
  skillCooldowns: Map<string, Map<string, number>>; // playerId -> skillId -> timestamp
  createdAt: number;
  startTime?: number;
}

interface QueuedPlayer {
  socketId: string;
  playerName: string;
  queuedAt: number;
}

// In-memory storage (can be replaced with database)
const gameRooms = new Map<string, GameRoom>();
const playerSockets = new Map<string, string>(); // playerId -> socketId
const matchmakingQueue = new Map<string, QueuedPlayer>();

export const initializeSocketHandlers = (io: Server): void => {
  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Player connected: ${socket.id}`);

    // Handle player joining
    socket.on('join_game', handleJoinGame(socket, io));

    // Handle finding match
    socket.on('find_match', handleFindMatch(socket, io));

    // Handle cancel matchmaking
    socket.on('cancel_match', handleCancelMatch(socket, io));

    // Handle attack
    socket.on('attack', handleAttack(socket, io));

    // Handle skill use
    socket.on('use_skill', handleSkillUse(socket, io));

    // Handle player movement
    socket.on('move_player', handlePlayerMove(socket, io));

    // Handle chat message
    socket.on('chat_message', handleChatMessage(socket, io));

    // Handle disconnect
    socket.on('disconnect', handleDisconnect(socket, io));
  });
};

const handleJoinGame = (socket: Socket, io: Server) => {
  return (data: JoinGameData) => {
    const playerId = uuidv4();
    
    const player: Player = createNewPlayer(playerId, data.playerName);
    
    // Store player-socket mapping
    playerSockets.set(playerId, socket.id);
    
    // Create or join a lobby
    let room = findAvailableRoom();
    
    if (!room) {
      room = createGameRoom();
    }
    
    room.players.set(playerId, player);
    socket.join(room.id);
    
    // Initialize skills for this player
    room.skillCooldowns.set(playerId, new Map());
    
    // Broadcast player joined
    io.to(room.id).emit('player_joined', player);
    
    // Send current game state
    io.to(room.id).emit('game_state', room.state);
    
    console.log(`👤 Player ${data.playerName} joined room ${room.id}`);
  };
};

const handleFindMatch = (socket: Socket, io: Server) => {
  return () => {
    const playerId = Array.from(playerSockets.entries())
      .find(([_, socketId]) => socketId === socket.id)?.[0];
    
    if (!playerId) return;
    
    const player = getRoomPlayer(playerId);
    if (!player) return;
    
    // Add to matchmaking queue
    matchmakingQueue.set(socket.id, {
      socketId: socket.id,
      playerName: player.name,
      queuedAt: Date.now(),
    });
    
    console.log(`🔍 Player ${player.name} entered matchmaking`);
    
    // Check for match
    checkMatchmaking(io);
  };
};

const handleCancelMatch = (socket: Socket, io: Server) => {
  return () => {
    matchmakingQueue.delete(socket.id);
    console.log(`❌ Player cancelled matchmaking: ${socket.id}`);
  };
};

const handleAttack = (socket: Socket, io: Server) => {
  return (data: AttackData) => {
    const playerId = getPlayerIdBySocket(socket.id);
    if (!playerId) return;
    
    const room = getPlayerRoom(playerId);
    if (!room || room.state.status !== 'playing') return;
    
    const attacker = room.players.get(playerId);
    const target = room.players.get(data.targetId);
    
    if (!attacker || !target) return;
    
    // Calculate damage (basic attack)
    const baseDamage = 10;
    const damage = Math.max(1, baseDamage - target.defense / 2);
    
    // Apply damage
    target.hp = Math.max(0, target.hp - damage);
    
    // Create game event
    const event: GameEvent = {
      type: 'ATTACK',
      payload: {
        attackerId: playerId,
        targetId: data.targetId,
        damage: Math.round(damage),
      },
      timestamp: Date.now(),
    };
    
    // Emit event
    io.to(room.id).emit('game_event', event);
    io.to(room.id).emit('game_state', room.state);
    
    // Check for victory
    checkVictory(room, io);
    
    console.log(`⚔️ ${attacker.name} attacked ${target.name} for ${Math.round(damage)} damage`);
  };
};

const handleSkillUse = (socket: Socket, io: Server) => {
  return (data: SkillUseData) => {
    const playerId = getPlayerIdBySocket(socket.id);
    if (!playerId) return;
    
    const room = getPlayerRoom(playerId);
    if (!room || room.state.status !== 'playing') return;
    
    const caster = room.players.get(playerId);
    const target = room.players.get(data.targetId);
    
    if (!caster || !target) return;
    
    // Find skill definition
    const skillDef = SKILL_DEFINITIONS.find(s => s.key === data.skillKey);
    if (!skillDef) return;
    
    // Check cooldown
    const cooldowns = room.skillCooldowns.get(playerId);
    const lastUse = cooldowns?.get(skillDef.id);
    const now = Date.now();
    
    if (lastUse && now - lastUse < skillDef.cooldown * 1000) {
      return; // Skill on cooldown
    }
    
    // Check energy
    if (caster.energy < skillDef.energyCost) {
      return; // Not enough energy
    }
    
    // Use skill
    caster.energy -= skillDef.energyCost;
    
    // Apply skill effect
    if (skillDef.type === 'damage') {
      const damage = Math.max(1, skillDef.damage - target.defense / 3);
      target.hp = Math.max(0, target.hp - damage);
      
      const event: GameEvent = {
        type: 'SKILL_USE',
        payload: {
          casterId: playerId,
          targetId: data.targetId,
          skillKey: data.skillKey,
          skillName: skillDef.name,
          damage: Math.round(damage),
        },
        timestamp: Date.now(),
      };
      
      io.to(room.id).emit('game_event', event);
    }
    
    // Set cooldown
    if (cooldowns) {
      cooldowns.set(skillDef.id, now);
    }
    
    io.to(room.id).emit('game_state', room.state);
    
    // Check for victory
    checkVictory(room, io);
    
    console.log(`✨ ${caster.name} used ${skillDef.name} on ${target.name}`);
  };
};

const handlePlayerMove = (socket: Socket, io: Server) => {
  return (data: MoveData) => {
    const playerId = getPlayerIdBySocket(socket.id);
    if (!playerId) return;
    
    const room = getPlayerRoom(playerId);
    if (!room) return;
    
    const player = room.players.get(playerId);
    if (!player) return;
    
    // Update position with bounds checking
    player.position.x = Math.max(0, Math.min(GAME_CONFIG.arenaWidth, data.x));
    player.position.y = Math.max(0, Math.min(GAME_CONFIG.arenaHeight, data.y));
    
    const event: GameEvent = {
      type: 'PLAYER_MOVE',
      payload: {
        playerId,
        position: player.position,
      },
      timestamp: Date.now(),
    };
    
    io.to(room.id).emit('game_event', event);
    io.to(room.id).emit('game_state', room.state);
  };
};

const handleChatMessage = (socket: Socket, io: Server) => {
  return (data: ChatData) => {
    const playerId = getPlayerIdBySocket(socket.id);
    if (!playerId) return;
    
    const room = getPlayerRoom(playerId);
    if (!room) return;
    
    const player = room.players.get(playerId);
    if (!player) return;
    
    const event: GameEvent = {
      type: 'CHAT_MESSAGE',
      payload: {
        playerId,
        playerName: player.name,
        message: data.message,
      },
      timestamp: Date.now(),
    };
    
    io.to(room.id).emit('game_event', event);
  };
};

const handleDisconnect = (socket: Socket, io: Server) => {
  return () => {
    const playerId = getPlayerIdBySocket(socket.id);
    
    // Remove from matchmaking queue
    matchmakingQueue.delete(socket.id);
    
    if (playerId) {
      const room = getPlayerRoom(playerId);
      
      if (room) {
        room.players.delete(playerId);
        playerSockets.delete(playerId);
        
        // If game was playing, declare other player as winner
        if (room.state.status === 'playing') {
          const remainingPlayers = Array.from(room.players.values());
          if (remainingPlayers.length > 0) {
            room.state.status = 'finished';
            room.state.winner = remainingPlayers[0].id;
            room.state.endTime = Date.now();
            
            io.to(room.id).emit('game_state', room.state);
            
            const event: GameEvent = {
              type: 'GAME_END',
              payload: {
                winnerId: remainingPlayers[0].id,
                reason: 'opponent_disconnected',
              },
              timestamp: Date.now(),
            };
            
            io.to(room.id).emit('game_event', event);
          }
        }
        
        // Clean up empty rooms
        if (room.players.size === 0) {
          gameRooms.delete(room.id);
        }
      }
    }
    
    console.log(`🔌 Player disconnected: ${socket.id}`);
  };
};

// Helper functions
const createNewPlayer = (id: string, name: string): Player => ({
  id,
  name,
  hp: INITIAL_PLAYER_STATS.maxHp,
  maxHp: INITIAL_PLAYER_STATS.maxHp,
  energy: INITIAL_PLAYER_STATS.maxEnergy,
  maxEnergy: INITIAL_PLAYER_STATS.maxEnergy,
  defense: INITIAL_PLAYER_STATS.baseDefense,
  position: {
    x: GAME_CONFIG.arenaWidth / 2 + (Math.random() - 0.5) * 200,
    y: GAME_CONFIG.arenaHeight / 2 + (Math.random() - 0.5) * 200,
  },
});

const createGameRoom = (): GameRoom => {
  const roomId = uuidv4();
  const room: GameRoom = {
    id: roomId,
    players: new Map(),
    state: {
      players: {},
      skills: {},
      status: 'waiting',
    },
    skillCooldowns: new Map(),
    createdAt: Date.now(),
  };
  
  gameRooms.set(roomId, room);
  return room;
};

const findAvailableRoom = (): GameRoom | undefined => {
  for (const room of gameRooms.values()) {
    if (room.players.size < 2 && room.state.status === 'waiting') {
      return room;
    }
  }
  return undefined;
};

const getPlayerIdBySocket = (socketId: string): string | undefined => {
  return Array.from(playerSockets.entries())
    .find(([_, sid]) => sid === socketId)?.[0];
};

const getPlayerRoom = (playerId: string): GameRoom | undefined => {
  for (const room of gameRooms.values()) {
    if (room.players.has(playerId)) {
      return room;
    }
  }
  return undefined;
};

const getRoomPlayer = (playerId: string): Player | undefined => {
  const room = getPlayerRoom(playerId);
  return room?.players.get(playerId);
};

const checkMatchmaking = (io: Server) => {
  if (matchmakingQueue.size < 2) return;
  
  const queueArray = Array.from(matchmakingQueue.values());
  const player1 = queueArray[0];
  const player2 = queueArray[1];
  
  // Create game room
  const room = createGameRoom();
  
  // Create players
  const p1: Player = createNewPlayer(uuidv4(), player1.playerName);
  const p2: Player = createNewPlayer(uuidv4(), player2.playerName);
  
  // Position players on opposite sides
  p1.position.x = GAME_CONFIG.arenaWidth * 0.25;
  p2.position.x = GAME_CONFIG.arenaWidth * 0.75;
  
  room.players.set(p1.id, p1);
  room.players.set(p2.id, p2);
  room.skillCooldowns.set(p1.id, new Map());
  room.skillCooldowns.set(p2.id, new Map());
  
  // Update socket mappings
  playerSockets.set(p1.id, player1.socketId);
  playerSockets.set(p2.id, player2.socketId);
  
  // Join rooms
  const socket1 = io.sockets.sockets.get(player1.socketId);
  const socket2 = io.sockets.sockets.get(player2.socketId);
  
  if (socket1) socket1.join(room.id);
  if (socket2) socket2.join(room.id);
  
  // Remove from queue
  matchmakingQueue.delete(player1.socketId);
  matchmakingQueue.delete(player2.socketId);
  
  // Start game
  room.state.status = 'playing';
  room.state.startTime = Date.now();
  
  // Notify players
  io.to(room.id).emit('match_found', {
    opponent: p2,
    gameId: room.id,
  });
  
  io.to(room.id).emit('game_state', room.state);
  
  const event: GameEvent = {
    type: 'GAME_START',
    payload: {
      player1: p1,
      player2: p2,
    },
    timestamp: Date.now(),
  };
  
  io.to(room.id).emit('game_event', event);
  
  console.log(`🎮 Match started in room ${room.id}: ${p1.name} vs ${p2.name}`);
};

const checkVictory = (room: GameRoom, io: Server) => {
  const players = Array.from(room.players.values());
  
  for (const player of players) {
    if (player.hp <= 0) {
      room.state.status = 'finished';
      room.state.endTime = Date.now();
      
      const winner = players.find(p => p.id !== player.id);
      room.state.winner = winner?.id;
      
      const event: GameEvent = {
        type: 'GAME_END',
        payload: {
          winnerId: room.state.winner,
          loserId: player.id,
          reason: 'hp_depleted',
        },
        timestamp: Date.now(),
      };
      
      io.to(room.id).emit('game_event', event);
      io.to(room.id).emit('game_state', room.state);
      
      console.log(`🏆 Game ended! Winner: ${winner?.name}`);
      break;
    }
  }
};

// Energy regeneration interval
setInterval(() => {
  for (const room of gameRooms.values()) {
    if (room.state.status === 'playing') {
      for (const player of room.players.values()) {
        if (player.hp > 0 && player.energy < player.maxEnergy) {
          player.energy = Math.min(
            player.maxEnergy,
            player.energy + INITIAL_PLAYER_STATS.energyRegen / (GAME_CONFIG.tickRate / 1000)
          );
        }
      }
    }
  }
}, 1000 / GAME_CONFIG.tickRate);

let ioInstance: Server | null = null;
