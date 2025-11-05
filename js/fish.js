// Fish System for Underwater Fish Hunter Game
class FishType {
    constructor(name, speed, health, score, money, color, size, spawnRate, description) {
        this.name = name;
        this.speed = speed;
        this.health = health;
        this.score = score;
        this.money = money;
        this.color = color;
        this.size = size;
        this.spawnRate = spawnRate; // Lower number = more common
        this.description = description;
    }
}

// Define different fish types
const FISH_TYPES = [
    new FishType(
        "Small Guppy",
        2,
        10,
        10,
        5,
        "#ffcc00",
        20,
        10,
        "Fast and common"
    ),
    new FishType(
        "Colorful Angelfish",
        1.5,
        25,
        25,
        10,
        "#ff6699",
        30,
        7,
        "Pretty but slow"
    ),
    new FishType(
        "Aggressive Piranha",
        3,
        30,
        40,
        15,
        "#ff3300",
        25,
        5,
        "Fast and dangerous"
    ),
    new FishType(
        "Electric Eel",
        1,
        50,
        60,
        25,
        "#9966ff",
        45,
        3,
        "Slow but tough"
    ),
    new FishType(
        "Giant Shark",
        0.8,
        100,
        150,
        50,
        "#666666",
        60,
        1,
        "Massive and deadly"
    )
];

class Fish {
    constructor(x, y, fishTypeIndex) {
        this.x = x;
        this.y = y;
        this.type = FISH_TYPES[fishTypeIndex];
        this.health = this.type.health;
        this.maxHealth = this.type.health;
        this.active = true;
        
        // Movement
        this.vx = -this.type.speed;
        this.vy = (Math.random() - 0.5) * 0.5; // Slight vertical drift
        
        // AI behavior
        this.changeDirectionTimer = 0;
        this.changeDirectionInterval = 2000 + Math.random() * 3000; // 2-5 seconds
        
        // Visual effects
        this.flipX = false;
        this.swimPhase = Math.random() * Math.PI * 2;
        this.hitFlash = 0;
        
        // Attack behavior for aggressive fish
        this.attackCooldown = 0;
        this.isAttacking = false;
        this.target = null;
    }
    
    update(deltaTime, player, canvasHeight) {
        this.updateMovement(deltaTime, canvasHeight);
        this.updateAI(deltaTime, player);
        this.updateEffects(deltaTime);
        
        // Remove if off screen
        if (this.x < -100) {
            this.active = false;
        }
    }
    
    updateMovement(deltaTime, canvasHeight) {
        // Update swim animation
        this.swimPhase += deltaTime * 0.005;
        
        // Change direction occasionally
        this.changeDirectionTimer += deltaTime;
        if (this.changeDirectionTimer > this.changeDirectionInterval) {
            this.changeDirectionTimer = 0;
            this.changeDirectionInterval = 2000 + Math.random() * 3000;
            
            // Small chance to change vertical direction
            if (Math.random() > 0.7) {
                this.vy = (Math.random() - 0.5) * 1.5;
            }
        }
        
        // Apply movement
        this.x += this.vx;
        this.y += this.vy;
        
        // Keep fish within screen bounds (vertically)
        if (this.y < this.type.size) {
            this.y = this.type.size;
            this.vy = Math.abs(this.vy);
        }
        if (this.y > canvasHeight - this.type.size) {
            this.y = canvasHeight - this.type.size;
            this.vy = -Math.abs(this.vy);
        }
        
        // Update flip direction
        this.flipX = this.vx > 0;
    }
    
    updateAI(deltaTime, player) {
        // Aggressive fish behavior
        if (this.type.name === "Aggressive Piranha" || this.type.name === "Giant Shark") {
            this.updateAggressiveBehavior(deltaTime, player);
        }
        
        // Electric eel special behavior
        if (this.type.name === "Electric Eel") {
            this.updateElectricEelBehavior(deltaTime, player);
        }
        
        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
    }
    
    updateAggressiveBehavior(deltaTime, player) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // If player is close, move towards them
        if (distance < 200 && this.attackCooldown <= 0) {
            this.isAttacking = true;
            const attackSpeed = this.type.speed * 1.5;
            
            if (distance > 0) {
                this.vx = (dx / distance) * attackSpeed;
                this.vy = (dy / distance) * attackSpeed;
            }
            
            // Check for collision with player
            if (distance < this.type.size + 20) {
                if (player.takeDamage(20)) {
                    // Player died, game over
                }
                this.attackCooldown = 2000; // 2 second cooldown
                this.isAttacking = false;
                
                // Move away after attack
                this.vx = -this.type.speed;
                this.vy = (Math.random() - 0.5) * 2;
            }
        } else {
            this.isAttacking = false;
            // Return to normal swimming
            if (Math.abs(this.vx + this.type.speed) > 0.1) {
                this.vx += ((-this.type.speed) - this.vx) * 0.02;
            }
        }
    }
    
    updateElectricEelBehavior(deltaTime, player) {
        // Electric eels move in S-curves
        this.vy += Math.sin(this.swimPhase) * 0.01;
        
        // Limit vertical speed
        this.vy = Math.max(-1, Math.min(1, this.vy));
    }
    
    updateEffects(deltaTime) {
        // Update hit flash
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime * 5;
        }
    }
    
    takeDamage(damage) {
        this.health -= damage;
        this.hitFlash = 1.0;
        
        if (this.health <= 0) {
            this.active = false;
            audioManager?.playSound('fishHit');
            return true; // Fish died
        }
        
        audioManager?.playSound('fishHit');
        return false;
    }
    
    render(ctx) {
        ctx.save();
        
        // Apply hit flash effect
        if (this.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.02) * 0.3;
        }
        
        // Apply flip transformation
        if (this.flipX) {
            ctx.scale(-1, 1);
            ctx.translate(-this.x * 2, 0);
        }
        
        // Draw fish based on type
        this.drawFish(ctx);
        
        // Draw health bar if damaged
        if (this.health < this.maxHealth) {
            this.drawHealthBar(ctx);
        }
        
        ctx.restore();
    }
    
    drawFish(ctx) {
        const swimOffset = Math.sin(this.swimPhase) * 3;
        
        switch (this.type.name) {
            case "Small Guppy":
                this.drawGuppy(ctx, swimOffset);
                break;
            case "Colorful Angelfish":
                this.drawAngelfish(ctx, swimOffset);
                break;
            case "Aggressive Piranha":
                this.drawPiranha(ctx, swimOffset);
                break;
            case "Electric Eel":
                this.drawElectricEel(ctx, swimOffset);
                break;
            case "Giant Shark":
                this.drawShark(ctx, swimOffset);
                break;
        }
    }
    
    drawGuppy(ctx, swimOffset) {
        // Body
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + swimOffset, this.type.size * 0.8, this.type.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Tail
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.moveTo(this.x - this.type.size * 0.8, this.y + swimOffset);
        ctx.lineTo(this.x - this.type.size * 1.2, this.y - this.type.size * 0.3 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 1.2, this.y + this.type.size * 0.3 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Eye
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.3, this.y - this.type.size * 0.1 + swimOffset, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawAngelfish(ctx, swimOffset) {
        // Body
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + swimOffset, this.type.size * 0.6, this.type.size * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Fins
        ctx.fillStyle = '#ff99cc';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.type.size * 0.8 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 0.3, this.y - this.type.size * 1.2 + swimOffset);
        ctx.lineTo(this.x + this.type.size * 0.3, this.y - this.type.size * 1.2 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.type.size * 0.8 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 0.3, this.y + this.type.size * 1.2 + swimOffset);
        ctx.lineTo(this.x + this.type.size * 0.3, this.y + this.type.size * 1.2 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Stripes
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(this.x - this.type.size * 0.4 + i * 8, this.y - this.type.size * 0.6 + swimOffset);
            ctx.lineTo(this.x - this.type.size * 0.4 + i * 8, this.y + this.type.size * 0.6 + swimOffset);
            ctx.stroke();
        }
        
        // Eye
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.2, this.y + swimOffset, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawPiranha(ctx, swimOffset) {
        // Body
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + swimOffset, this.type.size * 0.7, this.type.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Jaw/mouth
        ctx.fillStyle = '#990000';
        ctx.beginPath();
        ctx.ellipse(this.x + this.type.size * 0.4, this.y + swimOffset, this.type.size * 0.3, this.type.size * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Teeth
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(
                this.x + this.type.size * 0.2 + i * 3, 
                this.y - 2 + swimOffset, 
                2, 
                4
            );
        }
        
        // Fins
        ctx.fillStyle = '#cc0000';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.type.size * 0.6 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 0.2, this.y - this.type.size * 0.9 + swimOffset);
        ctx.lineTo(this.x + this.type.size * 0.2, this.y - this.type.size * 0.9 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Eye (angry looking)
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.1, this.y - this.type.size * 0.1 + swimOffset, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.1, this.y - this.type.size * 0.1 + swimOffset, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawElectricEel(ctx, swimOffset) {
        // Body segments
        ctx.fillStyle = this.type.color;
        const segments = 5;
        const segmentLength = this.type.size / segments;
        
        for (let i = 0; i < segments; i++) {
            const segmentX = this.x - i * segmentLength;
            const segmentY = this.y + Math.sin(this.swimPhase + i * 0.5) * 5 + swimOffset;
            const width = this.type.size * 0.3 * (1 - i * 0.1);
            
            ctx.beginPath();
            ctx.ellipse(segmentX, segmentY, segmentLength * 0.6, width, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Electric sparks
        if (Math.random() > 0.8) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#9966ff';
            ctx.shadowBlur = 10;
            
            for (let i = 0; i < 3; i++) {
                const sparkX = this.x + (Math.random() - 0.5) * this.type.size;
                const sparkY = this.y + (Math.random() - 0.5) * this.type.size + swimOffset;
                
                ctx.beginPath();
                ctx.moveTo(sparkX, sparkY);
                ctx.lineTo(sparkX + (Math.random() - 0.5) * 10, sparkY + (Math.random() - 0.5) * 10);
                ctx.stroke();
            }
        }
        
        // Head
        ctx.fillStyle = '#7744cc';
        ctx.beginPath();
        ctx.ellipse(this.x + this.type.size * 0.3, this.y + swimOffset, this.type.size * 0.2, this.type.size * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.4, this.y + swimOffset, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawShark(ctx, swimOffset) {
        // Body
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + swimOffset, this.type.size * 0.9, this.type.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Nose
        ctx.fillStyle = '#555555';
        ctx.beginPath();
        ctx.moveTo(this.x + this.type.size * 0.9, this.y + swimOffset);
        ctx.lineTo(this.x + this.type.size * 1.2, this.y + swimOffset);
        ctx.lineTo(this.x + this.type.size * 0.9, this.y + this.type.size * 0.2 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Dorsal fin
        ctx.fillStyle = '#444444';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.type.size * 0.4 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 0.3, this.y - this.type.size * 0.8 + swimOffset);
        ctx.lineTo(this.x + this.type.size * 0.3, this.y - this.type.size * 0.8 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Tail
        ctx.fillStyle = '#555555';
        ctx.beginPath();
        ctx.moveTo(this.x - this.type.size * 0.9, this.y + swimOffset);
        ctx.lineTo(this.x - this.type.size * 1.4, this.y - this.type.size * 0.3 + swimOffset);
        ctx.lineTo(this.x - this.type.size * 1.4, this.y + this.type.size * 0.3 + swimOffset);
        ctx.closePath();
        ctx.fill();
        
        // Jaw/mouth
        ctx.fillStyle = '#333333';
        ctx.beginPath();
        ctx.ellipse(this.x + this.type.size * 0.5, this.y + this.type.size * 0.1 + swimOffset, this.type.size * 0.3, this.type.size * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Teeth
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 8; i++) {
            ctx.fillRect(
                this.x + this.type.size * 0.3 + i * 4, 
                this.y + this.type.size * 0.05 + swimOffset, 
                2, 
                6
            );
        }
        
        // Eye
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(this.x + this.type.size * 0.2, this.y - this.type.size * 0.05 + swimOffset, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawHealthBar(ctx) {
        const barWidth = this.type.size * 1.5;
        const barHeight = 4;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.type.size - 10;
        
        // Background
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health
        ctx.fillStyle = this.health > this.maxHealth * 0.3 ? '#4ade80' : '#ef4444';
        const healthWidth = (this.health / this.maxHealth) * barWidth;
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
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

// Fish manager for spawning and managing fish
class FishManager {
    constructor(canvasWidth, canvasHeight) {
        this.fish = [];
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.spawnTimer = 0;
        this.spawnInterval = 2000; // Base spawn interval in ms
    }
    
    update(deltaTime, player) {
        // Update all fish
        this.fish.forEach(f => {
            if (f.active) {
                f.update(deltaTime, player, this.canvasHeight);
            }
        });
        
        // Remove inactive fish
        this.fish = this.fish.filter(f => f.active);
        
        // Spawn new fish
        this.spawnTimer += deltaTime;
        if (this.spawnTimer > this.spawnInterval) {
            this.spawnFish();
            this.spawnTimer = 0;
            // Vary spawn interval
            this.spawnInterval = 1500 + Math.random() * 2000;
        }
    }
    
    spawnFish() {
        // Choose fish type based on spawn rates
        const totalWeight = FISH_TYPES.reduce((sum, type) => sum + type.spawnRate, 0);
        let random = Math.random() * totalWeight;
        
        let fishTypeIndex = 0;
        for (let i = 0; i < FISH_TYPES.length; i++) {
            random -= FISH_TYPES[i].spawnRate;
            if (random <= 0) {
                fishTypeIndex = i;
                break;
            }
        }
        
        // Spawn at right edge of screen
        const x = this.canvasWidth + 50;
        const y = 50 + Math.random() * (this.canvasHeight - 100);
        
        this.fish.push(new Fish(x, y, fishTypeIndex));
    }
    
    render(ctx) {
        this.fish.forEach(f => {
            if (f.active) {
                f.render(ctx);
            }
        });
    }
    
    getFish() {
        return this.fish.filter(f => f.active);
    }
    
    clear() {
        this.fish = [];
    }
}