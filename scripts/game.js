// ==== game.js ====
// game mechanics: creating, placing, collisions

// ensure active box exists and is positioned
function initActiveBox() {
    if (!box) {
        box = document.createElement("div");
        box.id = "box";
        game.appendChild(box);
    }
    box.classList.add("block");
    box.style.width = BOX_W + "px";
    box.style.height = BOX_H + "px";
    box.style.position = "absolute";
    activeX = (game.clientWidth - BOX_W) / 2;
    activeY = 10; vy = 0; mode = "moving";
    box.style.left = activeX + "px";
    box.style.top = activeY + "px";
    box.style.backgroundColor = getCurrentColor();
    box.style.zIndex = 1000;
}

function updateStackVisibility() {
    for (var i=0;i<stack.length;i++) {
        if (stack[i]) stack[i].style.display = "block";
    }
}

function scrollUpIfNeeded() {
    var gameHeight = game.clientHeight;
    while (stackHeight + BOX_H >= gameHeight - 10 && stack.length > 0) {
        var bottom = stack.shift();
        if (bottom) bottom.remove();
        for (var i=0;i<stack.length;i++) {
        var el = stack[i];
        var t = parseFloat(el.style.top)||0;
        el.style.top = (t+BOX_H)+"px";
        }
        stackHeight = Math.max(0, stackHeight - BOX_H);
    }
    updateStackVisibility();
}

function checkCollision(y) {
    var groundY = game.clientHeight - BOX_H - stackHeight;
    return y >= groundY;
}

function handleMiss() {
    lives = Math.max(0, lives - 1);
    updateHUD();
    mode = "miss"; vy = 0;
    if (lives === 0) gameOverPending = true;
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
    var points = level*10; score+=points; placedCount++;
    var newLevel = Math.floor(placedCount/BATCH_SIZE)+1;
    if (newLevel>level){
        level=newLevel;
        speed=Math.min(MAX_SPEED,BASE_SPEED+(level-1)*SPEED_PER_LEVEL);
        showLevelUp(level);
    }
    scrollUpIfNeeded(); updateHUD();
    box=null; initActiveBox();
}
