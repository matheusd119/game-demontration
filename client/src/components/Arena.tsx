import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { SKILL_DEFINITIONS, GAME_CONFIG } from '../types/shared';

interface ArenaProps {
  onGameEnd: () => void;
}

export const Arena = ({ onGameEnd }: ArenaProps) => {
  const { gameState, playerId, attack, useSkill, movePlayer, skills, damageNumbers } = useGame();
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  // Handle keyboard input for movement and skills
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState || gameState.status !== 'playing') return;

      const player = playerId ? gameState.players[playerId] : null;
      const opponent = Object.values(gameState.players).find(p => p.id !== playerId);

      if (!player || !opponent) return;

      // Movement with WASD or Arrow keys
      const speed = GAME_CONFIG.playerSpeed * 3;
      let newX = player.position.x;
      let newY = player.position.y;

      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          newY = Math.max(0, player.position.y - speed);
          break;
        case 's':
        case 'arrowdown':
          newY = Math.min(GAME_CONFIG.arenaHeight, player.position.y + speed);
          break;
        case 'a':
        case 'arrowleft':
          newX = Math.max(0, player.position.x - speed);
          break;
        case 'd':
        case 'arrowright':
          newX = Math.min(GAME_CONFIG.arenaWidth, player.position.x + speed);
          break;
        case 'q':
        case 'e':
        case 'r':
          const skillKey = e.key.toUpperCase() as 'Q' | 'E' | 'R';
          useSkill(skillKey, opponent.id);
          break;
        case ' ':
          // Space bar for basic attack
          attack(opponent.id);
          break;
      }

      if (newX !== player.position.x || newY !== player.position.y) {
        movePlayer(newX, newY);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, playerId, attack, useSkill, movePlayer]);

  // Auto-select opponent
  useEffect(() => {
    if (gameState && playerId) {
      const opponent = Object.values(gameState.players).find(p => p.id !== playerId);
      if (opponent) {
        setSelectedTarget(opponent.id);
      }
    }
  }, [gameState, playerId]);

  if (!gameState) return null;

  const player = playerId ? gameState.players[playerId] : null;
  const opponent = Object.values(gameState.players).find(p => p.id !== playerId);
  const playerSkills = playerId ? (skills[playerId] || SKILL_DEFINITIONS.map(s => ({ ...s, currentCooldown: 0, isReady: true }))) : [];

  const handleArenaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerId || !gameState) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * GAME_CONFIG.arenaWidth;
    const y = ((e.clientY - rect.top) / rect.height) * GAME_CONFIG.arenaHeight;

    movePlayer(x, y);
  };

  const getSkillColor = (key: string) => {
    switch (key) {
      case 'Q': return 'from-cyan-500 to-blue-600';
      case 'E': return 'from-purple-500 to-pink-600';
      case 'R': return 'from-orange-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-nexus-dark">
      {/* Top HUD - Player Stats */}
      <div className="flex justify-between items-start p-4 bg-gradient-to-b from-black/80 to-transparent">
        {/* Player Stats */}
        {player && (
          <div className="card-gaming p-4 w-80">
            <div className="flex items-center gap-3 mb-3">
              <div className="player-avatar w-12 h-12 text-xl font-bold">
                {player.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-lg">{player.name}</h3>
                <p className="text-xs text-gray-400">You</p>
              </div>
            </div>
            
            {/* Health Bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-red-400">HP</span>
                <span>{Math.round(player.hp)} / {player.maxHp}</span>
              </div>
              <div className="health-bar-container">
                <div 
                  className="health-bar-fill" 
                  style={{ width: `${(player.hp / player.maxHp) * 100}%` }}
                />
              </div>
            </div>

            {/* Energy Bar */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-cyan-400">Energy</span>
                <span>{Math.round(player.energy)} / {player.maxEnergy}</span>
              </div>
              <div className="energy-bar-container">
                <div 
                  className="energy-bar-fill" 
                  style={{ width: `${(player.energy / player.maxEnergy) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Game Status */}
        <div className="card-gaming px-6 py-3">
          <div className="text-center">
            <span className={`text-sm font-bold ${
              gameState.status === 'playing' ? 'text-green-400' :
              gameState.status === 'finished' ? 'text-red-400' :
              'text-yellow-400'
            }`}>
              {gameState.status.toUpperCase()}
            </span>
            {gameState.startTime && gameState.status === 'playing' && (
              <p className="text-xs text-gray-400 mt-1">
                {Math.floor((Date.now() - gameState.startTime) / 1000)}s elapsed
              </p>
            )}
          </div>
        </div>

        {/* Opponent Stats */}
        {opponent && (
          <div className="card-gaming p-4 w-80">
            <div className="flex items-center gap-3 mb-3">
              <div className="player-avatar enemy w-12 h-12 text-xl font-bold">
                {opponent.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-lg">{opponent.name}</h3>
                <p className="text-xs text-gray-400">Enemy</p>
              </div>
            </div>
            
            {/* Health Bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-red-400">HP</span>
                <span>{Math.round(opponent.hp)} / {opponent.maxHp}</span>
              </div>
              <div className="health-bar-container">
                <div 
                  className="health-bar-fill" 
                  style={{ width: `${(opponent.hp / opponent.maxHp) * 100}%` }}
                />
              </div>
            </div>

            {/* Energy Bar */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-cyan-400">Energy</span>
                <span>{Math.round(opponent.energy)} / {opponent.maxEnergy}</span>
              </div>
              <div className="energy-bar-container">
                <div 
                  className="energy-bar-fill" 
                  style={{ width: `${(opponent.energy / opponent.maxEnergy) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Arena */}
      <div className="flex-1 relative arena-background overflow-hidden">
        <div 
          className="absolute inset-4 neon-border cursor-crosshair"
          onClick={handleArenaClick}
        >
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-20">
            {[...Array(16)].map((_, i) => (
              <div key={`h-${i}`} className="absolute h-px bg-nexus-primary w-full" style={{ top: `${(i + 1) * 6.25}%` }} />
            ))}
            {[...Array(12)].map((_, i) => (
              <div key={`v-${i}`} className="absolute w-px bg-nexus-primary h-full" style={{ left: `${(i + 1) * 8.33}%` }} />
            ))}
          </div>

          {/* Players */}
          {Object.values(gameState.players).map(p => (
            <div
              key={p.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-100 ${
                p.id === playerId ? 'z-20' : 'z-10'
              }`}
              style={{
                left: `${(p.position.x / GAME_CONFIG.arenaWidth) * 100}%`,
                top: `${(p.position.y / GAME_CONFIG.arenaHeight) * 100}%`,
              }}
            >
              <div className={`player-avatar w-16 h-16 ${p.id !== playerId ? 'enemy' : ''}`}>
                <span className="text-2xl font-bold">{p.name.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                <span className="text-xs font-bold bg-black/60 px-2 py-1 rounded">
                  {p.name}
                </span>
              </div>
              
              {/* Mini health bar above player */}
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-20">
                <div className="health-bar-container h-2">
                  <div 
                    className="health-bar-fill" 
                    style={{ width: `${(p.hp / p.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Damage Numbers */}
          {damageNumbers.map(dn => (
            <div
              key={dn.id}
              className="damage-number absolute transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${(dn.x / GAME_CONFIG.arenaWidth) * 100}%`,
                top: `${(dn.y / GAME_CONFIG.arenaHeight) * 100}%`,
              }}
            >
              -{dn.value}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom HUD - Skills */}
      <div className="bg-gradient-to-t from-black/90 to-transparent p-4">
        <div className="flex justify-center items-center gap-4">
          {playerSkills.map((skill) => {
            const cooldownRemaining = skill.currentCooldown || 0;
            const isOnCooldown = cooldownRemaining > 0;

            return (
              <button
                key={skill.key}
                disabled={isOnCooldown || (player && player.energy < skill.energyCost)}
                onClick={() => opponent && useSkill(skill.key, opponent.id)}
                className={`skill-button relative w-20 h-20 rounded-xl bg-gradient-to-br ${getSkillColor(skill.key)} 
                  flex flex-col items-center justify-center border-2 border-white/20
                  disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span className="text-2xl font-bold font-orbitron">{skill.key}</span>
                <span className="text-xs mt-1">{skill.name}</span>
                
                {/* Cooldown overlay */}
                {isOnCooldown && (
                  <div 
                    className="cooldown-overlay absolute inset-0 bg-black/70 rounded-xl flex items-center justify-center"
                    style={{ height: '100%' }}
                  >
                    <span className="text-white font-bold text-lg">
                      {cooldownRemaining.toFixed(1)}
                    </span>
                  </div>
                )}

                {/* Energy cost */}
                <div className="absolute -bottom-6 text-xs text-cyan-400">
                  ⚡ {skill.energyCost}
                </div>
              </button>
            );
          })}
        </div>

        {/* Controls hint */}
        <div className="text-center mt-6 text-xs text-gray-400">
          <span className="mx-2">WASD/Arrows: Move</span>
          <span className="mx-2">|</span>
          <span className="mx-2">Q/E/R: Skills</span>
          <span className="mx-2">|</span>
          <span className="mx-2">Space: Attack</span>
        </div>
      </div>

      {/* Game Over Overlay */}
      {gameState.status === 'finished' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="card-gaming p-8 text-center max-w-md">
            <h2 className={`text-4xl font-bold mb-4 glow-text ${
              gameState.winner === playerId ? 'text-nexus-success' : 'text-nexus-danger'
            }`}>
              {gameState.winner === playerId ? 'VICTORY' : 'DEFEAT'}
            </h2>
            <p className="text-gray-400 mb-6">
              {gameState.winner === playerId 
                ? 'Congratulations! You defeated your opponent!' 
                : 'Better luck next time!'}
            </p>
            <button
              onClick={onGameEnd}
              className="btn-primary w-full"
            >
              Return to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
