// ==== effects.js ====
// shared visual effects for anomalies

function showBonusEffect(text) {
    var effect = document.createElement("div");
    effect.style.position = "absolute";
    effect.style.left = "50%";
    effect.style.top = "30%";
    effect.style.transform = "translate(-50%, -50%)";
    effect.style.color = "#FFD700";
    effect.style.fontSize = "20px";
    effect.style.fontWeight = "bold";
    effect.style.textShadow = "2px 2px 4px rgba(0,0,0,0.8)";
    effect.style.zIndex = "9999";
    effect.style.pointerEvents = "none";
    effect.textContent = text;
    
    game.appendChild(effect);
    setTimeout(function() {
        effect.style.opacity = "0";
        effect.style.transition = "opacity 0.5s";
        setTimeout(function() { effect.remove(); }, 500);
    }, 200);
}


function showDamageEffect() {
    var effect = document.createElement("div");
    effect.style.position = "absolute";
    effect.style.inset = "0";
    effect.style.background = "rgba(255,0,0,0.4)";
    effect.style.pointerEvents = "none";
    effect.style.zIndex = "9999";
    game.appendChild(effect);
    setTimeout(function() {
        effect.style.opacity = "0";
        effect.style.transition = "opacity 0.3s";
        setTimeout(function() { effect.remove(); }, 300);
    }, 100);
}