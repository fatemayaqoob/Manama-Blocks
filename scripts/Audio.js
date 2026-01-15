var soundEffects = {};
var backgroundMusic = null;
var isMusicPlaying = false;

// Load all sound effects
function initializeAudio() {
    // Sound effects
    loadSound("crash", "../static/sounds/Crash.mp3");
    loadSound("blockPlace", "../static/sounds/Thud.mp3");
    loadSound("gameOver", "../static/sounds/GameOver.mp3");
    
    // Background music
    backgroundMusic = new Audio("../static/sounds/Sands of the Sidequest.mp3");
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.3; 
}

function loadSound(name, url) {
    var audio = new Audio(url);
    audio.preload = "auto";
    soundEffects[name] = audio;
}

function playEffect(name) {
    if (soundEffects[name]) {
        soundEffects[name].currentTime = 0; // Restart from beginning
        soundEffects[name].play().catch(function(error) {
            console.log("Audio play failed:", error);
        });
    }
}

function startBackgroundMusic() {
    if (!isMusicPlaying && backgroundMusic) {
        backgroundMusic.play().catch(function(error) {
            console.log("Background music play failed:", error);
        });
        isMusicPlaying = true;
    }
}

function stopBackgroundMusic() {
    if (backgroundMusic) {
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
        isMusicPlaying = false;
    }
}

function setMusicVolume(volume) {
    if (backgroundMusic) {
        backgroundMusic.volume = Math.max(0, Math.min(1, volume));
    }
}

function setEffectVolume(name, volume) {
    if (soundEffects[name]) {
        soundEffects[name].volume = Math.max(0, Math.min(1, volume));
    }
}