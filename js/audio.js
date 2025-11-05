// Audio System for Underwater Fish Hunter Game
class AudioManager {
    constructor() {
        this.sounds = {};
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.muted = false;
        
        // Initialize audio context for better browser support
        this.audioContext = null;
        this.initAudioContext();
        
        // Create placeholder sounds using Web Audio API
        this.createPlaceholderSounds();
    }
    
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    // Create simple synthesized sounds for placeholder
    createPlaceholderSounds() {
        this.sounds = {
            shoot: this.createTone(800, 0.1, 'sawtooth'),
            fishHit: this.createTone(400, 0.2, 'square'),
            treasurePickup: this.createTone(1200, 0.3, 'sine'),
            playerHit: this.createTone(200, 0.5, 'triangle'),
            gameOver: this.createTone(150, 1.0, 'sine'),
            backgroundMusic: this.createBackgroundMusic()
        };
    }
    
    createTone(frequency, duration, waveType = 'sine') {
        return {
            frequency,
            duration,
            waveType,
            play: () => this.playTone(frequency, duration, waveType)
        };
    }
    
    playTone(frequency, duration, waveType = 'sine') {
        if (this.muted || !this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = waveType;
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.sfxVolume * 0.3, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            console.log('Error playing tone:', e);
        }
    }
    
    createBackgroundMusic() {
        return {
            play: () => this.playBackgroundMusic(),
            stop: () => this.stopBackgroundMusic(),
            playing: false
        };
    }
    
    playBackgroundMusic() {
        if (this.muted || !this.audioContext || this.sounds.backgroundMusic.playing) return;
        
        // Create a simple underwater ambient sound
        this.playAmbientLoop();
        this.sounds.backgroundMusic.playing = true;
    }
    
    playAmbientLoop() {
        if (this.muted || !this.audioContext) return;
        
        try {
            // Create low frequency rumble
            const oscillator1 = this.audioContext.createOscillator();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator1.connect(gainNode);
            oscillator2.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator1.frequency.setValueAtTime(60, this.audioContext.currentTime);
            oscillator2.frequency.setValueAtTime(65, this.audioContext.currentTime);
            oscillator1.type = 'sine';
            oscillator2.type = 'sine';
            
            gainNode.gain.setValueAtTime(this.musicVolume * 0.1, this.audioContext.currentTime);
            
            oscillator1.start();
            oscillator2.start();
            
            // Stop and restart for loop effect
            setTimeout(() => {
                oscillat or1.stop();
                oscillator2.stop();
                if (this.sounds.backgroundMusic.playing) {
                    this.playAmbien tLoop();
                }
            }, 3000);
        } catch (e) {
            console.log('Error playing ambient music:', e);
        }
    }
    
    stopBackgroundMusic() {
        this.sounds.backgroundMusic.playing = false;
    }
    
    playSound(soundName) {
        if (this.sounds[soundName] && !this.muted) {
            this.sounds[soundName].play();
        }
    }
    
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
    }
    
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }
    
    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            this.stopBackgroundMusic();
        } else {
            this.playBackgroundMusic();
        }
        return this.muted;
    }
    
    // Resume audio context on user interaction (required by browsers)
    resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

// Global audio manager instance
const audioManager = new AudioManager();