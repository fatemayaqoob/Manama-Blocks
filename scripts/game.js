// ==== game.js ====
// game mechanics: creating, placing, collisions

var maxVisibleBlocks = 5; // Only show 5 blocks at a time

// ensure active box exists and is positioned
function initActiveBox() {
    // Always create a new box - remove old one if exists
    if (box) {
        box.remove();
    }
    
    box = document.createElement("div");
    box.id = "box";
    game.appendChild(box);
    
    box.classList.add("block");
    box.style.width = BOX_W + "px";
    box.style.height = BOX_H + "px";
    box.style.position = "absolute";
    
    // **NEW: Reset arc angle to center**
    arcAngle = 0; // Start at center of arc
    arcDirection = Math.random() > 0.5 ? 1 : -1; // Random initial direction
    
    activeX = (game.clientWidth - BOX_W) / 2;
    activeY = 80;
    vy = 0; mode = "moving";
    box.style.left = activeX + "px";
    box.style.top = activeY + "px";
    box.style.backgroundColor = getCurrentColor();
    box.style.zIndex = 1000;
    
    // call show guide lines
    showGuideLines();
}

// show the blocks guide lines
function showGuideLines() {
    var existingGuides = document.querySelectorAll('.perfect-guide');
    existingGuides.forEach(guide => guide.remove());
    
    var gameCenter = game.clientWidth / 2;
    var halfBlockWidth = BOX_W / 2;
    var extraWidth = 5;
    
    // left guide line 
    var leftGuide = document.createElement('div');
    leftGuide.className = 'perfect-guide';
    leftGuide.style.position = 'absolute';
    leftGuide.style.left = (gameCenter - halfBlockWidth - extraWidth) + 'px';
    leftGuide.style.top = '0';
    leftGuide.style.bottom = '0';
    leftGuide.style.width = '2px';
    leftGuide.style.backgroundColor = 'rgba(255,255,255,0.4)';
    leftGuide.style.opacity = '0.8';
    leftGuide.style.zIndex = '100';
    leftGuide.style.pointerEvents = 'none';
    leftGuide.style.boxShadow = '0 0 1px rgba(0,0,0,0.3)';
    
    // right guide line 
    var rightGuide = document.createElement('div');
    rightGuide.className = 'perfect-guide';
    rightGuide.style.position = 'absolute';
    rightGuide.style.left = (gameCenter + halfBlockWidth + extraWidth) + 'px';
    rightGuide.style.top = '0';
    rightGuide.style.bottom = '0';
    rightGuide.style.width = '2px';
    rightGuide.style.backgroundColor = 'rgba(255,255,255,0.4)';
    rightGuide.style.opacity = '0.8';
    rightGuide.style.zIndex = '100';
    rightGuide.style.pointerEvents = 'none';
    rightGuide.style.boxShadow = '0 0 1px rgba(0,0,0,0.3)';
    
    game.appendChild(leftGuide);
    game.appendChild(rightGuide);
}

function checkCollision(y) {
    var groundY = game.clientHeight - BOX_H - stackHeight;
    return y >= groundY;
}

function handleMiss() {
    // Show damage effect for any miss
    showDamageEffect();
    
    lives = Math.max(0, lives - 1);
    
    // Always remove the current box on miss
    if (box && box.parentNode) { // ← Check parentNode to ensure it's still in DOM
        box.remove();
        box = null;
    }
    
    if (lives === 0) {
        gameOverPending = true;
        mode = "miss";
        updateHUD();
    } else {
        // Lives remaining - create fresh block
        mode = "moving";
        vy = 0;
        updateHUD();
        initActiveBox(); // This will create a new box
    }
}

function computeOverlapWithTop() {
    if (stack.length===0) return BOX_W;
    var top = stack[stack.length-1];
    var gRect = game.getBoundingClientRect();
    var tRect = top.getBoundingClientRect();
    var aRect = box.getBoundingClientRect();
    var aL=aRect.left-gRect.left,aR=aRect.right-gRect.left;
    var tL=tRect.left-gRect.left,tR=tRect.right-gRect.left;
    return Math.min(aR,tR)-Math.max(aL,tL);
}

function placeActiveBox() {
    var gH = game.clientHeight;
    box.style.top = (gH-BOX_H-stack.length*BOX_H)+"px";
    box.id = ""; box.style.zIndex = 1;
    stack.push(box); stackHeight += BOX_H;
    
    updatePlayerFloor();
    
    var points = level*10; score+=points; placedCount++;
    var newLevel = Math.floor(placedCount/BATCH_SIZE)+1;
    if (newLevel>level){
        level=newLevel;
        speed=Math.min(MAX_SPEED,BASE_SPEED+(level-1)*SPEED_PER_LEVEL);
        showLevelUp(level);
    }
    
    applyScrollingWindow();
    
    updateHUD();
    box=null; initActiveBox();
}

function applyScrollingWindow() {
    if (stack.length <= maxVisibleBlocks) {
        // show all blocks normally if we have 5 or fewer
        for (var i = 0; i < stack.length; i++) {
            if (stack[i]) {
                var newY = game.clientHeight - BOX_H - (i + 1) * BOX_H;
                stack[i].style.top = newY + "px";
                stack[i].style.display = "block";
            }
        }
    } else {
        // we have more than 5 blocks - apply scrolling window
        var blocksToHide = stack.length - maxVisibleBlocks;
        for (var i = 0; i < blocksToHide; i++) {
            if (stack[i]) {
                stack[i].style.display = "none";
            }
        }

        var visibleBlockIndex = 0;
        for (var i = blocksToHide; i < stack.length; i++) {
            if (stack[i]) {
                var newY = game.clientHeight - BOX_H - (visibleBlockIndex + 1) * BOX_H;
                stack[i].style.top = newY + "px";
                stack[i].style.display = "block";
                visibleBlockIndex++;
            }
        }
    }
}