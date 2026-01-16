// Get overlay elements
var pauseOverlay = document.getElementById('pause-overlay');
var gameoverOverlay = document.getElementById('gameover-overlay');
var continueBtn = document.getElementById('continue-btn');
var restartBtn = document.getElementById('restart-btn');
var restartGOBtn = document.getElementById('GO-restart-btn');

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
    
    // Drop block
    if (e.key === "Enter" && mode === "moving" && !paused) {
        mode = "falling";
        vy = 0;
        if (box) box.style.zIndex = 20000;
    }
});

window.addEventListener("keyup", e => keys[e.key] = false);

// Pause and restart functions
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
    window.location.href = 'game.html';
}

// Button event listeners
if (continueBtn) continueBtn.addEventListener("click", resumeGame);
if (restartBtn) restartBtn.addEventListener("click", restartGame);
if (restartGOBtn) restartGOBtn.addEventListener("click", restartGame);
