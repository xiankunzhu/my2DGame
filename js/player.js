// Player System for Underwater Fish Hunter Game
class Player {
    constructor(x, y, canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 40;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        
        // Player stats
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.speed = 5;
        
        // Movement
        this.vx = 0;
        this.vy = 0;
        this.keys = {};
        
        // Shooting
        this.lastShotTime = 0;
        this.shootCooldown = 250; // milliseconds
        this.currentBulletType = 0; // Index of current bullet type
        
        // Visual effects
        this.hitFlash = 0;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Keyboard event listeners
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            // Prevent default behavior for game keys
            if (['w', 'a', 's', 'd', ' ', 'escape', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
                e.preventDefault();
            }
            
            // Resume audio context on first user interaction
            audioManager?.resumeAudioContext();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }
    
    update(deltaTime) {
        this.handleMovement();
        this.handleShooting();
        this.updateEffects(deltaTime);
        this.constrainToCanvas();
    }
    
    handleMovement() {
        // Reset velocity
        this.vx = 0;
        this.vy = 0;
        
        // Handle WASD movement
        if (this.keys['w'] || this.keys['arrowup']) this.vy = -this.speed;
        if (this.keys['s'] || this.keys['arrowdown']) this.vy = this.speed;
        if (this.keys['a'] || this.keys['arrowleft']) this.vx = -this.speed;
        if (this.keys['d'] || this.keys['arrowright']) this.vx = this.speed;
        
        // Diagonal movement normalization
        if (this.vx !== 0 && this.vy !== 0) {
            this.vx *= 0.707; // 1/sqrt(2) for proper diagonal speed
            this.vy *= 0.707;
        }
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
    }
    
    handleShooting() {
        if (this.keys[' ']) { // Spacebar
            const currentTime = Date.now();
            if (currentTime - this.lastShotTime > this.shootCooldown) {
                this.shoot();
                this.lastShotTime = currentTime;
            }
        }
    }
    
    shoot() {
        // Create bullet at player position
        const bulletX = this.x + this.width;
        const bulletY = this.y + this.height / 2;
        
        game.addBullet(bulletX, bulletY, this.currentBulletType);
        audioManager?.playSound('shoot');
    }
    
    updateEffects(deltaTime) {
        // Update hit flash effect
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime * 5;
        }
        
        // Update invulnerability
        if (this.invulnerable) {
            this.invulnerabilityTime -= deltaTime;
            if (this.invulnerabilityTime <= 0) {
                this.invulnerable = false;
            }
        }
    }
    
    constrainToCanvas() {
        // Keep player within canvas bounds
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.canvasWidth) this.x = this.canvasWidth - this.width;
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > this.canvasHeight) this.y = this.canvasHeight - this.height;
    }
    
    takeDamage(damage) {
        if (this.invulnerable) return false;
        
        this.health -= damage;
        this.hitFlash = 1.0;
        this.invulnerable = true;
        this.invulnerabilityTime = 1000; // 1 second of invulnerability
        
        audioManager?.playSound('playerHit');
        
        if (this.health <= 0) {
            this.health = 0;
            return true; // Player died
        }
        
        return false;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    setBulletType(bulletIndex) {
        this.currentBulletType = bulletIndex;
    }
    
    render(ctx) {
        ctx.save();
        
        // Apply hit flash effect
        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.02) * 0.3;
        }
        
        // Apply invulnerability flicker
        if (this.invulnerable && Math.floor(Date.now() / 100) % 2) {
            ctx.globalAlpha *= 0.5;
        }
        
        // Draw player submarine/diver
        this.drawPlayer(ctx);
        
        ctx.restore();
    }
    
    drawPlayer(ctx) {
        // Main body (submarine-like)
        ctx.fillStyle = '#4a9eff';
        ctx.fillRect(this.x, this.y + 10, this.width - 15, this.height - 20);
        
        // Nose cone
        ctx.fillStyle = '#356bbf';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width - 15, this.y + 10);
        ctx.lineTo(this.x + this.width, this.y + this.height / 2);
        ctx.lineTo(this.x + this.width - 15, this.y + this.height - 10);
        ctx.closePath();
        ctx.fill();
        
        // Fins
        ctx.fillStyle = '#2d5aa0';
        ctx.fillRect(this.x - 5, this.y + 5, 15, 8);
        ctx.fillRect(this.x - 5, this.y + this.height - 13, 15, 8);
        
        // Cockpit/window
        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(this.x + 10, this.y + 15, 20, 10);
        
        // Propeller (simple spinning effect)
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        const propX = this.x - 8;
        const propY = this.y + this.height / 2;
        const spin = (Date.now() * 0.02) % (Math.PI * 2);
        
        ctx.beginPath();
        ctx.moveTo(propX + Math.cos(spin) * 8, propY + Math.sin(spin) * 8);
        ctx.lineTo(propX - Math.cos(spin) * 8, propY - Math.sin(spin) * 8);
        ctx.moveTo(propX + Math.cos(spin + Math.PI/2) * 8, propY + Math.sin(spin + Math.PI/2) * 8);
        ctx.lineTo(propX - Math.cos(spin + Math.PI/2) * 8, propY - Math.sin(spin + Math.PI/2) * 8);
        ctx.stroke();
        
        // Health bar above player
        if (this.health < this.maxHealth) {
            this.drawHealthBar(ctx);
        }
    }
    
    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 6;
        const barX = this.x;
        const barY = this.y - 15;
        
        // Background
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health
        ctx.fillStyle = this.health > 30 ? '#4ade80' : '#ef4444';
        const healthWidth = (this.health / this.maxHealth) * barWidth;
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
    
    getCollisionBox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}