import { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Menu } from './components/Menu';
import { Arena } from './components/Arena';

const AppContent = () => {
  const [inGame, setInGame] = useState(false);
  const { gameState, leaveGame } = useGame();

  const handleGameStart = () => {
    setInGame(true);
  };

  const handleGameEnd = () => {
    leaveGame();
    setInGame(false);
  };

  return (
    <>
      {!inGame && <Menu onGameStart={handleGameStart} />}
      {inGame && <Arena onGameEnd={handleGameEnd} />}
    </>
  );
};

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
