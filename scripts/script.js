// doc element variables
const game = document.getElementById("game");
let box = document.getElementById("box");        // active moving box 
const pauseOverlay = document.getElementById("pause-overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayDetails = document.getElementById("overlay-details"); 
const continueBtn = document.getElementById("continue-btn");
const restartBtn = document.getElementById("restart-btn");
const timeE1 = document.getElementById("time");
const scoreE1 = document.getElementById("score");
const livesE1 = document.getElementById("lives");
const levelE1 = document.getElementById("level"); 

// constants and variables
const BOX_W = 60;   
const BOX_H = 60;   
const BASE_SPEED = 200;         // horizontal base speed (px/s)
const SPEED_PER_LEVEL = 30;     // extra speed per level
const MAX_SPEED = 1000;         // clamp so it doesn't get crazy
let speed = BASE_SPEED;         // current horizontal speed

let last = performance.now();
const keys = {};
let paused = false;
let time = 0;
let score = 0;
let lives = 3;
const MAX_LIVES = 3;
let gameOverPending = false;

// levels and color batching
const BATCH_SIZE = 10;
let placedCount = 0; 
let level = 1; 
const COLORS = [
    "gold",
    "deepskyblue",
    "crimson",
    "#49751dff",
    "#FF69B4",
    "#FFA500",
    "#4b1083ff",
    "#067575ff"
];

function getCurrentColor() {
    const batchIndex = Math.floor(placedCount / BATCH_SIZE);
    if (batchIndex < 3) return COLORS[batchIndex];
    const idx = 3 + ((batchIndex - 3) % (COLORS.length - 3));
    return COLORS[idx] || COLORS[0];
}

// stacking state
const stack = [];        
let stackHeight = 0;    

// active block state (box the user is placing rn)
let activeX = 180;
let activeY = 10;
let activeDir = 1;      // +1 = moving right, -1 = moving left
let mode = "moving";     // either moving or falling or miss
let vy = 0;              // vertical velocity when falling
const GRAVITY = 1500;    // px/s^2 - tweak for feel 

// settling animation (when a fall reaches the stack we ease to final pos) idk about this honestly 
let settleDuration = 0.12;    // seconds
let settleElapsed = 0;
let settleStartY = 0;
let settleTargetY = 0;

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
    activeY = 10;
    vy = 0;
    mode = "moving";
    // ensure active box starts above stack and is visible
    box.style.left = activeX + "px";
    box.style.top = activeY + "px";
    box.style.backgroundImage = "";
    box.style.backgroundColor = getCurrentColor();
    box.style.zIndex = 1000;
}

// show all placed blocks 
function updateStackVisibility() {
    for (let i = 0; i < stack.length; i++) {
        const el = stack[i];
        if (!el) continue;
        el.style.display = "block";
        // keep each block's original position so they remain where placed by the user 
    }
}

// scroll the stack up (keep infinite flow) 
function scrollUpIfNeeded() {
    const gameHeight = game.clientHeight;
    // remove bottom blocks while the logical stack would overflow
    while (stackHeight + BOX_H >= gameHeight - 10 && stack.length > 0) {
        const bottom = stack.shift();
        if (bottom) bottom.remove();
        // shift remaining blocks down fo other boxes show 
        for (let i = 0; i < stack.length; i++) {
            const el = stack[i];
            const topVal = parseFloat(el.style.top) || 0;
            el.style.top = (topVal + BOX_H) + "px";
        }
        stackHeight = Math.max(0, stackHeight - BOX_H);
    }

    // make sure every placed block is visible
    updateStackVisibility();

}

// updates the timing and score and lives 
function updateHUD() {
    timeE1.textContent = time.toFixed(1);
    scoreE1.textContent = score;
    livesE1.textContent = lives;
    if (levelE1) levelE1.textContent = level; 
}
// show a small transient level-up notification
function showLevelUp(lvl) {
    const existing = document.querySelector('.level-notify');
    if (existing) existing.remove();
    const n = document.createElement('div');
    n.className = 'level-notify';
    n.textContent = `Level ${lvl}`;
    game.appendChild(n);
    // fade out after 1.2s 
    setTimeout(() => {
        n.style.opacity = '0';
        setTimeout(() => n.remove(), 700);
    }, 1200);
}

// place the active box into the stack (freeze it) and spawn a new active box
function placeActiveBox() {
    const gameH = game.clientHeight;
    box.style.top = `${gameH - BOX_H - stack.length * BOX_H}px`;
    box.id = "";
    box.style.zIndex = 1;
    stack.push(box);
    stackHeight += BOX_H;
    // award points based on current level
    const points = level * 10;
    score += points;
    placedCount += 1;
    // compute level after placing
    const newLevel = Math.floor(placedCount / BATCH_SIZE) + 1;
    if (newLevel > level) {
        level = newLevel;
        // increase horizontal speed with level
        speed = Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * SPEED_PER_LEVEL);
        showLevelUp(level); // show level alert
    }
    // handle removals/scrolling now that box is placed
    scrollUpIfNeeded();
    // update HUD after final stack state
    updateHUD();
    // spawn next box
    box = null;
    initActiveBox();
}

// collision testing (returns true if active box has reached top of stack)
function checkCollision(y) {
    const gameHeight = game.clientHeight;
    const groundY = gameHeight - BOX_H - stackHeight;
    return y >= groundY;
}
//handle a miss (no horizontal overlap with top stack)
function handleMiss() {
    lives = Math.max(0, lives - 1);
    updateHUD();
    mode = "miss";
    vy = 0;
    // show game over after the last box has already fallen off the stack 
    if (lives === 0) {
        gameOverPending = true;
    }
}

// compute horizontal overlap against top block using bounding rects (more robust)
function computeOverlapWithTop() {
    if (stack.length === 0) return BOX_W; // ground = full width success

    const top = stack[stack.length - 1];
    const gameRect = game.getBoundingClientRect();
    const topRect = top.getBoundingClientRect();
    // use the active box element if available, otherwise estimate from activeX
    let activeLeft, activeRight;
    if (box) {
        const aRect = box.getBoundingClientRect();
        activeLeft = aRect.left - gameRect.left;
        activeRight = aRect.right - gameRect.left;
    } else {
        activeLeft = activeX;
        activeRight = activeX + BOX_W;
    }

    const topLeft = topRect.left - gameRect.left;
    const topRight = topRect.right - gameRect.left;

    const overlap = Math.min(activeRight, topRight) - Math.max(activeLeft, topLeft);
    return overlap;
}

// overlay helpers — now accepts optional details text
function showOverlay(title, showContinue = true, details = "") {
    overlayTitle.textContent = title;
    overlayDetails.textContent = details;
    continueBtn.style.display = showContinue ? "inline-block" : "none";
    restartBtn.style.display = "inline-block";
    pauseOverlay.style.display = "flex";
}

function resumeGame() {
    // don't resume if game over
    if (lives === 0) return;
    pauseOverlay.style.display = "none";
    paused = false;
}

function restartGame() {
    // clear placed stack
    stack.forEach(el => el.remove());
    stack.length = 0;
    stackHeight = 0;
    // clear active box
    if (box) {
        box.remove();
        box = null;
    }
    // reset stats
    score = 0;
    time = 0;
    lives = MAX_LIVES;
    placedCount = 0;
    level = 1; // reset level
    gameOverPending = false;
    paused = false;
    // hide overlay and clear details
    overlayDetails.textContent = "";
    pauseOverlay.style.display = "none";
    // spawn a new active box and update HUD
    initActiveBox();
    updateHUD();
}

// key handlers — Enter starts falling; put active box on top
window.addEventListener("keydown", e => {
    // allow Restart on Enter after Game Over
    if (lives === 0 && e.key === "Enter") {
        restartGame();
        return;
    }

    // ignore other input after game over except Escape
    if (paused && lives === 0 && e.key !== "Escape") return;

    keys[e.key] = true;

    if (e.key === "p" || e.key === "Escape") {
        if (!paused) {
            paused = true;
            showOverlay("PAUSED", true);
        } else {
            if (lives === 0) return;
            resumeGame();
        }
    }

    // Enter drops the box (when moving)
    if (e.key === "Enter" && mode === "moving" && !paused) {
        mode = "falling";
        vy = 0;
        // ensure the falling box is above all placed blocks so you can see it
        if (box) box.style.zIndex = 20000;
    }
});
window.addEventListener("keyup", e => keys[e.key] = false);

// button handlers
continueBtn.addEventListener("click", resumeGame);
restartBtn.addEventListener("click", restartGame);

// initialize
lives = MAX_LIVES;
updateHUD();
initActiveBox();

// main loop
function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05); // clamp dt
    last = now;

    if (!paused) {
        time += dt;

        const gameW = game.clientWidth;
        const gameH = game.clientHeight;

        if (mode === "moving") {
            // automatic horizontal movement (bounce at edges)
            activeX += activeDir * speed * dt;
            if (activeX <= 0) {
                activeX = 0;
                activeDir = 1;
            } else if (activeX >= gameW - BOX_W) {
                activeX = gameW - BOX_W;
                activeDir = -1;
            }

            if (box) {
                box.style.left = `${activeX}px`;
                box.style.top = `${activeY}px`;
            }

            updateHUD();

        } else if (mode === "falling") {
            // physics-driven fall
            vy += GRAVITY * dt;
            activeY += vy * dt;
            if (box) box.style.top = `${activeY}px`;

            // check collision with logical stack top
            if (checkCollision(activeY)) {
                // start a short settle animation to visually land the block
                settleStartY = activeY;
                settleTargetY = gameH - BOX_H - stack.length * BOX_H;
                settleElapsed = 0;
                mode = "settling";
                // keep box on top while settling
                if (box) box.style.zIndex = 20000;
            }

            const overlap = computeOverlapWithTop();
            // treat tiny overlaps as success (1px tolerance)
            if (overlap >= 1) {
                // successful placement
                // snap the element to the correct stack top based on how many blocks are already placed
                const gameH = game.clientHeight;
                box.style.top = `${gameH - BOX_H - stack.length * BOX_H}px`;

                box.id = "";
                box.style.zIndex = 1;
                stack.push(box);
                stackHeight += BOX_H;

                // award points based on current level
                const points = level * 10;
                score += points;

                placedCount += 1;
                // compute level after placing
                const newLevel = Math.floor(placedCount / BATCH_SIZE) + 1;
                if (newLevel > level) {
                    level = newLevel;
                    // increase horizontal speed with level
                    speed = Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * SPEED_PER_LEVEL);
                    showLevelUp(level); // show level alert
                }

                // handle removals/scrolling now that box is placed
                scrollUpIfNeeded();

                // update HUD after final stack state
                updateHUD();

                // spawn next box
                box = null;
                initActiveBox();
            } else {
                // miss
                handleMiss();
            }

        } else if (mode === "settling") {
            // ease box from current Y to targetY so user sees the landing
            settleElapsed += dt;
            const t = Math.min(1, settleElapsed / settleDuration);
            // simple ease-out quad
            const ease = 1 - Math.pow(1 - t, 2);
            activeY = settleStartY + (settleTargetY - settleStartY) * ease;
            if (box) box.style.top = `${activeY}px`;

            if (t >= 1) {
                // finish and place permanently
                placeActiveBox();
            }

        } else if (mode === "miss") {
            // let the missed box continue falling off-screen visually
            vy += GRAVITY * dt;
            activeY += vy * dt;
            if (box) box.style.top = `${activeY}px`;

            if (activeY > game.clientHeight + 100) {
                // remove missed box element
                if (box) box.remove();
                box = null;

                if (lives > 0) {
                    // spawn next active box
                    initActiveBox();
                } else {
                    // final missed box finished falling -> show GAME OVER now
                    if (gameOverPending) {
                        gameOverPending = false;
                        paused = true;
                        const details = `Level: ${level} — Time: ${time.toFixed(1)}s — Score: ${score}`;
                        showOverlay("GAME OVER", false, details);
                    }
                }
            }
        }

        // update HUD each frame
        updateHUD();
    }

    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);