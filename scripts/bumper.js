// ==== bumper.js ====
// bumper guys, idk what tehyll look like, imade them up maybe birds? or planes?

var bumpers = [];
var lastBumperSpawn = 0;
var bumperSpawnInterval = 5000;

function createBumperGuy() {
    if (stack.length < 2) return;
    
    var bumper = document.createElement("div");
    bumper.className = "enemy bumper-guy";
    bumper.style.width = "36px";
    bumper.style.height = "36px";
    bumper.style.position = "absolute";
    bumper.style.backgroundColor = "#ff0000";
    bumper.style.borderRadius = "6px";
    bumper.style.zIndex = "10000";
    bumper.style.border = "3px solid #9a2525ff";
    bumper.innerHTML = "💥";
    bumper.style.textAlign = "center";
    bumper.style.lineHeight = "30px";
    bumper.style.fontSize = "24px";

    // from sides
    var leftSide = Math.random() > 0.5;
    var x = leftSide ? -40 : game.clientWidth + 5;
    
    // spawn in playable zone
    var gH = game.clientHeight;
    var topOfStack = gH - (5 * BOX_H); // top of 5-block
    var maxY = topOfStack - 30; // at least 30px above top block
    var minY = topOfStack - arcBaseHeight + 50; // at least 50px below arc 
    
    if (minY >= maxY) {
        minY = maxY - 80;
    }
    
    var y = minY + Math.random() * (maxY - minY);

    bumper.style.left = x + "px";
    bumper.style.top = y + "px";
    game.appendChild(bumper);

    // move horizontally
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
    if (stack.length >= 2 && currentTime - lastBumperSpawn > bumperSpawnInterval - (level * 300)) {
        if (Math.random() < 0.12 + level * 0.03) {
            createBumperGuy();
            lastBumperSpawn = currentTime;
        }
    }
    for (var i = bumpers.length - 1; i >= 0; i--) {
        var bumper = bumpers[i];
        bumper.x += bumper.vx * dt;
        bumper.element.style.left = bumper.x + "px";
        
        var bumperRect = bumper.element.getBoundingClientRect();
        // check collision with falling block
        if (mode === "falling" && box) {
            var boxRect = box.getBoundingClientRect();
            if (checkRectCollision(boxRect, bumperRect)) {
                console.log("BUMPER HIT BLOCK!");
                bumper.element.remove();
                bumpers.splice(i, 1);
                handleMiss();
                return;
            }
        }
        // remove bumper if off screen (left or right)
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