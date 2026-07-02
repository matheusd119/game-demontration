import { useState } from 'react';
import { useGame } from '../context/GameContext';

interface MenuProps {
  onGameStart: () => void;
}

export const Menu = ({ onGameStart }: MenuProps) => {
  const { isConnected, playerName, setPlayerName, joinGame, findMatch, cancelMatch, gameState } = useGame();
  const [isSearching, setIsSearching] = useState(false);

  const handleJoinAndFindMatch = () => {
    if (!playerName.trim()) return;
    
    joinGame();
    setTimeout(() => {
      findMatch();
      setIsSearching(true);
    }, 500);
  };

  const handleCancelSearch = () => {
    cancelMatch();
    setIsSearching(false);
  };

  // Auto-start game when match is found and game state changes to playing
  if (gameState && gameState.status === 'playing' && !isSearching) {
    onGameStart();
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-nexus-primary/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-nexus-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-nexus-accent/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-black mb-2 bg-gradient-to-r from-nexus-primary via-nexus-secondary to-nexus-accent bg-clip-text text-transparent glow-text">
            ARENA NEXUS
          </h1>
          <p className="text-xl text-gray-400 tracking-widest">REAL-TIME PvP BATTLE</p>
        </div>

        {/* Main Card */}
        <div className="card-gaming p-8 neon-border">
          {/* Connection Status */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
              {isConnected ? 'Server Connected' : 'Connecting...'}
            </span>
          </div>

          {/* Player Name Input */}
          <div className="mb-6">
            <label className="block text-sm font-bold mb-2 text-nexus-primary">
              ENTER YOUR NAME
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Warrior_X"
              maxLength={20}
              className="input-gaming w-full text-center text-lg"
              disabled={isSearching || !!gameState}
            />
          </div>

          {/* Action Buttons */}
          {!isSearching ? (
            <button
              onClick={handleJoinAndFindMatch}
              disabled={!isConnected || !playerName.trim() || !!gameState}
              className="btn-primary w-full py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              FIND MATCH
            </button>
          ) : (
            <div className="text-center">
              <div className="mb-4">
                <div className="inline-block relative">
                  <div className="w-16 h-16 border-4 border-nexus-primary/30 border-t-nexus-primary rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-nexus-primary rounded-full animate-ping opacity-75" />
                  </div>
                </div>
              </div>
              <p className="text-lg text-nexus-primary mb-4">SEARCHING FOR OPPONENT...</p>
              <button
                onClick={handleCancelSearch}
                className="btn-secondary w-full"
              >
                CANCEL SEARCH
              </button>
            </div>
          )}

          {/* Game Info */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <h3 className="text-sm font-bold text-gray-400 mb-4">HOW TO PLAY</h3>
            <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-white/10 rounded text-white font-mono">WASD</kbd>
                <span>Move</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-white/10 rounded text-white font-mono">SPACE</kbd>
                <span>Attack</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-white/10 rounded text-white font-mono">Q E R</kbd>
                <span>Skills</span>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-2 py-1 bg-white/10 rounded text-white font-mono">CLICK</kbd>
                <span>Navigate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Skills Preview */}
        <div className="card-gaming p-6 mt-4">
          <h3 className="text-sm font-bold text-gray-400 mb-4 text-center">COMBAT SKILLS</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-xl font-bold">Q</span>
              </div>
              <p className="text-xs font-bold">Quick Strike</p>
              <p className="text-xs text-gray-500">20 Energy</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <span className="text-xl font-bold">E</span>
              </div>
              <p className="text-xs font-bold">Power Blast</p>
              <p className="text-xs text-gray-500">40 Energy</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                <span className="text-xl font-bold">R</span>
              </div>
              <p className="text-xs font-bold">Ultimate</p>
              <p className="text-xs text-gray-500">80 Energy</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-xs text-gray-600">
          <p>Arena Nexus v1.0.0 | Built with React + Socket.IO</p>
        </div>
      </div>
    </div>
  );
};
