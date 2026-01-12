// Get overlay elements
var pauseOverlay = document.getElementById('pause-overlay');
var gameoverOverlay = document.getElementById('gameover-overlay');
var continueBtn = document.getElementById('continue-btn');
var restartBtn = document.getElementById('restart-btn');
var gameoverRestartBtn = document.getElementById('gameover-restart-btn');

// Key input listeners
window.addEventListener("keydown", e => {
    if (lives === 0 && e.key === "Enter") {
        restartGame();
        return;
    }
    if (paused && lives === 0 && e.key !== "Escape") return;
    keys[e.key] = true;
    
    // Pause toggle
    if (e.key === "p" || e.key === "Escape") {
        if (lives === 0) return;
        if (!paused) {
            paused = true;
            pauseOverlay.style.display = "flex";
        } else {
            resumeGame();
        }
    }
    
    // Jump up floors
    if (e.key === "ArrowUp" && mode === "moving" && !paused && stack.length > 0) {
        var maxJumpFloor = Math.min(maxVisibleBlocks - 1, stack.length - 1);
        if (playerFloor < maxJumpFloor) {
            playerFloor++;
            activeY = game.clientHeight - BOX_H - (playerFloor + 1) * BOX_H;
            if (box) box.style.top = activeY + "px";
        }
    }
    
    // Jump down floors
    if (e.key === "ArrowDown" && mode === "moving" && !paused && playerFloor > 0) {
        playerFloor--;
        activeY = game.clientHeight - BOX_H - (playerFloor + 1) * BOX_H;
        if (box) box.style.top = activeY + "px";
    }
    
    // Drop block
    if (e.key === "Enter" && mode === "moving" && !paused) {
        mode = "falling";
        vy = 0;
        if (box) box.style.zIndex = 20000;
    }
});

window.addEventListener("keyup", e => keys[e.key] = false);





// Pause and Resume 
function resumeGame() {
    paused = false;
    pauseOverlay.style.display = "none";
}

function restartGame() {
    window.location.href = 'game.html';
}

function showOverlay(title, isPause) {
    var overlay = isPause ? pauseOverlay : gameoverOverlay;
    overlay.style.display = "flex";
}

// Button event listeners
if (continueBtn) continueBtn.addEventListener("click", resumeGame);
if (restartBtn) restartBtn.addEventListener("click", restartGame);
if (gameoverRestartBtn) gameoverRestartBtn.addEventListener("click", restartGame);
