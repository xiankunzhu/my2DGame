// Main Game Engine for Underwater Fish Hunter Game
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'paused', 'gameOver'
        this.score = 0;
        this.money = 0;
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // Game objects
        this.player = null;
        this.bulletManager = null;
        this.fishManager = null;
        this.treasureManager = null;
        
        // Player progression
        this.ownedBullets = [0]; // Start with basic bullet
        
        // Background
        this.backgroundOffset = 0;
        this.backgroundSpeed = 0.5;
        
        // Collision detection
        this.collisionChecks = 0;
        
        this.init();
    }
    
    init() {
        // Initialize game objects
        this.player = new Player(100, this.canvas.height / 2, this.canvas.width, this.canvas.height);
        this.bulletManager = new BulletManager();
        this.fishManager = new FishManager(this.canvas.width, this.canvas.height);
        this.treasureManager = new TreasureManager(this.canvas.width, this.canvas.height);
        
        // Start game loop
        this.gameState = 'playing';
        if (typeof audioManager !== 'undefined') {
            audioManager.playBackgroundMusic();
        }
        this.gameLoop();
    }
    
    gameLoop(currentTime = 0) {
        // Calculate delta time
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update game
        if (this.gameState === 'playing') {
            this.update(this.deltaTime);
        }
        
        // Render game
        this.render();
        
        // Continue game loop
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        // Update background
        this.backgroundOffset += this.backgroundSpeed * deltaTime;
        if (this.backgroundOffset > this.canvas.width) {
            this.backgroundOffset = 0;
        }
        
        // Update game objects
        this.player.update(deltaTime);
        this.bulletManager.update(deltaTime, this.fishManager.getFish());
        this.fishManager.update(deltaTime, this.player);
        this.treasureManager.update(deltaTime);
        
        // Update UI
        ui.update(deltaTime);
        ui.updateStats(this.player.health, this.score, this.money);
        
        // Collision detection
        this.handleCollisions();
        
        // Check game over
        if (this.player.health <= 0) {
            this.gameOver();
        }
    }
    
    handleCollisions() {
        const bullets = this.bulletManager.getBullets();
        const fish = this.fishManager.getFish();
        const treasures = this.treasureManager.getTreasures();
        
        // Bullet-Fish collisions
        bullets.forEach(bullet => {
            if (!bullet.active) return;
            
            fish.forEach(f => {
                if (!f.active) return;
                
                if (this.checkCollision(bullet.getCollisionBox(), f.getCollisionBox())) {
                    // Damage fish
                    const fishDied = f.takeDamage(bullet.type.damage);
                    bullet.active = false;
                    
                    if (fishDied) {
                        // Award score and money
                        this.addScore(f.type.score);
                        this.addMoney(f.type.money);
                        this.showFloatingText(f.x, f.y, `+${f.type.score}`, '#00ff00');
                    }
                }
            });
        });
        
        // Player-Treasure collisions
        treasures.forEach(treasure => {
            if (!treasure.active) return;
            
            if (this.checkCollision(this.player.getCollisionBox(), treasure.getCollisionBox())) {
                treasure.collect(this.player, this);
            }
        });
    }
    
    checkCollision(box1, box2) {
        return box1.x < box2.x + box2.width &&
               box1.x + box1.width > box2.x &&
               box1.y < box2.y + box2.height &&
               box1.y + box1.height > box2.y;
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background
        this.renderBackground();
        
        // Draw game objects
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            this.fishManager.render(this.ctx);
            this.treasureManager.render(this.ctx);
            this.bulletManager.render(this.ctx);
            this.player.render(this.ctx);
        }
        
        // Draw UI elements
        ui.renderFloatingTexts(this.ctx);
        ui.renderHUD(this.ctx, this.canvas.width, this.canvas.height);
        
        // Draw pause overlay if paused
        if (this.gameState === 'paused') {
            ui.showPauseOverlay(this.ctx, this.canvas.width, this.canvas.height);
        }
        
        // Draw instructions for new players
        ui.renderInstructions(this.ctx, this.canvas.width, this.canvas.height);
    }
    
    renderBackground() {
        // Create underwater gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#001a33');
        gradient.addColorStop(0.3, '#002a4a');
        gradient.addColorStop(0.7, '#003366');
        gradient.addColorStop(1, '#004466');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw animated bubbles
        this.renderBubbles();
        
        // Draw sea floor
        this.renderSeaFloor();
        
        // Draw underwater particles
        this.renderParticles();
    }
    
    renderBubbles() {
        this.ctx.save();
        this.ctx.globalAlpha = 0.3;
        
        for (let i = 0; i < 10; i++) {
            const x = (this.backgroundOffset + i * 120) % (this.canvas.width + 100);
            const y = 50 + Math.sin(this.lastTime * 0.001 + i) * 30;
            const size = 3 + Math.sin(this.lastTime * 0.002 + i) * 2;
            
            this.ctx.fillStyle = '#87ceeb';
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Bubble highlight
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    renderSeaFloor() {
        this.ctx.save();
        
        // Sea floor
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, this.canvas.height - 30, this.canvas.width, 30);
        
        // Sea floor details
        this.ctx.fillStyle = '#A0522D';
        for (let i = 0; i < this.canvas.width; i += 20) {
            const height = 5 + Math.sin(i * 0.1) * 3;
            this.ctx.fillRect(i, this.canvas.height - height, 15, height);
        }
        
        // Seaweed
        this.ctx.strokeStyle = '#228B22';
        this.ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
            const x = 100 + i * 200;
            const sway = Math.sin(this.lastTime * 0.002 + i) * 10;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.canvas.height - 30);
            this.ctx.quadraticCurveTo(x + sway, this.canvas.height - 80, x + sway * 0.5, this.canvas.height - 120);
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    renderParticles() {
        this.ctx.save();
        this.ctx.globalAlpha = 0.2;
        this.ctx.fillStyle = '#ffffff';
        
        for (let i = 0; i < 20; i++) {
            const x = (this.backgroundOffset * 0.3 + i * 60) % (this.canvas.width + 50);
            const y = 100 + Math.sin(this.lastTime * 0.001 + i * 0.5) * 200;
            const size = 1 + Math.random() * 2;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    addBullet(x, y, bulletType) {
        // Check if player has this bullet type
        if (this.ownedBullets.includes(bulletType)) {
            this.bulletManager.addBullet(x, y, bulletType);
            return true;
        }
        return false;
    }
    
    addScore(points) {
        this.score += points;
    }
    
    addMoney(amount) {
        this.money += amount;
    }
    
    buyBullet(bulletIndex) {
        const bulletType = BULLET_TYPES[bulletIndex];
        
        if (this.money >= bulletType.price && !this.ownedBullets.includes(bulletIndex)) {
            this.money -= bulletType.price;
            this.ownedBullets.push(bulletIndex);
            this.showFloatingText(this.canvas.width / 2, 100, `${bulletType.name} Purchased!`, '#00ff00');
            return true;
        }
        return false;
    }
    
    showFloatingText(x, y, text, color) {
        ui.addFloatingText(x, y, text, color);
    }
    
    pause() {
        this.gameState = 'paused';
    }
    
    resume() {
        this.gameState = 'playing';
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        ui.showGameOver(this.score);
    }
    
    restart() {
        // Reset game state
        this.score = 0;
        this.money = 0;
        this.ownedBullets = [0]; // Reset to basic bullet only
        
        // Reset game objects
        this.player = new Player(100, this.canvas.height / 2, this.canvas.width, this.canvas.height);
        this.bulletManager.clear();
        this.fishManager.clear();
        this.treasureManager.clear();
        
        // Clear floating texts
        ui.floatingTexts = [];
        
        // Restart background music
        if (typeof audioManager !== 'undefined') {
            audioManager.playBackgroundMusic();
        }
        
        // Resume playing
        this.gameState = 'playing';
    }
}

// Utility functions
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Initialize game when page loads
window.addEventListener('load', () => {
    // Create global game instance
    window.game = new Game();
    
    // Handle window focus/blur for pausing
    window.addEventListener('blur', () => {
        if (game.gameState === 'playing') {
            game.pause();
        }
    });
    
    window.addEventListener('focus', () => {
        if (game.gameState === 'paused') {
            // Don't auto-resume, let player choose
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', () => {
        // Could implement canvas resizing here if needed
    });
    
    console.log('🌊 Underwater Fish Hunter loaded successfully!');
    console.log('🎮 Controls: WASD to move, SPACE to shoot, ESC for shop');
    console.log('🐟 Shoot fish to earn points and money!');
    console.log('💎 Collect treasures for upgrades and health!');
});