# 🌊 Underwater Fish Hunter

A JavaScript-based 2D underwater fish shooting game that runs in the browser canvas.

## 🎮 Game Features

### Core Gameplay
- **Player Control**: Navigate your submarine using WASD keys
- **Shooting Mechanics**: Use SPACE to shoot bullets at fish
- **Health System**: Player health decreases when hit by aggressive fish
- **Scoring**: Earn points and money by shooting different types of fish
- **Shop System**: Buy different bullet types with earned money

### 🔫 Bullet Types (5 Different Types)
1. **Basic Bubble** - Free starter weapon
2. **Electric Torpedo** - Fast electric projectile ($50)
3. **Sonic Wave** - Piercing sonic blast ($75)
4. **Plasma Burst** - High damage plasma ($150)
5. **Homing Missile** - Seeks nearest target ($300)

### 🐟 Fish Types (5 Different Types)
1. **Small Guppy** - Fast and common (10 HP, 10 points)
2. **Colorful Angelfish** - Pretty but slow (25 HP, 25 points)
3. **Aggressive Piranha** - Fast and dangerous (30 HP, 40 points)
4. **Electric Eel** - Slow but tough (50 HP, 60 points)
5. **Giant Shark** - Massive and deadly (100 HP, 150 points)

### 💎 Treasure System
- **Health Crystals** - Restore player health
- **Money Chests** - Provide coins for purchases
- **Bullet Upgrades** - Unlock new weapon types
- Treasures spawn randomly throughout the ocean

### 🎵 Audio Features
- Synthesized sound effects for shooting, hits, and treasure collection
- Ambient underwater background music
- Different sound effects for each game action

## 🕹️ Controls

- **W/A/S/D** - Move submarine (up/left/down/right)
- **SPACE** - Shoot current bullet type
- **ESC** - Open/close weapon shop
- Game automatically pauses when shop is open

## 🏗️ Project Structure

```
my2DGame/
├── index.html          # Main HTML file
├── styles.css          # Game styling
├── requirements.txt    # Game specifications
├── js/
│   ├── game.js         # Main game engine
│   ├── player.js       # Player/submarine logic
│   ├── bullets.js      # Bullet system with 5 types
│   ├── fish.js         # Fish AI and rendering
│   ├── treasures.js    # Treasure spawning system
│   ├── audio.js        # Sound effects and music
│   └── ui.js           # User interface and shop
└── assets/
    ├── images/         # (For future sprite images)
    ├── sounds/         # (For future audio files)
    └── README.md       # Assets documentation
```

## 🚀 How to Run

1. **Open the game**: Simply open `index.html` in a modern web browser
2. **No server required**: The game runs entirely in the browser
3. **No external dependencies**: Uses only vanilla JavaScript and Canvas API

## 🎯 Game Objectives

- Survive as long as possible in the underwater environment
- Shoot different types of fish to earn points and money
- Collect treasures to restore health and unlock new weapons
- Avoid aggressive fish that can damage your submarine
- Use the shop to buy better weapons and improve your chances

## 🛠️ Technical Features

- **Pure JavaScript**: No external libraries or frameworks
- **Canvas Rendering**: Smooth 2D graphics using HTML5 Canvas
- **Object-Oriented Design**: Clean, modular code structure
- **Collision Detection**: Accurate hitboxes for all game objects
- **Particle Effects**: Visual feedback for hits and explosions
- **Responsive UI**: Clean interface with real-time stats
- **Audio Synthesis**: Web Audio API for sound generation

## 🎨 Visual Features

- **Underwater Atmosphere**: Gradient backgrounds with bubbles
- **Animated Fish**: Each fish type has unique appearance and behavior
- **Particle Effects**: Sparkles, trails, and hit effects
- **HUD Elements**: Health bar, score, money, and minimap
- **Shop Interface**: Visual bullet selection and purchasing

## 🎵 Audio Features

- **Background Music**: Ambient underwater atmosphere
- **Sound Effects**: Shooting, hitting, treasure pickup sounds
- **Dynamic Audio**: Web Audio API synthesis
- **Volume Control**: Adjustable music and SFX levels

## 🔧 Customization

The game is designed to be easily customizable:

- **Add new fish types**: Modify `FISH_TYPES` array in `fish.js`
- **Create new bullets**: Add to `BULLET_TYPES` array in `bullets.js`
- **Adjust difficulty**: Modify spawn rates and fish health values
- **Change visuals**: Update rendering functions for different appearances
- **Add power-ups**: Extend the treasure system

## 📱 Browser Compatibility

- Chrome, Firefox, Safari, Edge (modern versions)
- Requires HTML5 Canvas and Web Audio API support
- Works on desktop and mobile devices

## 🎮 Gameplay Tips

1. **Start Safe**: Learn fish movement patterns before engaging
2. **Collect Treasures**: Health and money are crucial for progression
3. **Upgrade Weapons**: Better bullets make survival much easier
4. **Watch Health**: Don't let aggressive fish corner you
5. **Use the Shop**: ESC key opens the weapon shop anytime

## 🔮 Future Enhancements

The game is structured to easily add:
- Sprite images to replace drawn shapes
- Additional fish and bullet types
- Boss battles and special events
- Save/load game progress
- Leaderboards and achievements
- Multiplayer capabilities

---

**Enjoy exploring the underwater world and happy fish hunting! 🐟🔫**