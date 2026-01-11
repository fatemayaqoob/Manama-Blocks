// ==== main.js ====
// start-up and main game loop

lives = MAX_LIVES;
updateHUD();
initActiveBox();
showGuideLines();

function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    
    // Calculate FPS
    frameCount++;
    if (now - lastFPSUpdate >= 1000) {
        currentFPS = frameCount;
        frameCount = 0;
        lastFPSUpdate = now;
    }
    
    if (!paused) {
        time += dt;
        var gW = game.clientWidth, gH = game.clientHeight;
        updateBumpers(dt);
        
        if (mode === "moving") {
            // Arc movement
            arcAngle += arcDirection * arcAngularSpeed * dt;
            
            // Reverse at ±90 degrees
            if (arcAngle >= Math.PI / 2) {
                arcAngle = Math.PI / 2;
                arcDirection = -1;
            } else if (arcAngle <= -Math.PI / 2) {
                arcAngle = -Math.PI / 2;
                arcDirection = 1;
            }
            
            // Calculate position
            var centerX = gW / 2;
            activeX = centerX + arcRadius * Math.sin(arcAngle) - BOX_W / 2;
            var verticalArcOffset = arcRadius * Math.abs(Math.sin(arcAngle));
            var topOfStack = gH - (5 * BOX_H);
            activeY = topOfStack - 80 - verticalArcOffset - playerFloor * BOX_H;
            
            if (box) {
                box.style.left = activeX + "px";
                box.style.top = activeY + "px";
            }
        } else if (mode === "falling") {
            // Apply gravity
            vy += GRAVITY * dt;
            activeY += vy * dt;
            if (box) box.style.top = activeY + "px";
            
            if (checkCollision(activeY)) {
                var overlap = computeOverlapWithTop();
                if (overlap <= 0) {
                    handleMiss();
                    requestAnimationFrame(loop);
                    return;
                }
                mode = "settling";
                settleElapsed = 0;
                settleStartY = activeY;
                settleTargetY = gH - BOX_H - stack.length * BOX_H;
            }
        } else if (mode === "settling") {
            // Settle animation
            settleElapsed += dt;
            var progress = Math.min(1, settleElapsed / settleDuration);
            activeY = settleStartY + (settleTargetY - settleStartY) * progress;
            if (box) box.style.top = activeY + "px";
            if (progress >= 1) placeActiveBox();
        } else if (mode === "miss") {
            if (gameOverPending) {
                showOverlay("GAME OVER", false);
                paused = true;
            }
        }
        
        updateHUD();
    }
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

function clearAllAnomalies() {
    clearAllBumpers();
}

function updatePlayerFloor() {
    playerFloor = 0;
}
