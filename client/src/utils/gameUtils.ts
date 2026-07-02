import { SKILL_DEFINITIONS, Player, GameState, GameEvent } from '../../shared/types';

export interface SkillState extends Omit<typeof SKILL_DEFINITIONS[0], 'currentCooldown'> {
  currentCooldown: number;
  isReady: boolean;
}

export interface DamageNumber {
  id: string;
  value: number;
  x: number;
  y: number;
  timestamp: number;
}

export const formatTime = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${seconds}s`;
};

export const calculateHealthPercentage = (player: Player): number => {
  return (player.hp / player.maxHp) * 100;
};

export const calculateEnergyPercentage = (player: Player): number => {
  return (player.energy / player.maxEnergy) * 100;
};

export const getSkillCooldownRemaining = (skill: SkillState): number => {
  return Math.max(0, skill.currentCooldown - Date.now() / 1000);
};

export const getRelativePosition = (
  position: { x: number; y: number },
  arenaWidth: number,
  arenaHeight: number
): { left: string; top: string } => {
  return {
    left: `${(position.x / arenaWidth) * 100}%`,
    top: `${(position.y / arenaHeight) * 100}%`,
  };
};

export const playSound = (type: 'attack' | 'skill' | 'hit' | 'victory' | 'defeat') => {
  // Simple audio feedback using Web Audio API
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'attack':
      oscillator.frequency.value = 300;
      oscillator.type = 'square';
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case 'skill':
      oscillator.frequency.value = 500;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
    case 'hit':
      oscillator.frequency.value = 150;
      oscillator.type = 'sawtooth';
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
    case 'victory':
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      break;
    case 'defeat':
      oscillator.frequency.value = 200;
      oscillator.type = 'sawtooth';
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.8);
      break;
  }
};

export const getRandomColor = (): string => {
  const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444'];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
