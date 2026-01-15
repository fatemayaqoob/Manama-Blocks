// Enemy spawning and collision system

var birds = [];
var helicopters = [];
var lastBirdSpawn = 0;
var lastHelicopterSpawn = 0;
var birdSpawnInterval = 4000;
var helicopterSpawnInterval = 6000;

function createEnemy(type) {
    if (stack.length < 2) return;

    var enemy = document.createElement("div");
    enemy.className = "enemy " + type;
    enemy.style.position = "absolute";
    enemy.style.zIndex = "10000";
    enemy.style.pointerEvents = "none";

    var isHelicopter = type === "helicopter";
    enemy.style.width = isHelicopter ? "100px" : "40px";
    enemy.style.height = isHelicopter ? "80px" : "25px";

    var img = document.createElement("img");
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";

    var leftSide = Math.random() < 0.5;
    var imgName = isHelicopter ? "Helicopter" : "Falcon";
    img.src = "../static/images/Bumpers/" + imgName + (leftSide ? "R" : "L") + ".png";
    enemy.appendChild(img);

    var x = leftSide ? -120 : game.clientWidth + 20;
    var topOfStack = game.clientHeight - (5 * BOX_H);
    var minY = topOfStack - (isHelicopter ? 10 : 20);
    var maxY = topOfStack + (isHelicopter ? 40 : 30);
    if (minY >= maxY) minY = maxY - 50;
    var y = minY + Math.random() * (maxY - minY);

    enemy.style.left = x + "px";
    enemy.style.top = y + "px";
    game.appendChild(enemy);

    var baseSpeed = isHelicopter ? 180 : 250;
    var levelMultiplier = isHelicopter ? 15 : 20;
    var vx = leftSide ? baseSpeed + level * levelMultiplier : -(baseSpeed + level * levelMultiplier);

    var enemyObj = { element: enemy,
        x: x, 
        y: y, 
        vx: vx
    };
    (isHelicopter ? helicopters : birds).push(enemyObj);
}

function updateBumpers(dt) {
    if (stack.length < 2) return;
    
    var currentTime = performance.now();
    
    // Spawn enemies
    if (currentTime - lastBirdSpawn > birdSpawnInterval - (level * 200)) {
        if (Math.random() < 0.08 + level * 0.02) {
            createEnemy("bird");
            lastBirdSpawn = currentTime;
        }
    }
    
    if (currentTime - lastHelicopterSpawn > helicopterSpawnInterval - (level * 250)) {
        if (Math.random() < 0.06 + level * 0.015) {
            createEnemy("helicopter");
            lastHelicopterSpawn = currentTime;
        }
    }
    
    // Update birds
    updateEnemyArray(birds, dt, "You killed a bird!");
    
    // Update helicopters
    updateEnemyArray(helicopters, dt, "You crashed into a helicopter!");
}

function updateEnemyArray(array, dt, deathMessage) {
    for (var i = array.length - 1; i >= 0; i--) {
        var enemy = array[i];
        enemy.x += enemy.vx * dt;
        enemy.element.style.left = enemy.x + "px";
        
        // Check collision with falling block
        if (mode === "falling" && box) {
            var enemyRect = enemy.element.getBoundingClientRect();
            var boxRect = box.getBoundingClientRect();
            if (checkRectCollision(boxRect, enemyRect)) {
                enemy.element.remove();
                array.splice(i, 1);
                handleMiss(deathMessage);
                return;
            }
        }
        
        // Remove if off screen
        if (enemy.x < -120 || enemy.x > game.clientWidth + 120) {
            enemy.element.remove();
            array.splice(i, 1);
        }
    }
}

function checkRectCollision(rect1, rect2) {
    return !(rect1.right < rect2.left || rect1.left > rect2.right || rect1.bottom < rect2.top || rect1.top > rect2.bottom);
}

function clearAllBumpers() {
    [birds, helicopters].forEach(arr => {
        arr.forEach(e => e.element.remove());
        arr.length = 0;
    });
    lastBirdSpawn = lastHelicopterSpawn = 0;
}