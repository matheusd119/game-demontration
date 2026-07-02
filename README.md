# 🎮 Arena Nexus - Real-Time PvP Web Game

A professional full-stack multiplayer web game built with React, TypeScript, Node.js, and Socket.IO.

## ✨ Features

- **Real-time PvP Combat**: Battle against other players in real-time
- **Skill System**: 3 unique abilities (Q, E, R) with cooldowns
- **Health & Energy Management**: Strategic resource management
- **Matchmaking**: Automatic opponent pairing
- **Beautiful UI/UX**: Modern gaming interface with animations
- **Responsive Controls**: WASD/Arrow keys + Mouse support
- **Visual Feedback**: Damage numbers, health bars, skill effects
- **Sound Effects**: Web Audio API integration for game sounds

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Socket.IO Client** for real-time communication
- **Vite** for fast development and building

### Backend
- **Node.js** with Express
- **Socket.IO** for WebSocket communication
- **TypeScript** for type safety
- **MongoDB/Mongoose** for data persistence (optional)

## 📁 Project Structure

```
arena-nexus/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx         # Main app component
│   │   ├── main.tsx        # Entry point
│   │   └── index.css       # Global styles
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── sockets/        # Socket.IO handlers
│   │   └── index.ts        # Server entry point
│   ├── config/
│   │   └── database.ts     # Database configuration
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                 # Shared types
│   └── types.ts            # TypeScript interfaces
│
├── package.json            # Root package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- MongoDB (optional, server works without it)

### Installation

1. **Clone the repository**
   ```bash
   cd /workspace
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```
   
   Or install manually:
   ```bash
   # Install root dependencies
   npm install
   
   # Install client dependencies
   cd client && npm install
   
   # Install server dependencies
   cd ../server && npm install
   ```

3. **Configure environment variables** (optional)
   ```bash
   cd server
   cp .env.example .env
   # Edit .env if needed
   ```

### Running the Application

**Development Mode:**

From the root directory:
```bash
# Run both client and server concurrently
npm run dev
```

Or run separately:
```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
cd client
npm run dev
```

**Production Build:**

```bash
# Build client
cd client
npm run build

# Start server
cd ../server
npm start
```

### Accessing the Game

- **Client**: http://localhost:5173
- **Server API**: http://localhost:3001/api/health

## 🎮 How to Play

1. **Enter your name** in the main menu
2. **Click "FIND MATCH"** to search for an opponent
3. **Wait for matchmaking** to find another player
4. **Battle begins!** Use your skills to defeat your opponent

### Controls

| Key | Action |
|-----|--------|
| W/A/S/D or Arrow Keys | Move your character |
| Space | Basic Attack |
| Q | Quick Strike (20 Energy) |
| E | Power Blast (40 Energy) |
| R | Nexus Ultimate (80 Energy) |
| Mouse Click | Move to position |

### Skills

- **Quick Strike (Q)**: Fast attack dealing moderate damage
- **Power Blast (E)**: Powerful attack with high damage
- **Nexus Ultimate (R)**: Devastating ultimate ability with long cooldown

## 🏆 Game Mechanics

- **Health Points (HP)**: Depleted by enemy attacks. Reach 0 to lose.
- **Energy**: Regenerates over time. Required for skills.
- **Defense**: Reduces incoming damage.
- **Cooldowns**: Skills have cooldown periods after use.

## 🔌 Socket Events

### Client → Server
- `join_game`: Join a game lobby
- `find_match`: Enter matchmaking queue
- `cancel_match`: Leave matchmaking queue
- `attack`: Perform basic attack
- `use_skill`: Use a skill ability
- `move_player`: Move character position
- `chat_message`: Send chat message
- `leave_game`: Leave current game

### Server → Client
- `game_state`: Current game state update
- `game_event`: Game event notification
- `match_found`: Matchmaking success
- `player_joined`: Player joined lobby
- `player_left`: Player left lobby

## 📝 Code Quality

- **TypeScript**: Full type safety across the codebase
- **Clean Architecture**: Separation of concerns
- **React Hooks**: Proper use of useState, useEffect, useContext
- **Error Handling**: Graceful error handling throughout
- **Comments**: Well-documented code

## 🎨 UI Features

- Animated health and energy bars
- Skill cooldown overlays
- Damage number popups
- Neon glow effects
- Responsive design
- Gaming-themed typography

## 🔧 Customization

### Modify Game Balance

Edit `/shared/types.ts`:
```typescript
export const SKILL_DEFINITIONS = [
  {
    damage: 15,      // Change skill damage
    energyCost: 20,  // Change energy cost
    cooldown: 3,     // Change cooldown (seconds)
  },
  // ...
];

export const INITIAL_PLAYER_STATS = {
  maxHp: 100,        // Change max health
  maxEnergy: 100,    // Change max energy
  baseDefense: 10,   // Change base defense
};
```

### Modify Arena Size

Edit `/shared/types.ts`:
```typescript
export const GAME_CONFIG = {
  arenaWidth: 800,   // Change arena width
  arenaHeight: 600,  // Change arena height
  playerSpeed: 5,    // Change movement speed
};
```

## 🐛 Troubleshooting

**Connection Issues:**
- Ensure both client and server are running
- Check that ports 5173 and 3001 are available
- Verify CORS settings in server configuration

**Build Errors:**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript version compatibility

**MongoDB Connection:**
- The server works without MongoDB using in-memory storage
- To use MongoDB, ensure it's running and update `.env`

## 📄 License

MIT License - feel free to use this project for your portfolio!

## 👨‍💻 Author

Built as a professional portfolio piece demonstrating:
- Full-stack development skills
- Real-time communication expertise
- Modern React patterns
- Clean code architecture
- Gaming UI/UX design

---

**Enjoy battling in Arena Nexus! 🎮⚔️**
