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
        //here 
                // // Reject if it doesn't actually touch the top block
                // if (!checkBlockTouchesStack(box.getBoundingClientRect())) {
                //     handleMiss();
                //     requestAnimationFrame(loop);
                //     return;
                // }

                var overlap = computeOverlapWithTop();
                if (overlap <= 0) {
                    handleMiss();
                    requestAnimationFrame(loop);
                    return;
                }
                mode = "settling";
                settleElapsed = 0;
                settleStartY = activeY;
                
                // Calculate proper target position
                var groundBase = document.getElementById('ground-base');
                var isGroundPresent = groundBase && groundBase.parentNode;
                var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
                settleTargetY = gH - groundHeight - BOX_H - stack.length * BOX_H;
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

function updatePlayerFloor() {
    playerFloor = 0;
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
