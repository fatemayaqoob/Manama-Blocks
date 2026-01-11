// DOM elements
var game = document.getElementById("game");
var box = document.getElementById("box");
var pauseOverlay = document.getElementById("pause-overlay");
var overlayTitle = document.getElementById("overlay-title");
var overlayDetails = document.getElementById("overlay-details");
var continueBtn = document.getElementById("continue-btn");
var restartBtn = document.getElementById("restart-btn");
var timeE1 = document.getElementById("time");
var scoreE1 = document.getElementById("score");
var livesE1 = document.getElementById("lives");
var levelE1 = document.getElementById("level");

// Constants
var BOX_W = 130, BOX_H = 45;
var GROUND_HEIGHT = 0;
var BASE_SPEED = 200, SPEED_PER_LEVEL = 30, MAX_SPEED = 1000;
var GRAVITY = 1500, BATCH_SIZE = 10, MAX_LIVES = 3;

// Game state
var speed = BASE_SPEED;
var last = performance.now();
var keys = {}, paused = false;
var time = 0, score = 0, lives = MAX_LIVES;
var gameOverPending = false;
var placedCount = 0, level = 1;
var stack = [], stackHeight = 0;
var backgroundYOffset = 0;

// FPS tracking
var frameCount = 0;
var lastFPSUpdate = performance.now();
var currentFPS = 0;

// Movement state
var activeX = 180, activeY = 80, activeDir = 1;
var mode = "moving", vy = 0;
var settleDuration = 0.12, settleElapsed = 0;
var settleStartY = 0, settleTargetY = 0;
var playerFloor = 0;

// Arc movement
var arcAngle = 0;
var arcAngularSpeed = 1.2;
var arcDirection = 1;
var arcRadius = 150;
var arcPivotY = 30;
var arcBaseHeight = 80;

// Level colors
var COLORS = [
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
    var batchIndex = Math.floor(placedCount / BATCH_SIZE);
    if (batchIndex < 3) return COLORS[batchIndex];
    var idx = 3 + ((batchIndex - 3) % (COLORS.length - 3));
    return COLORS[idx] || COLORS[0];
}
