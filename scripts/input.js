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
            showOverlay("PAUSED", true);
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
continueBtn.addEventListener("click", resumeGame);
restartBtn.addEventListener("click", restartGame);
