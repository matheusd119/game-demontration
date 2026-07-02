import mongoose from 'mongoose';

const matchHistorySchema = new mongoose.Schema({
  player1Id: { type: String, required: true },
  player1Name: { type: String, required: true },
  player2Id: { type: String, required: true },
  player2Name: { type: String, required: true },
  winnerId: { type: String, required: true },
  duration: { type: Number, required: true }, // in seconds
  date: { type: Date, default: Date.now },
});

export const MatchHistory = mongoose.model('MatchHistory', matchHistorySchema);

const leaderboardSchema = new mongoose.Schema({
  playerId: { type: String, required: true, unique: true },
  playerName: { type: String, required: true },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  rating: { type: Number, default: 1000 },
});

export const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);
