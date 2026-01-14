// ==== main.js ====
// start-up and main game loop

lives = MAX_LIVES;
initializeAudio();      //background sounds 
startBackgroundMusic(); //background sounds 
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
    
    if (!paused && mode !== "gameover") {
        time += dt;
        var gW = game.clientWidth, gH = game.clientHeight;
        updateBumpers(dt);
        updateClouds(dt);
        
        // Check for inactivity (20 seconds without placing a block)
        if (performance.now() - LastBlockTime > inactiveTime) {
            paused = true;
            pauseOverlay.style.display = "flex";
            overlayTitle.textContent = "IDLE";
            var detailsEl = document.getElementById("overlay-details");
            if (detailsEl) {
                detailsEl.textContent = "Game paused due to inactivity";
            }
            // Reset timer so it doesn't trigger repeatedly
            LastBlockTime = performance.now();
        }
        
        if (mode === "moving") {
            // Horizontal movement - left to right
            activeX += activeDir * speed * dt;
            
            // Reverse direction at edges
            var leftBound = 50;
            var rightBound = gW - BOX_W - 50;
            
            if (activeX >= rightBound) {
                activeX = rightBound;
                activeDir = -1;
            } else if (activeX <= leftBound) {
                activeX = leftBound;
                activeDir = 1;
            }
            
            // Keep at a FIXED vertical position (not affected by stack height)
            var visualTopOfStack = gH - (maxVisibleBlocks * BOX_H);
            activeY = visualTopOfStack - 140 - playerFloor * BOX_H;
            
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
                
                // Calculate target based on VISIBLE position
                var groundBase = document.getElementById('ground-base');
                var isGroundPresent = groundBase && groundBase.parentNode;
                var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
                var gH = game.clientHeight;
                
                // Target is always at the visual top of the visible stack
                var visibleStackIndex = Math.min(stack.length, maxVisibleBlocks - 1);
                settleTargetY = gH - groundHeight - BOX_H - (visibleStackIndex * BOX_H);
            }
        } else if (mode === "settling") {
            // Settle animation
            settleElapsed += dt;
            var progress = Math.min(1, settleElapsed / settleDuration);
            activeY = settleStartY + (settleTargetY - settleStartY) * progress;
            if (box) box.style.top = activeY + "px";
            if (progress >= 1) {
                mode = "placed";
                placeActiveBox();
            }
        } else if (mode === "miss") {
            // Falling off screen
            vy += GRAVITY * dt;
            activeY += vy * dt;
            if (box) box.style.top = activeY + "px";
        }
        
        updateHUD();
    }
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

function clearAllAnomalies() {
    clearAllBumpers();
}

// Hide/remove base when the 5th box is placed
// (function () {
//     var groundBase = document.getElementById('ground-base');
//     var gameEl = document.getElementById('game');
//     if (!gameEl || !groundBase) return;
//     var groundRemoved = false;

//     function tick() {
//         var count = (window.stack && Array.isArray(window.stack)) ? window.stack.length : 0;
//         if (count >= 5 && groundBase && !groundRemoved) {
//             groundBase.remove();
//             groundRemoved = true;
//             if (typeof window.arcBaseHeight !== 'undefined') window.arcBaseHeight = 0;
//             // Force reposition of all visible blocks
//             applyScrollingWindow();
//         }
//         requestAnimationFrame(tick);
//     }
//     requestAnimationFrame(tick);
// })();
