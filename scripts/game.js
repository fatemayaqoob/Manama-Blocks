// game mechanics: creating, placing, collisions, scrolling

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
    var gH = game.clientHeight;
    var visibleHeight = Math.min(stack.length, maxVisibleBlocks) * BOX_H;
    return y >= gH - groundHeight - BOX_H - visibleHeight;
}

function handleMiss(reason) {
    showDamageEffect();
    playEffect("crash");
    lives = Math.max(0, lives - 1);
    
    if (box && box.parentNode) {
        box.remove();
        // box - null;
    }
    
    if (lives === 0) {
        deathReason = reason || "You misplaced the block!";
        playEffect("gameOver");
        gameOverPending = true;
        stopBackgroundMusic();
        mode = "gameover";
        var gameoverOverlay = document.getElementById('gameover-overlay');
        if (gameoverOverlay) gameoverOverlay.style.display = "flex";
        if (subText) subText.textContent = deathReason;
    } else {
        // mode = "moving";
        // vy = 0;
        box - null;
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
    
    // check if more than 50% passes left guideline
    var leftOverhang = leftGuideline - boxLeft;
    if (leftOverhang > BOX_W / 2) {
        return { loseLife: true, halfScore: false };
    }
    
    // check if more than 50% passes right guideline
    var rightOverhang = boxRight - rightGuideline;
    if (rightOverhang > BOX_W / 2) {
        return { loseLife: true, halfScore: false };
    }
    
    // check if any part passes either guideline (but less than 50%)
    var passesLeft = boxLeft < leftGuideline;
    var passesRight = boxRight > rightGuideline;
    
    if (passesLeft || passesRight) {
        return { loseLife: false, halfScore: true };
    }
    
    // perfect placement - within guidelines
    return { loseLife: false, halfScore: false };
}

function applyScrollingWindow() {
    var groundBase = document.getElementById('ground-base');
    var isGroundPresent = groundBase && groundBase.parentNode;
    var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
    
    if (stack.length <= maxVisibleBlocks) {
        for (var i = 0; i < stack.length; i++) {
            if (stack[i]) {
                stack[i].style.bottom = (groundHeight + i * BOX_H) + "px";
                stack[i].style.top = "auto";
                stack[i].style.display = "block";
            }
        }
        game.style.backgroundPositionY = "bottom";
    } else {
        var blocksToHide = stack.length - maxVisibleBlocks;
        
        // first switch: hide buildings and change to second background
        if (stack.length >= 5 && !backgroundSwitched) {
            backgroundSwitched = true;
            buildingsHidden = true;
            
            try {
                var buildings = document.querySelectorAll('.bg-building');
                buildings.forEach(function(building) {
                    building.style.display = 'none';
                });
                game.classList.add('second-background');
            } catch (e) {
                console.error("Error in first switch:", e);
            }
        }
        
        // second switch: change to third background
        if (stack.length >= 9 && backgroundSwitched && !game.classList.contains('third-background')) {
            try {
                game.classList.remove('second-background');
                game.classList.add('third-background');
            } catch (e) {
                console.error("Error in second switch:", e);
            }
        }
        
        // hide oldest blocks
        for (var i = 0; i < blocksToHide; i++) {
            if (stack[i] && stack[i].style) {
                stack[i].style.display = "none";
            }
        }
        
        // show visible blocks
        for (var i = blocksToHide; i < stack.length; i++) {
            if (stack[i] && stack[i].style) {
                var visibleIndex = i - blocksToHide;
                stack[i].style.bottom = (groundHeight + visibleIndex * BOX_H) + "px";
                stack[i].style.top = "auto";
                stack[i].style.display = "block";
            }
        }
    }
}

function placeActiveBox() {
    // Reset inactivity timer
    LastBlockTime = performance.now();
    
    var groundBase = document.getElementById('ground-base');
    var isGroundPresent = groundBase && groundBase.parentNode;
    var groundHeight = isGroundPresent ? groundBase.offsetHeight : 0;
    
    // check guideline alignment before placing
    var guidelineCheck = checkGuidelineAlignment();
    
    box.style.left = activeX + "px";
    box.style.bottom = stack.length === 0 && isGroundPresent ? groundHeight + "px" : (groundHeight + stack.length * BOX_H) + "px";
    box.style.top = "auto";
    box.id = "";
    box.style.zIndex = 1;
    
    var img = box.querySelector('img');
    var isBase = stack.length === 0;
    img.src = getFloorImage(isBase);
    if (isBase) {
        box.setAttribute('data-is-base', 'true');
    }
    
    stack.push(box);
    stackHeight += BOX_H;
    playEffect("blockPlace");
    updatePlayerFloor();
    
    // apply guideline penalties
    if (guidelineCheck.loseLife) {
        showDamageEffect();
        playEffect("crash");
        lives = Math.max(0, lives - 3);
        if (lives === 0) {
            deathReason = "The block is off centered from the foundation!";
            playEffect("gameOver");
            gameOverPending = true;
            stopBackgroundMusic();
            mode = "gameover";
            var gameoverOverlay = document.getElementById('gameover-overlay');
            if (gameoverOverlay) gameoverOverlay.style.display = "flex";
            if (subText) subText.textContent = deathReason;
        }
    }
    
    calculateScore(guidelineCheck);
    applyScrollingWindow();
    updateHUD();
    box = null;
    initActiveBox();
}

function getFloorImage(isBase) {
    if (isBase) {
        return "../static/images/gemini/Picture1.png";
    }
    
    if (level === 1) {
        return "../static/images/gemini/Picture2.png";
    }
    
    var floorColors = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'];
    var colorIndex = (level - 2) % floorColors.length;
    return "../static/images/Floors/" + floorColors[colorIndex] + "_floor.png";
}