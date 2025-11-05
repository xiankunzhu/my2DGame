// Treasure System for Underwater Fish Hunter Game
class TreasureType {
    constructor(name, color, size, effect, value, rarity, description) {
        this.name = name;
        this.color = color;
        this.size = size;
        this.effect = effect; // 'health' or 'bullet' or 'money'
        this.value = value;
        this.rarity = rarity; // Lower number = more rare
        this.description = description;
    }
}

// Define different treasure types
const TREASURE_TYPES = [
    new TreasureType(
        "Health Crystal",
        "#ff6b6b",
        25,
        "health",
        30,
        8,
        "Restores 30 health"
    ),
    new TreasureType(
        "Money Chest",
        "#ffd93d",
        30,
        "money",
        25,
        6,
        "Gives 25 coins"
    ),
    new TreasureType(
        "Electric Bullet Upgrade",
        "#ffff00",
        20,
        "bullet",
        1, // bullet type index
        4,
        "Unlocks Electric Torpedo"
    ),
    new TreasureType(
        "Sonic Bullet Upgrade",
        "#00ffff",
        20,
        "bullet",
        2, // bullet type index
        3,
        "Unlocks Sonic Wave"
    ),
    new TreasureType(
        "Plasma Bullet Upgrade",
        "#ff6600",
        20,
        "bullet",
        3, // bullet type index
        2,
        "Unlocks Plasma Burst"
    ),
    new TreasureType(
        "Homing Bullet Upgrade",
        "#ff0066",
        20,
        "bullet",
        4, // bullet type index
        1,
        "Unlocks Homing Missile"
    ),
    new TreasureType(
        "Large Health Potion",
        "#ff99cc",
        35,
        "health",
        60,
        3,
        "Restores 60 health"
    ),
    new TreasureType(
        "Treasure Hoard",
        "#ffaa00",
        40,
        "money",
        75,
        2,
        "Gives 75 coins"
    )
];

class Treasure {
    constructor(x, y, treasureTypeIndex) {
        this.x = x;
        this.y = y;
        this.type = TREASURE_TYPES[treasureTypeIndex];
        this.active = true;
        
        // Movement and physics
        this.vy = 0.5 + Math.random() * 1; // Slow falling
        this.vx = -0.5 + Math.random() * 1; // Slight horizontal drift
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        
        // Visual effects
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.glowIntensity = 0;
        this.sparkles = [];
        
        // Lifetime
        this.lifetime = 15000; // 15 seconds before disappearing
        this.age = 0;
        
        // Generate initial sparkles
        this.generateSparkles();
    }
    
    generateSparkles() {
        const sparkleCount = 3 + Math.floor(Math.random() * 5);
        for (let i = 0; i < sparkleCount; i++) {
            this.sparkles.push({
                x: (Math.random() - 0.5) * this.type.size * 2,
                y: (Math.random() - 0.5) * this.type.size * 2,
                life: Math.random(),
                maxLife: 0.5 + Math.random() * 0.5,
                size: 1 + Math.random() * 3
            });
        }
    }
    
    update(deltaTime, canvasHeight) {
        this.age += deltaTime;
        
        // Update movement
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        
        // Update visual effects
        this.pulsePhase += deltaTime * 0.005;
        this.glowIntensity = 0.5 + Math.sin(this.pulsePhase) * 0.3;
        
        // Update sparkles
        this.sparkles.forEach(sparkle => {
            sparkle.life += deltaTime * 0.001;
            if (sparkle.life > sparkle.maxLife) {
                sparkle.life = 0;
                sparkle.x = (Math.random() - 0.5) * this.type.size * 2;
                sparkle.y = (Math.random() - 0.5) * this.type.size * 2;
            }
        });
        
        // Keep within screen bounds
        if (this.y > canvasHeight) {
            this.y = canvasHeight;
            this.vy = 0;
        }
        
        // Remove if too old or off screen
        if (this.age > this.lifetime || this.x < -100) {
            this.active = false;
        }
    }
    
    collect(player, game) {
        this.active = false;
        audioManager?.playSound('treasurePickup');
        
        // Apply treasure effect
        switch (this.type.effect) {
            case 'health':
                player.heal(this.type.value);
                game.showFloatingText(this.x, this.y, `+${this.type.value} Health`, '#ff6b6b');
                break;
                
            case 'money':
                game.addMoney(this.type.value);
                game.showFloatingText(this.x, this.y, `+${this.type.value} Coins`, '#ffd93d');
                break;
                
            case 'bullet':
                const bulletIndex = this.type.value;
                if (!game.ownedBullets.includes(bulletIndex)) {
                    game.ownedBullets.push(bulletIndex);
                    game.showFloatingText(this.x, this.y, `${BULLET_TYPES[bulletIndex].name} Unlocked!`, '#00ff00');
                } else {
                    // If already owned, give money instead
                    const bonusMoney = BULLET_TYPES[bulletIndex].price / 2;
                    game.addMoney(bonusMoney);
                    game.showFloatingText(this.x, this.y, `+${bonusMoney} Coins`, '#ffd93d');
                }
                break;
        }
    }
    
    render(ctx) {
        ctx.save();
        
        // Translate to treasure position
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Apply glow effect
        ctx.shadowColor = this.type.color;
        ctx.shadowBlur = 10 * this.glowIntensity;
        
        // Draw treasure based on type
        this.drawTreasure(ctx);
        
        // Draw sparkles
        this.drawSparkles(ctx);
        
        ctx.restore();
        
        // Draw collection hint when close to player
        this.drawCollectionHint(ctx);
    }
    
    drawTreasure(ctx) {
        const pulse = 1 + Math.sin(this.pulsePhase) * 0.1;
        const size = this.type.size * pulse;
        
        switch (this.type.effect) {
            case 'health':
                this.drawHealthCrystal(ctx, size);
                break;
            case 'money':
                this.drawMoneyChest(ctx, size);
                break;
            case 'bullet':
                this.drawBulletUpgrade(ctx, size);
                break;
        }
    }
    
    drawHealthCrystal(ctx, size) {
        // Crystal shape
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.7, -size * 0.3);
        ctx.lineTo(size * 0.7, size * 0.3);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.7, size * 0.3);
        ctx.lineTo(-size * 0.7, -size * 0.3);
        ctx.closePath();
        ctx.fill();
        
        // Inner glow
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.6);
        ctx.lineTo(size * 0.4, -size * 0.2);
        ctx.lineTo(size * 0.4, size * 0.2);
        ctx.lineTo(0, size * 0.6);
        ctx.lineTo(-size * 0.4, size * 0.2);
        ctx.lineTo(-size * 0.4, -size * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // Cross symbol
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.4);
        ctx.lineTo(0, size * 0.4);
        ctx.moveTo(-size * 0.4, 0);
        ctx.lineTo(size * 0.4, 0);
        ctx.stroke();
    }
    
    drawMoneyChest(ctx, size) {
        // Chest body
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-size * 0.7, -size * 0.5, size * 1.4, size);
        
        // Chest lid
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(-size * 0.7, -size * 0.8, size * 1.4, size * 0.4);
        
        // Gold coins spilling out
        ctx.fillStyle = this.type.color;
        for (let i = 0; i < 5; i++) {
            const coinX = (Math.random() - 0.5) * size;
            const coinY = size * 0.2 + Math.random() * size * 0.3;
            ctx.beginPath();
            ctx.arc(coinX, coinY, size * 0.15, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Chest details
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(-size * 0.7, -size * 0.5, size * 1.4, size);
        
        // Lock
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-size * 0.15, -size * 0.1, size * 0.3, size * 0.2);
    }
    
    drawBulletUpgrade(ctx, size) {
        // Upgrade orb
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner rings
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6;
        for (let i = 1; i <= 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, size * (i / 4), 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        
        // Bullet symbol in center
        const bulletColor = BULLET_TYPES[this.type.value].color;
        ctx.fillStyle = bulletColor;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Power symbol
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-size * 0.2, -size * 0.1);
        ctx.lineTo(size * 0.1, 0);
        ctx.lineTo(-size * 0.2, size * 0.1);
        ctx.stroke();
    }
    
    drawSparkles(ctx) {
        ctx.fillStyle = '#ffffff';
        this.sparkles.forEach(sparkle => {
            const alpha = 1 - (sparkle.life / sparkle.maxLife);
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
    
    drawCollectionHint(ctx) {
        // This would show a hint when player is nearby
        // Implementation depends on player position access
    }
    
    getCollisionBox() {
        return {
            x: this.x - this.type.size,
            y: this.y - this.type.size,
            width: this.type.size * 2,
            height: this.type.size * 2
        };
    }
}

// Treasure manager for spawning and managing treasures
class TreasureManager {
    constructor(canvasWidth, canvasHeight) {
        this.treasures = [];
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.spawnTimer = 0;
        this.spawnInterval = 8000; // Base spawn interval in ms (8 seconds)
    }
    
    update(deltaTime) {
        // Update all treasures
        this.treasures.forEach(treasure => {
            if (treasure.active) {
                treasure.update(deltaTime, this.canvasHeight);
            }
        });
        
        // Remove inactive treasures
        this.treasures = this.treasures.filter(treasure => treasure.active);
        
        // Spawn new treasures
        this.spawnTimer += deltaTime;
        if (this.spawnTimer > this.spawnInterval) {
            this.spawnTreasure();
            this.spawnTimer = 0;
            // Vary spawn interval
            this.spawnInterval = 6000 + Math.random() * 8000; // 6-14 seconds
        }
    }
    
    spawnTreasure() {
        // Choose treasure type based on rarity
        const totalWeight = TREASURE_TYPES.reduce((sum, type) => sum + type.rarity, 0);
        let random = Math.random() * totalWeight;
        
        let treasureTypeIndex = 0;
        for (let i = 0; i < TREASURE_TYPES.length; i++) {
            random -= TREASURE_TYPES[i].rarity;
            if (random <= 0) {
                treasureTypeIndex = i;
                break;
            }
        }
        
        // Spawn at random position
        const x = 100 + Math.random() * (this.canvasWidth - 200);
        const y = -50; // Start above screen
        
        this.treasures.push(new Treasure(x, y, treasureTypeIndex));
    }
    
    render(ctx) {
        this.treasures.forEach(treasure => {
            if (treasure.active) {
                treasure.render(ctx);
            }
        });
    }
    
    getTreasures() {
        return this.treasures.filter(treasure => treasure.active);
    }
    
    clear() {
        this.treasures = [];
    }
}