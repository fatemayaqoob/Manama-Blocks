// Bumpers - Birds and Helicopters with separate control

var bumpers = [];
var birds = [];
var helicopters = [];

var lastBirdSpawn = 0;
var lastHelicopterSpawn = 0;

var birdSpawnInterval = 4000;
var helicopterSpawnInterval = 6000;

function createBird() {
    if (stack.length < 2) return;

    var bird = document.createElement("div");
    bird.className = "enemy bird";
    bird.style.position = "absolute";
    bird.style.zIndex = "10000";
    bird.style.width = "80px";
    bird.style.height = "60px"; //if we want to change the sizes of the birds 
    bird.style.pointerEvents = "none";

    var img = document.createElement("img");
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";

    // Randomly choose side (0 = left, 1 = right)
    var randomSide = Math.floor(Math.random() * 2);
    var leftSide = randomSide === 0;
    
    img.src = leftSide
        ? "../static/images/bumper/FalconR.png"
        : "../static/images/bumper/FalconL.png";
    bird.appendChild(img);

    var x = leftSide ? -120 : game.clientWidth + 20;
    var gH = game.clientHeight;
    var topOfStack = gH - (5 * BOX_H);
    var maxY = topOfStack - 30;
    var minY = topOfStack - arcBaseHeight + 50;
    if (minY >= maxY) minY = maxY - 80;
    var y = minY + Math.random() * (maxY - minY);

    bird.style.left = x + "px";
    bird.style.top = y + "px";
    game.appendChild(bird);

    var vx = leftSide ? 120 + level * 15 : -(120 + level * 15);

    birds.push({
        element: bird,
        x: x,
        y: y,
        vx: vx
    });
}

function createHelicopter() {
    if (stack.length < 2) return;

    var helicopter = document.createElement("div");
    helicopter.className = "enemy helicopter";
    helicopter.style.position = "absolute";
    helicopter.style.zIndex = "10000";
    helicopter.style.width = "100px";
    helicopter.style.height = "80px";
    helicopter.style.pointerEvents = "none";

    var img = document.createElement("img");
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";

    // Randomly choose side (0 = left, 1 = right)
    var randomSide = Math.floor(Math.random() * 2);
    var leftSide = randomSide === 0;
    
    img.src = leftSide
        ? "../static/images/bumper/HelicopterR.png"
        : "../static/images/bumper/HelicopterL.png";
    helicopter.appendChild(img);

    var x = leftSide ? -120 : game.clientWidth + 20;
    var gH = game.clientHeight;
    var topOfStack = gH - (5 * BOX_H);
    var maxY = topOfStack - 30;
    var minY = topOfStack - arcBaseHeight + 50;
    if (minY >= maxY) minY = maxY - 80;
    var y = minY + Math.random() * (maxY - minY);

    helicopter.style.left = x + "px";
    helicopter.style.top = y + "px";
    game.appendChild(helicopter);

    var vx = leftSide ? 80 + level * 8 : -(80 + level * 8);

    helicopters.push({
        element: helicopter,
        x: x,
        y: y,
        vx: vx
    });
}

function updateBumpers(dt) {
    var currentTime = performance.now();
    
    // Spawn birds
    if (stack.length >= 2 && currentTime - lastBirdSpawn > birdSpawnInterval - (level * 200)) {
        if (Math.random() < 0.08 + level * 0.02) {
            createBird();
            lastBirdSpawn = currentTime;
        }
    }
    
    // Spawn helicopters
    if (stack.length >= 2 && currentTime - lastHelicopterSpawn > helicopterSpawnInterval - (level * 250)) {
        if (Math.random() < 0.06 + level * 0.015) {
            createHelicopter();
            lastHelicopterSpawn = currentTime;
        }
    }
    
    // Update birds
    for (var i = birds.length - 1; i >= 0; i--) {
        var bird = birds[i];
        bird.x += bird.vx * dt;
        bird.element.style.left = bird.x + "px";
        
        // Check collision with falling block
        if (mode === "falling" && box) {
            var birdRect = bird.element.getBoundingClientRect();
            var boxRect = box.getBoundingClientRect();
            if (checkRectCollision(boxRect, birdRect)) {
                bird.element.remove();
                birds.splice(i, 1);
                handleMiss();
                return;
            }
        }
        
        // Remove if off screen
        if (bird.x < -60 || bird.x > game.clientWidth + 60) {
            bird.element.remove();
            birds.splice(i, 1);
        }
    }
    
    // Update helicopters
    for (var i = helicopters.length - 1; i >= 0; i--) {
        var helicopter = helicopters[i];
        helicopter.x += helicopter.vx * dt;
        helicopter.element.style.left = helicopter.x + "px";
        
        // Check collision with falling block
        if (mode === "falling" && box) {
            var helicopterRect = helicopter.element.getBoundingClientRect();
            var boxRect = box.getBoundingClientRect();
            if (checkRectCollision(boxRect, helicopterRect)) {
                helicopter.element.remove();
                helicopters.splice(i, 1);
                handleMiss();
                return;
            }
        }
        
        // Remove if off screen
        if (helicopter.x < -60 || helicopter.x > game.clientWidth + 60) {
            helicopter.element.remove();
            helicopters.splice(i, 1);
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
    birds.forEach(function(b) { b.element.remove(); });
    helicopters.forEach(function(h) { h.element.remove(); });
    birds.length = 0;
    helicopters.length = 0;
    lastBirdSpawn = 0;
    lastHelicopterSpawn = 0;
}