"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GAME_CONFIG = exports.INITIAL_PLAYER_STATS = exports.SKILL_DEFINITIONS = void 0;
// Skill definitions
exports.SKILL_DEFINITIONS = [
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
exports.INITIAL_PLAYER_STATS = {
    maxHp: 100,
    maxEnergy: 100,
    baseDefense: 10,
    energyRegen: 5, // per second
};
exports.GAME_CONFIG = {
    arenaWidth: 800,
    arenaHeight: 600,
    playerSpeed: 5,
    tickRate: 60, // updates per second
};
//# sourceMappingURL=types.js.map