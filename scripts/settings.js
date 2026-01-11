// HUD + overlays restart/pause

function updateHUD() {
    timeE1.textContent = time.toFixed(1);
    scoreE1.textContent = score;
    livesE1.textContent = lives;
    if (levelE1) levelE1.textContent = level;
    
    var fpsEl = document.getElementById("fps");
    if (fpsEl && typeof currentFPS !== 'undefined') {
        fpsEl.textContent = currentFPS;
    }
}

function showLevelUp(lvl) {
    var existing = document.querySelector('.level-notify');
    if (existing) existing.remove();
    
    var n = document.createElement('div');
    n.className = 'level-notify';
    n.textContent = 'Level ' + lvl;
    game.appendChild(n);
    setTimeout(function() {
        n.style.opacity = '0';
        setTimeout(function() { n.remove(); }, 700);
    }, 1200);
}

function showOverlay(title, showContinue, details) {
    var gameOverOverlay = document.getElementById("gameover-overlay");
    if (title === "GAME OVER") {
        // Show game over overlay and make sure pause is hidden
        if (gameOverOverlay) gameOverOverlay.style.display = "flex";
        pauseOverlay.style.display = "none";
    } else {
        // Show pause overlay and hide game over 
        overlayTitle.textContent = title;
        overlayDetails.textContent = details || "";
        continueBtn.style.display = showContinue ? "inline-block" : "none";
        restartBtn.style.display = "inline-block";
        
        if (gameOverOverlay) gameOverOverlay.style.display = "none";
        pauseOverlay.style.display = "flex";
    }
}

function resumeGame() {
    if (lives === 0) return;
    pauseOverlay.style.display = "none";
    paused = false;
}

function restartGame() {
    // Clear game state
    stack.forEach(el => el.remove());
    stack.length = 0;
    stackHeight = 0;
    clearAllAnomalies();
    
    if (box) {
        box.remove();
        box = null;
    }
    
    // Reset variables
    score = 0;
    time = 0;
    lives = MAX_LIVES;
    placedCount = 0;
    level = 1;
    speed = BASE_SPEED;
    gameOverPending = false;
    paused = false;
    playerFloor = 0;
    arcAngle = 0;
    arcDirection = 1;
    backgroundYOffset = 0;
    game.style.backgroundPositionY = "0px";
    
    overlayDetails.textContent = "";
    pauseOverlay.style.display = "none";
    initActiveBox();
    updateHUD();
}
