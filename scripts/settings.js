// restart/pause

function showOverlay(title, showContinue, details) {
    var gameOverOverlay = document.getElementById("gameover-overlay");
    if (title === "GAME OVER") {
        if (gameOverOverlay) gameOverOverlay.style.display = "flex";
        pauseOverlay.style.display = "none";
    } else {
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
    stack.forEach(el => el.remove());
    stack.length = 0;
    stackHeight = 0;
    clearAllAnomalies();
    
    if (box) {
        box.remove();
        box = null;
    }
    
    score = 0;
    time = 0;
    lives = MAX_LIVES;
    placedCount = 0;
    level = 1;
    speed = BASE_SPEED;
    gameOverPending = false;
    paused = false;
    playerFloor = 0;
    firstSwitch = false;
    secondSwitch = false;
    backgroundSwitched = false;
    buildingsHidden = false;
    backgroundYOffset = 0;
    bonusEligibilityLost = false;
    LastBlockTime = performance.now(); // Reset inactivity timer
    deathReason = "";
    game.style.backgroundPositionY = "bottom";
    game.classList.remove('third-background');
    
    overlayDetails.textContent = "";
    pauseOverlay.style.display = "none";
    initActiveBox();
    updateHUD();
}
