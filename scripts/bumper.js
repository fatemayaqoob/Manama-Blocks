// Bumpers, idk what tehyll look like, imade them up maybe birds? or planes?

var bumpers = [];
var lastBumperSpawn = 0;
var bumperSpawnInterval = 5000;

function createBumperGuy() {
    if (stack.length < 2) return;

    var bumper = document.createElement("div");
    bumper.className = "enemy bumper-guy";
    bumper.style.position = "absolute";
    bumper.style.zIndex = "10000";
    bumper.style.width = "100px";
    bumper.style.height = "80px";
    bumper.style.pointerEvents = "none";

    var img = document.createElement("img");
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";

    // Decide side first, then choose sprite
    var leftSide = Math.random() > 0.5;
    var isBird = Math.random() > 0.5;

    if (isBird) {
        img.src = leftSide
            ? "../static/images/bumper/FalconR.png"
            : "../static/images/bumper/FalconL.png";
    } else {
        img.src = leftSide
            ? "../static/images/bumper/HelicopterR.png"
            : "../static/images/bumper/HelicopterL.png";
    }
    bumper.appendChild(img);

    // Spawn from offscreen
    var x = leftSide ? -120 : game.clientWidth + 20;

    // Vertical spawn window above stack
    var gH = game.clientHeight;
    var topOfStack = gH - (5 * BOX_H);
    var maxY = topOfStack - 30;
    var minY = topOfStack - arcBaseHeight + 50;
    if (minY >= maxY) minY = maxY - 80;
    var y = minY + Math.random() * (maxY - minY);

    bumper.style.left = x + "px";
    bumper.style.top = y + "px";
    game.appendChild(bumper);

    var vx = leftSide ? 100 + level * 10 : -(100 + level * 10);

    bumpers.push({
        element: bumper,
        x: x,
        y: y,
        vx: vx,
        vy: 0
    });
}

function updateBumpers(dt) {
    var currentTime = performance.now();
    
    // Spawn new bumpers
    if (stack.length >= 2 && currentTime - lastBumperSpawn > bumperSpawnInterval - (level * 300)) {
        if (Math.random() < 0.12 + level * 0.03) {
            createBumperGuy();
            lastBumperSpawn = currentTime;
        }
    }
    
    // Update existing bumpers
    for (var i = bumpers.length - 1; i >= 0; i--) {
        var bumper = bumpers[i];
        bumper.x += bumper.vx * dt;
        bumper.element.style.left = bumper.x + "px";
        
        // Check collision with falling block
        if (mode === "falling" && box) {
            var bumperRect = bumper.element.getBoundingClientRect();
            var boxRect = box.getBoundingClientRect();
            if (checkRectCollision(boxRect, bumperRect)) {
                bumper.element.remove();
                bumpers.splice(i, 1);
                handleMiss();
                return;
            }
        }
        
        // Remove if off screen
        if (bumper.x < -60 || bumper.x > game.clientWidth + 60) {
            bumper.element.remove();
            bumpers.splice(i, 1);
        }
    }
}

function checkRectCollision(rect1, rect2) {
    return !(rect1.right < rect2.left ||
            rect1.left > rect2.right ||
            rect1.bottom < rect2.top ||
            rect1.top > rect2.bottom);
}

function clearAllBumpers() {
    bumpers.forEach(function(b) { b.element.remove(); });
    bumpers.length = 0;
    lastBumperSpawn = 0;
}