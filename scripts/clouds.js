// Clouds that appear in the second background

var clouds = [];
var lastCloudSpawn = 0;
var cloudSpawnInterval = 2000; 

// Cloud image options
var cloudImages = [
    "../static/images/clouds/cloud1.png",
    "../static/images/clouds/cloud2.png",
    "../static/images/clouds/cloud3.png",
    "../static/images/clouds/cloud4.png",
    "../static/images/clouds/cloud5.png",
    "../static/images/clouds/cloud6.png"
];

function createCloud() {
    // Only spawn clouds after background switch
    if (!backgroundSwitched) return;
    
    var cloud = document.createElement("div");
    cloud.className = "cloud";
    cloud.style.position = "absolute";
    cloud.style.zIndex = "1";
    cloud.style.pointerEvents = "none";
    
    var img = document.createElement("img");
    // Randomly select a cloud image
    img.src = cloudImages[Math.floor(Math.random() * cloudImages.length)];
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";
    
    cloud.style.width = "120px";
    cloud.style.height = "80px";
    cloud.appendChild(img);
    
    // Spawn from sides
    var leftSide = Math.random() > 0.5;
    var x = leftSide ? -120 : game.clientWidth;
    
    // Random vertical position across entire background
    var y = Math.random() * game.clientHeight;
    
    cloud.style.left = x + "px";
    cloud.style.top = y + "px";
    game.appendChild(cloud);
    
    // Much slower speed
    var vx = leftSide ? 15 + level * 2 : -(15 + level * 2);
    
    clouds.push({
        element: cloud,
        x: x,
        y: y,
        vx: vx
    });
}

function updateClouds(dt) {
    var currentTime = performance.now();
    
    // Spawn new clouds only after background switch - less frequent
    if (backgroundSwitched && currentTime - lastCloudSpawn > cloudSpawnInterval - (level * 200)) {
        if (Math.random() < 0.04 + level * 0.01) { // Reduced from 0.08 to 0.04
            createCloud();
            lastCloudSpawn = currentTime;
        }
    }
    
    // Update existing clouds
    for (var i = clouds.length - 1; i >= 0; i--) {
        var cloud = clouds[i];
        cloud.x += cloud.vx * dt;
        cloud.element.style.left = cloud.x + "px";
        
        // Remove if off screen
        if (cloud.x < -120 || cloud.x > game.clientWidth + 120) {
            cloud.element.remove();
            clouds.splice(i, 1);
        }
    }
}

function clearAllClouds() {
    clouds.forEach(function(c) { c.element.remove(); });
    clouds.length = 0;
    lastCloudSpawn = 0;
}