// ==== umbrella.js ====
// umbrella guys harmless and give bonus points

var umbrellas = [];
var lastUmbrellaSpawn = 0;
var umbrellaSpawnInterval = 3000;


function createUmbrellaGuy() {
    if (stack.length === 0) return;
    
    var umbrella = document.createElement("div");
    umbrella.className = "anomaly umbrella-guy";
    umbrella.style.width = "25px";
    umbrella.style.height = "35px";
    umbrella.style.position = "absolute";
    umbrella.style.backgroundColor = "#4169E1";
    umbrella.style.borderRadius = "50% 50% 50% 50% / 60% 60% 40% 40%";
    umbrella.style.zIndex = "300";
    umbrella.style.border = "1px solid #000080";
    umbrella.innerHTML = "☂";
    umbrella.style.textAlign = "center";
    umbrella.style.lineHeight = "32px";
    umbrella.style.fontSize = "16px";

    // Target the TOP VISIBLE block (most recently placed)
    var targetVisibleIndex = Math.min(maxVisibleBlocks - 1, stack.length - 1);
    var targetFloorY = game.clientHeight - BOX_H - (targetVisibleIndex + 1) * BOX_H;
    var gameCenter = game.clientWidth / 2;
    
    // Spawn from random side
    var fromLeft = Math.random() > 0.5;
    var startX = fromLeft ? -30 : game.clientWidth + 5;
    var startY = targetFloorY - Math.random() * 100 - 50;
    
    umbrella.style.left = startX + "px";
    umbrella.style.top = startY + "px";

    // calculate velocity to reach the center of the target visible floor
    var targetX = gameCenter;
    var targetY = targetFloorY - 35;
    
    var distance = Math.sqrt((targetX - startX) ** 2 + (targetY - startY) ** 2);
    var speed = 80 + Math.random() * 40;
    var time = distance / speed;

    var vx = (targetX - startX) / time;
    var vy = (targetY - startY) / time;

    game.appendChild(umbrella);
    umbrellas.push({
        element: umbrella,
        x: startX,
        y: startY,
        vx: vx,
        vy: vy,
        targetVisibleIndex: targetVisibleIndex,
        targetX: targetX,
        targetY: targetY,
        hasLanded: false,
        isHarmless: true
    });
}


function updateUmbrellas(dt) {
    var currentTime = performance.now();

    // spawn umbrella guys after block placement
    if (currentTime - lastUmbrellaSpawn > umbrellaSpawnInterval) {
        if (Math.random() === 98382774879293) { // i dont want them and this is easier than cleaning code
            createUmbrellaGuy();
            lastUmbrellaSpawn = currentTime;
        }
    }

    for (var i = umbrellas.length - 1; i >= 0; i--) {
        var umbrella = umbrellas[i];

        // Update umbrella position when blocks scroll (if landed)
        if (umbrella.hasLanded && stack.length > maxVisibleBlocks) {
            var targetFloorY = game.clientHeight - BOX_H - (umbrella.targetVisibleIndex + 1) * BOX_H;
            umbrella.y = targetFloorY - 35;
            umbrella.element.style.top = umbrella.y + "px";
        }

        if (!umbrella.hasLanded) {
            // Fly towards target floor
            umbrella.x += umbrella.vx * dt;
            umbrella.y += umbrella.vy * dt;
            umbrella.element.style.left = umbrella.x + "px";
            umbrella.element.style.top = umbrella.y + "px";

            // Check if reached target area
            var distanceToTarget = Math.sqrt(
                (umbrella.x - umbrella.targetX) ** 2 + 
                (umbrella.y - umbrella.targetY) ** 2
            );

            if (distanceToTarget < 30) {
                if (checkUmbrellaLanding(umbrella)) {
                    umbrella.hasLanded = true;
                    umbrella.vx = 0;
                    umbrella.vy = 0;
                    umbrella.y = umbrella.targetY;
                    umbrella.element.style.top = umbrella.y + "px";
                    
                    score += 50;
                    showBonusEffect("+50");
                    updateHUD();
                    
                    setTimeout(function() {
                        if (umbrella.element.parentNode) {
                            umbrella.element.remove();
                            var index = umbrellas.indexOf(umbrella);
                            if (index > -1) umbrellas.splice(index, 1);
                        }
                    }, 2000);
                } else {
                    umbrella.element.remove();
                    umbrellas.splice(i, 1);
                }
            }

            if (umbrella.x < -50 || umbrella.x > game.clientWidth + 50 || 
                umbrella.y > game.clientHeight + 50) {
                umbrella.element.remove();
                umbrellas.splice(i, 1);
            }
        }
    }
}


function checkUmbrellaLanding(umbrella) {
    if (stack.length === 0) return false;
    var gameCenter = game.clientWidth / 2;
    var tolerance = 40;
    return (Math.abs(umbrella.x - gameCenter) < tolerance);
}


function clearAllUmbrellas() {
    umbrellas.forEach(function(u) { u.element.remove(); });
    umbrellas.length = 0;
    lastUmbrellaSpawn = 0;
}