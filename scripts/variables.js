// DOM elements
var game = document.getElementById("game");
var box = document.getElementById("box");
var pauseOverlay = document.getElementById("pause-overlay");
var overlayTitle = document.getElementById("overlay-title");
var overlayDetails = document.getElementById("overlay-details");
var subText = document.getElementById("sub-text");
var continueBtn = document.getElementById("continue-btn");
var restartBtn = document.getElementById("restart-btn");
var restartGOBtn = document.getElementById("GO-restart-btn");
var timeE1 = document.getElementById("time");
var scoreE1 = document.getElementById("score");
var livesE1 = document.getElementById("lives");
var levelE1 = document.getElementById("level");

// Constants
var BOX_W = 115, BOX_H = 63;
var GROUND_HEIGHT = 0;
var BASE_SPEED = 200, SPEED_PER_LEVEL = 80, MAX_SPEED = 1000;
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

// Scrolling window and background switching
var maxVisibleBlocks = 4;
var backgroundSwitched = false;
var buildingsHidden = false;

// Scoring shit
var bonusEligibilityLost = false;

// Inactivity timer
var LastBlockTime = performance.now();
var inactiveTime = 20000; // 20s in ms

// Death tracking
var deathReason = "";