// Game mechanics: creating, placing, collisions, scorlling

var maxVisibleBlocks = 5;
var backgroundSwitched = false;
var BACKGROUND_SWITCH_THRESHOLD = 5 ; // Switch after 5 blocks are placed

function initActiveBox() {
    if (box) box.remove();
    
    box = document.createElement("div");
    box.id = "box";
    box.style.width = BOX_W + "px";
    box.style.height = BOX_H + "px";
    box.style.position = "absolute";
    box.style.zIndex = 1000;
    
    var img = document.createElement("img");
    img.src = "../static/images/gemini/Picture2.png";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    box.appendChild(img);
    
    game.appendChild(box);
    
    // Reset arc to center
    arcAngle = 0;
    arcDirection = Math.random() > 0.5 ? 1 : -1;
    activeX = (game.clientWidth - BOX_W) / 2;
    activeY = 80;
    vy = 0;
    mode = "moving";
    box.style.left = activeX + "px";
    box.style.top = activeY + "px";
    
    showGuideLines();
}

function createGuideLine(leftPos) {
    var guide = document.createElement('div');
    guide.className = 'perfect-guide';
    guide.style.position = 'absolute';
    guide.style.left = leftPos + 'px';
    guide.style.top = '0';
    guide.style.bottom = '0';
    guide.style.width = '2px';
    guide.style.backgroundColor = 'rgba(255,255,255,0.4)';
    guide.style.opacity = '0.8';
    guide.style.zIndex = '100';
    guide.style.pointerEvents = 'none';
    guide.style.boxShadow = '0 0 1px rgba(0,0,0,0.3)';
    return guide;
}

function showGuideLines() {
    document.querySelectorAll('.perfect-guide').forEach(guide => guide.remove());
    
    var gameCenter = game.clientWidth / 2;
    var offset = BOX_W / 2 + 10;
    
    game.appendChild(createGuideLine(gameCenter - offset));
    game.appendChild(createGuideLine(gameCenter + offset));
}

function checkCollision(y) {
    var groundBase = document.getElementById('ground-base');
    var groundHeight = groundBase ? groundBase.offsetHeight : 0;
    return y >= game.clientHeight - groundHeight - BOX_H - stackHeight;
}

function handleMiss() {
    showDamageEffect();
    playEffect("crash");  //sound effect 
    lives = Math.max(0, lives - 1);
    
    if (box && box.parentNode) {
        box.remove();
        box = null;
    }
    
    if (lives === 0) {
        playEffect("gameOver");  //losing sound
        gameOverPending = true;
        stopBackgroundMusic();
        mode = "gameover";
        // Show game over overlay
        var gameoverOverlay = document.getElementById('gameover-overlay');
        if (gameoverOverlay) {
            gameoverOverlay.style.display = "flex";
        }
    } else {
        mode = "moving";
        vy = 0;
        initActiveBox();
    }
    updateHUD();
}

function computeOverlapWithTop() {
    if (stack.length === 0) return BOX_W;
    
    var top = stack[stack.length - 1];
    var gRect = game.getBoundingClientRect();
    var tRect = top.getBoundingClientRect();
    var aRect = box.getBoundingClientRect();
    var aL = aRect.left - gRect.left, aR = aRect.right - gRect.left;
    var tL = tRect.left - gRect.left, tR = tRect.right - gRect.left;
    return Math.min(aR, tR) - Math.max(aL, tL);
}

function applyScrollingWindow() {
    var groundBase = document.getElementById('ground-base');
    var isGroundPresent = groundBase && groundBase.parentNode;
    var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
    
    if (stack.length <= maxVisibleBlocks) {
        // Show all blocks - position from bottom
        for (var i = 0; i < stack.length; i++) {
            if (stack[i]) {
                // Use absolute bottom positioning
                stack[i].style.bottom = (groundHeight + i * BOX_H) + "px";
                stack[i].style.top = "auto"; // Clear any top positioning
                stack[i].style.display = "block";
            }
        }
    } else {
        // Apply scrolling window
        var blocksToHide = stack.length - maxVisibleBlocks;
        backgroundYOffset = blocksToHide * BOX_H;
        
        // Check if we should switch background
        if (blocksToHide >= BACKGROUND_SWITCH_THRESHOLD && !backgroundSwitched) {
            backgroundSwitched = true;
            game.classList.add('second-background');
        }
        
        game.style.backgroundPositionY = backgroundYOffset + "px";
        
        // Hide older blocks
        for (var i = 0; i < blocksToHide; i++) {
            if (stack[i]) {
                stack[i].style.display = "none";
            }
        }
        
        // Show visible blocks - position from absolute bottom
        for (var i = blocksToHide; i < stack.length; i++) {
            if (stack[i]) {
                var visibleIndex = i - blocksToHide;
                // Position from absolute bottom: 0px for first visible block
                stack[i].style.bottom = (visibleIndex * BOX_H) + "px";
                stack[i].style.top = "auto"; // Clear top positioning
                stack[i].style.display = "block";
            }
        }
    }
}

function placeActiveBox() {
    var gH = game.clientHeight;
    var groundBase = document.getElementById('ground-base');
    var isGroundPresent = groundBase && groundBase.parentNode;
    var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
    
    // For the first block, position it directly on the ground base
    if (stack.length === 0 && isGroundPresent) {
        box.style.bottom = groundHeight + "px";
        box.style.top = "auto";
    } else {
        // Use bottom positioning for consistency
        box.style.bottom = (groundHeight + stack.length * BOX_H) + "px";
        box.style.top = "auto";
    }
    
    box.id = "";
    box.style.zIndex = 1;
    
    // Set correct image based on stack position
    var img = box.querySelector('img');
    if (stack.length === 0) {
        img.src = "../static/images/gemini/Picture1.png";
        box.setAttribute('data-is-base', 'true');
    } else {
        img.src = "../static/images/gemini/Picture2.png";
    }
    
    stack.push(box);
    stackHeight += BOX_H;
    playEffect("blockPlace");  //sound effect 
    updatePlayerFloor();
    
    // Update score and level
    score += level * 10;
    placedCount++;
    var newLevel = Math.floor(placedCount / BATCH_SIZE) + 1;
    if (newLevel > level) {
        level = newLevel;
        speed = Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * SPEED_PER_LEVEL);
        showLevelUp(level);
    }
    
    applyScrollingWindow();
    updateHUD();
    box = null;
    initActiveBox();
}


//here 
// function checkRectCollision(rect1, rect2) {
//     return !(rect1.right < rect2.left ||
//             rect1.left > rect2.right ||
//             rect1.bottom < rect2.top ||
//             rect1.top > rect2.bottom);
// }

// // Ensure a falling block truly touches the stack’s top block
// function checkBlockTouchesStack(boxRect) {
//     if (stack.length === 0) return true; // base case

//     var lastBlock = stack[stack.length - 1];
//     var lastRect = lastBlock.getBoundingClientRect();

//     var verticalGap = lastRect.top - boxRect.bottom;
//     if (verticalGap > 3) return false; // too much vertical gap

//     var overlap = Math.min(boxRect.right, lastRect.right) - Math.max(boxRect.left, lastRect.left);
//     return overlap > BOX_W * 0.2; // require at least 20% horizontal overlap
// }