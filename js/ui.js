// UI System for Underwater Fish Hunter Game
class UI {
    constructor() {
        this.elements = this.getUIElements();
        this.shopOpen = false;
        this.floatingTexts = [];
        
        this.setupEventListeners();
    }
    
    getUIElements() {
        return {
            health: document.getElementById('healthValue'),
            score: document.getElementById('scoreValue'),
            money: document.getElementById('moneyValue'),
            shop: document.getElementById('shop'),
            bulletShop: document.getElementById('bulletShop'),
            closeShop: document.getElementById('closeShop'),
            gameOver: document.getElementById('gameOver'),
            finalScore: document.getElementById('finalScore'),
            restartGame: document.getElementById('restartGame')
        };
    }
    
    setupEventListeners() {
        // Shop controls
        this.elements.closeShop.addEventListener('click', () => {
            this.closeShop();
        });
        
        // Restart game
        this.elements.restartGame.addEventListener('click', () => {
            this.restartGame();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key.toLowerCase() === 'escape') {
                e.preventDefault();
                this.toggleShop();
            }
        });
    }
    
    update(deltaTime) {
        // Update floating texts
        this.floatingTexts.forEach(text => {
            text.y -= text.speed * deltaTime;
            text.alpha -= text.fadeSpeed * deltaTime;
            text.life += deltaTime;
        });
        
        // Remove expired floating texts
        this.floatingTexts = this.floatingTexts.filter(text => text.life < text.maxLife && text.alpha > 0);
    }
    
    updateStats(health, score, money) {
        this.elements.health.textContent = Math.max(0, Math.floor(health));
        this.elements.score.textContent = score;
        this.elements.money.textContent = money;
        
        // Update health color based on value
        const healthElement = this.elements.health.parentElement;
        if (health < 30) {
            healthElement.style.color = '#ff6666';
        } else if (health < 60) {
            healthElement.style.color = '#ffaa66';
        } else {
            healthElement.style.color = '#66ff66';
        }
    }
    
    toggleShop() {
        if (this.shopOpen) {
            this.closeShop();
        } else {
            this.openShop();
        }
    }
    
    openShop() {
        this.shopOpen = true;
        this.elements.shop.classList.remove('hidden');
        this.updateShopDisplay();
        
        // Pause game
        if (window.game) {
            game.pause();
        }
    }
    
    closeShop() {
        this.shopOpen = false;
        this.elements.shop.classList.add('hidden');
        
        // Resume game
        if (window.game) {
            game.resume();
        }
    }
    
    updateShopDisplay() {
        if (!window.game) return;
        
        const bulletShop = this.elements.bulletShop;
        bulletShop.innerHTML = '';
        
        BULLET_TYPES.forEach((bulletType, index) => {
            const bulletItem = document.createElement('div');
            bulletItem.className = 'bullet-item';
            
            const isOwned = game.ownedBullets.includes(index);
            const isSelected = game.player.currentBulletType === index;
            const canAfford = game.money >= bulletType.price;
            
            if (isOwned) {
                bulletItem.classList.add('owned');
            }
            if (isSelected) {
                bulletItem.classList.add('selected');
            }
            
            bulletItem.innerHTML = `
                <div class="bullet-info">
                    <div class="bullet-name">${bulletType.name}</div>
                    <div class="bullet-stats">
                        Speed: ${bulletType.speed} | Damage: ${bulletType.damage}
                    </div>
                    <div class="bullet-stats">${bulletType.description}</div>
                </div>
                <div class="bullet-price">
                    ${isOwned ? (isSelected ? 'EQUIPPED' : 'OWNED') : `$${bulletType.price}`}
                </div>
            `;
            
            bulletItem.addEventListener('click', () => {
                if (isOwned) {
                    // Equip bullet
                    game.player.setBulletType(index);
                    this.updateShopDisplay();
                } else if (canAfford) {
                    // Buy bullet
                    game.buyBullet(index);
                    this.updateShopDisplay();
                }
            });
            
            // Disable if can't afford
            if (!isOwned && !canAfford) {
                bulletItem.style.opacity = '0.5';
                bulletItem.style.cursor = 'not-allowed';
            } else {
                bulletItem.style.cursor = 'pointer';
            }
            
            bulletShop.appendChild(bulletItem);
        });
    }
    
    showGameOver(finalScore) {
        this.elements.finalScore.textContent = finalScore;
        this.elements.gameOver.classList.remove('hidden');
        
        // Stop background music
        audioManager?.stopBackgroundMusic();
        audioManager?.playSound('gameOver');
    }
    
    hideGameOver() {
        this.elements.gameOver.classList.add('hidden');
    }
    
    restartGame() {
        this.hideGameOver();
        this.closeShop();
        
        if (window.game) {
            game.restart();
        }
    }
    
    addFloatingText(x, y, text, color = '#ffffff', size = 16) {
        this.floatingTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            size: size,
            alpha: 1,
            speed: 0.05, // pixels per ms
            fadeSpeed: 0.001, // alpha per ms
            life: 0,
            maxLife: 2000 // 2 seconds
        });
    }
    
    renderFloatingTexts(ctx) {
        ctx.save();
        
        this.floatingTexts.forEach(text => {
            ctx.globalAlpha = text.alpha;
            ctx.fillStyle = text.color;
            ctx.font = `bold ${text.size}px Arial`;
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            
            // Draw text outline
            ctx.strokeText(text.text, text.x, text.y);
            // Draw text fill
            ctx.fillText(text.text, text.x, text.y);
        });
        
        ctx.restore();
    }
    
    showPauseOverlay(ctx, canvasWidth, canvasHeight) {
        if (!this.shopOpen) return;
        
        // Semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // Pause text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME PAUSED', canvasWidth / 2, canvasHeight / 2 - 100);
        
        ctx.font = '24px Arial';
        ctx.fillText('Shop is open - Press ESC to resume', canvasWidth / 2, canvasHeight / 2 - 50);
    }
    
    renderHUD(ctx, canvasWidth, canvasHeight) {
        // Draw current bullet type indicator
        if (window.game && game.player) {
            const bulletType = BULLET_TYPES[game.player.currentBulletType];
            
            ctx.save();
            
            // Bullet indicator background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(canvasWidth - 250, 20, 220, 60);
            ctx.strokeStyle = '#00ccff';
            ctx.lineWidth = 2;
            ctx.strokeRect(canvasWidth - 250, 20, 220, 60);
            
            // Bullet type info
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('Current Weapon:', canvasWidth - 240, 40);
            
            ctx.fillStyle = bulletType.color;
            ctx.fillText(bulletType.name, canvasWidth - 240, 60);
            
            // Bullet icon
            ctx.fillStyle = bulletType.color;
            ctx.beginPath();
            ctx.arc(canvasWidth - 50, 50, 8, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
        
        // Draw minimap or additional HUD elements here if needed
        this.renderMinimap(ctx, canvasWidth, canvasHeight);
    }
    
    renderMinimap(ctx, canvasWidth, canvasHeight) {
        // Simple minimap in bottom right corner
        const mapWidth = 150;
        const mapHeight = 100;
        const mapX = canvasWidth - mapWidth - 20;
        const mapY = canvasHeight - mapHeight - 20;
        
        ctx.save();
        
        // Minimap background
        ctx.fillStyle = 'rgba(0, 0, 50, 0.8)';
        ctx.fillRect(mapX, mapY, mapWidth, mapHeight);
        ctx.strokeStyle = '#00ccff';
        ctx.lineWidth = 1;
        ctx.strokeRect(mapX, mapY, mapWidth, mapHeight);
        
        // Minimap title
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Ocean Map', mapX + mapWidth / 2, mapY - 5);
        
        if (window.game) {
            // Player position
            const playerMapX = mapX + (game.player.x / canvasWidth) * mapWidth;
            const playerMapY = mapY + (game.player.y / canvasHeight) * mapHeight;
            
            ctx.fillStyle = '#00ff00';
            ctx.beginPath();
            ctx.arc(playerMapX, playerMapY, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Fish positions (small dots)
            ctx.fillStyle = '#ff6666';
            game.fishManager.getFish().forEach(fish => {
                const fishMapX = mapX + (fish.x / canvasWidth) * mapWidth;
                const fishMapY = mapY + (fish.y / canvasHeight) * mapHeight;
                
                if (fishMapX >= mapX && fishMapX <= mapX + mapWidth) {
                    ctx.beginPath();
                    ctx.arc(fishMapX, fishMapY, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            
            // Treasure positions
            ctx.fillStyle = '#ffdd00';
            game.treasureManager.getTreasures().forEach(treasure => {
                const treasureMapX = mapX + (treasure.x / canvasWidth) * mapWidth;
                const treasureMapY = mapY + (treasure.y / canvasHeight) * mapHeight;
                
                ctx.beginPath();
                ctx.arc(treasureMapX, treasureMapY, 2, 0, Math.PI * 2);
                ctx.fill();
            });
        }
        
        ctx.restore();
    }
    
    renderInstructions(ctx, canvasWidth, canvasHeight) {
        // Show instructions for new players
        if (window.game && game.score === 0 && game.player.health === game.player.maxHealth) {
            ctx.save();
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(canvasWidth / 2 - 200, canvasHeight / 2 - 100, 400, 200);
            ctx.strokeStyle = '#00ccff';
            ctx.lineWidth = 2;
            ctx.strokeRect(canvasWidth / 2 - 200, canvasHeight / 2 - 100, 400, 200);
            
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Underwater Fish Hunter', canvasWidth / 2, canvasHeight / 2 - 60);
            
            ctx.font = '16px Arial';
            ctx.fillText('WASD or Arrow Keys - Move your submarine', canvasWidth / 2, canvasHeight / 2 - 20);
            ctx.fillText('SPACE - Shoot bullets', canvasWidth / 2, canvasHeight / 2);
            ctx.fillText('ESC - Open weapon shop', canvasWidth / 2, canvasHeight / 2 + 20);
            ctx.fillText('Collect treasures and shoot fish!', canvasWidth / 2, canvasHeight / 2 + 50);
            
            ctx.font = '12px Arial';
            ctx.fillStyle = '#cccccc';
            ctx.fillText('Start moving to begin...', canvasWidth / 2, canvasHeight / 2 + 80);
            
            ctx.restore();
        }
    }
}

// Global UI instance
const ui = new UI();