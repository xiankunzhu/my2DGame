// Bullet System for Underwater Fish Hunter Game
class BulletType {
    constructor(name, speed, damage, price, color, size, description, shootCooldown = 250) {
        this.name = name;
        this.speed = speed;
        this.damage = damage;
        this.price = price;
        this.color = color;
        this.size = size;
        this.description = description;
        this.shootCooldown = shootCooldown;
    }
}

// Define 5 different bullet types
const BULLET_TYPES = [
    new BulletType(
        "Basic Bubble",
        8,
        10,
        0,
        "#87ceeb",
        6,
        "Standard bubble shot",
        250
    ),
    new BulletType(
        "Electric Torpedo",
        12,
        25,
        50,
        "#ffff00",
        8,
        "Fast electric projectile",
        200
    ),
    new BulletType(
        "Sonic Wave",
        15,
        20,
        75,
        "#00ffff",
        12,
        "Piercing sonic blast",
        300
    ),
    new BulletType(
        "Plasma Burst",
        10,
        40,
        150,
        "#ff6600",
        10,
        "High damage plasma",
        400
    ),
    new BulletType(
        "Homing Missile",
        6,
        50,
        300,
        "#ff0066",
        14,
        "Seeks nearest target",
        500
    )
];

class Bullet {
    constructor(x, y, bulletTypeIndex) {
        this.x = x;
        this.y = y;
        this.type = BULLET_TYPES[bulletTypeIndex];
        this.vx = this.type.speed;
        this.vy = 0;
        this.active = true;
        this.trail = [];
        this.age = 0;
        
        // Homing missile specific properties
        this.target = null;
        this.homingStrength = 0.1;
        
        // Visual effects
        this.pulsePhase = Math.random() * Math.PI * 2;
    }
    
    update(deltaTime, fish) {
        this.age += deltaTime;
        
        // Special behavior for homing missiles
        if (this.type.name === "Homing Missile") {
            this.updateHoming(fish);
        }
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Add to trail for visual effect
        this.trail.push({ x: this.x, y: this.y, age: 0 });
        
        // Update trail
        this.trail = this.trail.filter(point => {
            point.age += deltaTime;
            return point.age < 200; // Trail duration in ms
        });
        
        // Keep only last 10 trail points
        if (this.trail.length > 10) {
            this.trail.shift();
        }
        
        // Remove bullet if it goes off screen
        if (this.x > 1300) { // Beyond canvas width
            this.active = false;
        }
    }
    
    updateHoming(fish) {
        if (!this.target || !this.target.active) {
            // Find nearest fish
            this.target = this.findNearestFish(fish);
        }
        
        if (this.target) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                // Gradually turn towards target
                const targetVx = (dx / distance) * this.type.speed;
                const targetVy = (dy / distance) * this.type.speed;
                
                this.vx += (targetVx - this.vx) * this.homingStrength;
                this.vy += (targetVy - this.vy) * this.homingStrength;
                
                // Normalize speed
                const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
                if (currentSpeed > 0) {
                    this.vx = (this.vx / currentSpeed) * this.type.speed;
                    this.vy = (this.vy / currentSpeed) * this.type.speed;
                }
            }
        }
    }
    
    findNearestFish(fish) {
        let nearest = null;
        let nearestDistance = Infinity;
        
        fish.forEach(f => {
            if (f.active) {
                const dx = f.x - this.x;
                const dy = f.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearest = f;
                }
            }
        });
        
        return nearest;
    }
    
    render(ctx) {
        ctx.save();
        
        // Draw trail
        this.renderTrail(ctx);
        
        // Draw main bullet based on type
        this.renderBullet(ctx);
        
        ctx.restore();
    }
    
    renderTrail(ctx) {
        if (this.trail.length < 2) return;
        
        ctx.strokeStyle = this.type.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.3;
        
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        
        for (let i = 1; i < this.trail.length; i++) {
            const alpha = 1 - (this.trail[i].age / 200);
            ctx.globalAlpha = alpha * 0.3;
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
    
    renderBullet(ctx) {
        const pulse = Math.sin(this.pulsePhase + this.age * 0.01) * 0.2 + 1;
        const size = this.type.size * pulse;
        
        switch (this.type.name) {
            case "Basic Bubble":
                this.renderBubble(ctx, size);
                break;
            case "Electric Torpedo":
                this.renderElectricTorpedo(ctx, size);
                break;
            case "Sonic Wave":
                this.renderSonicWave(ctx, size);
                break;
            case "Plasma Burst":
                this.renderPlasmaBurst(ctx, size);
                break;
            case "Homing Missile":
                this.renderHomingMissile(ctx, size);
                break;
        }
    }
    
    renderBubble(ctx, size) {
        // Simple bubble
        ctx.fillStyle = this.type.color;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Bubble highlight
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(this.x - size * 0.3, this.y - size * 0.3, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    renderElectricTorpedo(ctx, size) {
        // Electric effect
        ctx.strokeStyle = this.type.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = this.type.color;
        ctx.shadowBlur = 10;
        
        // Main body
        ctx.fillStyle = this.type.color;
        ctx.fillRect(this.x - size, this.y - size/2, size * 2, size);
        
        // Electric sparks
        for (let i = 0; i < 3; i++) {
            const sparkX = this.x + (Math.random() - 0.5) * size * 2;
            const sparkY = this.y + (Math.random() - 0.5) * size * 2;
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    renderSonicWave(ctx, size) {
        // Sonic rings
        ctx.strokeStyle = this.type.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6;
        
        for (let i = 0; i < 3; i++) {
            const ringSize = size + i * 4;
            ctx.beginPath();
            ctx.arc(this.x, this.y, ringSize, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Center core
        ctx.fillStyle = this.type.color;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    renderPlasmaBurst(ctx, size) {
        // Plasma glow effect
        ctx.shadowColor = this.type.color;
        ctx.shadowBlur = 15;
        
        // Outer glow
        ctx.fillStyle = this.type.color;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size * 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner core
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // Middle ring
        ctx.fillStyle = this.type.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    renderHomingMissile(ctx, size) {
        // Missile body
        ctx.fillStyle = this.type.color;
        ctx.fillRect(this.x - size, this.y - size/3, size * 1.5, size * 0.66);
        
        // Nose cone
        ctx.beginPath();
        ctx.moveTo(this.x + size * 0.5, this.y - size/3);
        ctx.lineTo(this.x + size, this.y);
        ctx.lineTo(this.x + size * 0.5, this.y + size/3);
        ctx.closePath();
        ctx.fill();
        
        // Fins
        ctx.fillStyle = '#ff0033';
        ctx.fillRect(this.x - size, this.y - size/2, size * 0.3, size/4);
        ctx.fillRect(this.x - size, this.y + size/4, size * 0.3, size/4);
        
        // Thruster effect
        if (Math.random() > 0.7) {
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(this.x - size * 1.5, this.y - size/6, size * 0.5, size/3);
        }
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

// Bullet manager for handling multiple bullets
class BulletManager {
    constructor() {
        this.bullets = [];
    }
    
    addBullet(x, y, bulletTypeIndex) {
        this.bullets.push(new Bullet(x, y, bulletTypeIndex));
    }
    
    update(deltaTime, fish) {
        this.bullets.forEach(bullet => {
            if (bullet.active) {
                bullet.update(deltaTime, fish);
            }
        });
        
        // Remove inactive bullets
        this.bullets = this.bullets.filter(bullet => bullet.active);
    }
    
    render(ctx) {
        this.bullets.forEach(bullet => {
            if (bullet.active) {
                bullet.render(ctx);
            }
        });
    }
    
    getBullets() {
        return this.bullets.filter(bullet => bullet.active);
    }
    
    clear() {
        this.bullets = [];
    }
}