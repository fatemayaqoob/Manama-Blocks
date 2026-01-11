// Game mechanics: creating, placing, collisions, scorlling

var maxVisibleBlocks = 5;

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
    lives = Math.max(0, lives - 1);
    
    if (box && box.parentNode) {
        box.remove();
        box = null;
    }
    
    if (lives === 0) {
        gameOverPending = true;
        mode = "miss";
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

function placeActiveBox() {
    var gH = game.clientHeight;
    var groundBase = document.getElementById('ground-base');
    var groundHeight = groundBase ? groundBase.offsetHeight : 0;
    
    box.style.top = (gH - groundHeight - BOX_H - stack.length * BOX_H) + "px";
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

function applyScrollingWindow() {
    if (stack.length <= maxVisibleBlocks) {
        // Show all blocks
        for (var i = 0; i < stack.length; i++) {
            if (stack[i]) {
                stack[i].style.top = (game.clientHeight - BOX_H - (i + 1) * BOX_H) + "px";
                stack[i].style.display = "block";
            }
        }
    } else {
        // Apply scrolling window
        var blocksToHide = stack.length - maxVisibleBlocks;
        backgroundYOffset = blocksToHide * BOX_H;
        game.style.backgroundPositionY = backgroundYOffset + "px";
        
        // Hide older blocks except base
        for (var i = 0; i < blocksToHide; i++) {
            if (stack[i]) {
                stack[i].style.display = stack[i].getAttribute('data-is-base') === 'true' ? "block" : "none";
            }
        }
        
        // Show visible blocks
        var visibleBlockIndex = 0;
        for (var i = blocksToHide; i < stack.length; i++) {
            if (stack[i]) {
                stack[i].style.top = (game.clientHeight - BOX_H - (visibleBlockIndex + 1) * BOX_H) + "px";
                stack[i].style.display = "block";
                visibleBlockIndex++;
            }
        }
    }
}