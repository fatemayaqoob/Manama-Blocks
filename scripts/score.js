// Score, level, and HUD management

function updateHUD() {
    timeE1.textContent = time.toFixed(1);
    scoreE1.textContent = score;
    livesE1.textContent = lives;
    if (levelE1) levelE1.textContent = level;
    
    var fpsEl = document.getElementById("fps");
    if (fpsEl && typeof currentFPS !== 'undefined') {
        fpsEl.textContent = currentFPS;
    }
}

function showLevelUp(lvl) {
    var existing = document.querySelector('.level-notify');
    if (existing) existing.remove();
    
    var n = document.createElement('div');
    n.className = 'level-notify';
    n.textContent = 'Level ' + lvl;
    game.appendChild(n);
    setTimeout(function() {
        n.style.opacity = '0';
        setTimeout(function() { n.remove(); }, 700);
    }, 1200);
}

function updatePlayerFloor() {
    playerFloor = 0;
}

function calculateScore(guidelineCheck) {
    var scoreGain = level * 10;
    
    // I CANNOT FUCKING GET A BONUS WITH THIS *keeping it for hard mode or smth
    if (guidelineCheck.halfScore || guidelineCheck.loseLife) {
        bonusEligibilityLost = true;
    }

    // // easy
    // if (guidelineCheck.loseLife) {
    //     bonusEligibilityLost = true;
    // }
    
    // perfect placement bonus
    var perfectAlignment = false;
    if (!bonusEligibilityLost && stack.length > 0) {
        var top = stack[stack.length - 1];
        var gRect = game.getBoundingClientRect();
        var tRect = top.getBoundingClientRect();
        var aRect = box.getBoundingClientRect();
        
        var topLeft = tRect.left - gRect.left;
        var activeLeft = aRect.left - gRect.left;
        var topRight = tRect.right - gRect.left;
        var activeRight = aRect.right - gRect.left;
        
        // 1px tolerance
        var leftMatch = Math.abs(topLeft - activeLeft) <= 1;
        var rightMatch = Math.abs(topRight - activeRight) <= 1;
        
        if (leftMatch && rightMatch) {
            perfectAlignment = true;
        }
    }
    
    if (perfectAlignment) {
        scoreGain = scoreGain * 2;
        showBonusEffect("PERFECT! x2");
    } else if (guidelineCheck.halfScore) {
        // passed guidelines === half score
        scoreGain = Math.floor(scoreGain / 2);
    }
    
    score += scoreGain;
    placedCount++;
    var newLevel = Math.floor(placedCount / BATCH_SIZE) + 1;
    if (newLevel > level) {
        level = newLevel;
        speed = Math.min(MAX_SPEED, BASE_SPEED + (level - 1) * SPEED_PER_LEVEL);
        showLevelUp(level);
    }
}