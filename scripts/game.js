// Game mechanics: creating, placing, collisions, scrolling

function initActiveBox() {
    if (box) box.remove();
    
    box = document.createElement("div");
    box.id = "box";
    box.style.width = BOX_W + "px";
    box.style.height = BOX_H + "px";
    box.style.position = "absolute";
    box.style.zIndex = 1000;
    
    var img = document.createElement("img");
    img.src = getFloorImage(stack.length === 0);
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "fill";
    
    box.appendChild(img);
    game.appendChild(box);
    
    activeDir = Math.random() > 0.5 ? 1 : -1;
    activeX = activeDir === 1 ? 50 : (game.clientWidth - BOX_W - 50);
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
    guide.style.width = '5px';
    guide.style.backgroundColor = 'rgba(255,255,255,0.4)';
    guide.style.opacity = '5';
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
    var gH = game.clientHeight;
    var visibleHeight = Math.min(stack.length, maxVisibleBlocks) * BOX_H;
    return y >= gH - groundHeight - BOX_H - visibleHeight;
}

function triggerGameOver(reason) {
    deathReason = reason;
    playEffect("gameOver");
    gameOverPending = true;
    stopBackgroundMusic();
    mode = "gameover";
    var gameoverOverlay = document.getElementById('gameover-overlay');
    if (gameoverOverlay) gameoverOverlay.style.display = "flex";
    if (subText) subText.textContent = deathReason;
}

function handleMiss(reason) {
    showDamageEffect();
    playEffect("crash");
    lives = Math.max(0, lives - 1);
    
    if (box && box.parentNode) box.remove();
    
    if (lives === 0) {
        triggerGameOver(reason || "You misplaced the block!");
    } else {
        box = null;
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

function checkGuidelineAlignment() {
    var gameCenter = game.clientWidth / 2;
    var offset = BOX_W / 2 + 10;
    var leftGuideline = gameCenter - offset;
    var rightGuideline = gameCenter + offset;
    
    var boxLeft = activeX;
    var boxRight = activeX + BOX_W;
    
    // Check if more than 50% is outside guidelines
    var leftOverhang = leftGuideline - boxLeft;
    var rightOverhang = boxRight - rightGuideline;
    
    if (leftOverhang > BOX_W / 2 || rightOverhang > BOX_W / 2) {
        return { loseLife: true, halfScore: false };
    }
    
    // Check if any part crosses guidelines (but less than 50%)
    if (boxLeft < leftGuideline || boxRight > rightGuideline) {
        return { loseLife: false, halfScore: true };
    }
    
    return { loseLife: false, halfScore: false };
}

function applyScrollingWindow() {
    var groundBase = document.getElementById('ground-base');
    var groundHeight = groundBase && groundBase.parentNode ? groundBase.offsetHeight : 0;
    
    if (stack.length <= maxVisibleBlocks) {
        stack.forEach((block, i) => {
            if (block) {
                block.style.bottom = (groundHeight + i * BOX_H) + "px";
                block.style.top = "auto";
                block.style.display = "block";
            }
        });
        game.style.backgroundPositionY = "bottom";
    } else {
        var blocksToHide = stack.length - maxVisibleBlocks;
        
        // Switch backgrounds
        if (stack.length >= 5 && !backgroundSwitched) {
            backgroundSwitched = true;
            document.querySelectorAll('.bg-building').forEach(b => b.style.display = 'none');
            game.classList.add('second-background');
        }
        
        if (stack.length >= 9 && !game.classList.contains('third-background')) {
            game.classList.remove('second-background');
            game.classList.add('third-background');
        }
        
        // Show/hide blocks
        stack.forEach((block, i) => {
            if (block) {
                if (i < blocksToHide) {
                    block.style.display = "none";
                } else {
                    var visibleIndex = i - blocksToHide;
                    block.style.bottom = (groundHeight + visibleIndex * BOX_H) + "px";
                    block.style.top = "auto";
                    block.style.display = "block";
                }
            }
        });
    }
}

function placeActiveBox() {
    LastBlockTime = performance.now();
    
    var groundBase = document.getElementById('ground-base');
    var groundHeight = groundBase && groundBase.parentNode ? groundBase.offsetHeight : 0;
    var guidelineCheck = checkGuidelineAlignment();
    
    box.style.left = activeX + "px";
    box.style.bottom = (groundHeight + stack.length * BOX_H) + "px";
    box.style.top = "auto";
    box.id = "";
    box.style.zIndex = 1;
    
    var img = box.querySelector('img');
    var isBase = stack.length === 0;
    img.src = getFloorImage(isBase);
    if (isBase) box.setAttribute('data-is-base', 'true');
    
    stack.push(box);
    stackHeight += BOX_H;
    playEffect("blockPlace");
    updatePlayerFloor();
    
    // Apply guideline penalties
    if (guidelineCheck.loseLife) {
        showDamageEffect();
        playEffect("crash");
        lives = Math.max(0, lives - 3);
        if (lives === 0) {
            triggerGameOver("The block is off the center!");
        }
    }
    
    calculateScore(guidelineCheck);
    applyScrollingWindow();
    updateHUD();
    box = null;
    initActiveBox();
}

function getFloorImage(isBase) {
    if (isBase) return "../static/images/Base/Picture1.png";
    if (level === 1) return "../static/images/Base/Picture2.png";
    
    var floorColors = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];
    var colorIndex = (level - 2) % floorColors.length;
    return "../static/images/Floors/" + floorColors[colorIndex] + "_floor.png";
}