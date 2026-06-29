// Add audio element for soundtrack
const soundtrack = new Audio("assets/sound/soundtrack.mp3");
soundtrack.loop = true;
soundtrack.volume = 0.7; // Set volume to 70%

// Function to start playing audio (needs user interaction on most browsers)
function startAudio() {
    soundtrack.play().catch(error => {
        console.log("Audio play failed, waiting for user interaction:", error);
    });
}

// Start audio when the page loads (may not work due to browser autoplay policies)
window.addEventListener('load', () => {
    // Try to play immediately
    startAudio();
    
    // Also try to play when the user interacts with the page
    document.addEventListener('click', () => {
        if (soundtrack.paused) {
            startAudio();
        }
    }, { once: true });
    
    document.addEventListener('keydown', () => {
        if (soundtrack.paused) {
            startAudio();
        }
    }, { once: true });
});

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1800;
canvas.height = 900;

// === MOBILE SCALING FIX - ADDED CODE ===
function setupMobileScaling() {
    const container = document.getElementById("container");
    
    function resizeCanvas() {
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        // Maintain 16:9 aspect ratio (1800x900 = 2:1)
        const aspectRatio = 2; // 1800/900 = 2
        
        let newWidth = containerWidth;
        let newHeight = containerWidth / aspectRatio;
        
        if (newHeight > containerHeight) {
            newHeight = containerHeight;
            newWidth = containerHeight * aspectRatio;
        }
        
        // Set the canvas display size
        canvas.style.width = newWidth + 'px';
        canvas.style.height = newHeight + 'px';
        
        // Center the canvas
        canvas.style.margin = 'auto';
        
        // Reinitialize menu buttons for new canvas size
        initMenuButtons();
    }
    
    // Initial resize
    resizeCanvas();
    
    // Resize on window change
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', resizeCanvas);
}

// Call this function when the page loads
window.addEventListener('load', setupMobileScaling);

// Ensure canvas can receive focus
canvas.setAttribute('tabindex', '0');
canvas.style.outline = 'none';
canvas.focus();

// Refocus canvas when clicked
canvas.addEventListener('click', () => {
    canvas.focus();
});

let state = "welcome";
let fade = 0;
let lastTime = performance.now();

// Game progress data structure
let gameProgress = {
    level1: { completed: false },
    level2: { completed: false },
    level3: { completed: false }
};

// Load progress from localStorage
function loadProgress() {
    const savedProgress = localStorage.getItem('fantasyFighterProgress');
    if (savedProgress) {
        gameProgress = JSON.parse(savedProgress);
    }
}

// Save progress to localStorage
function saveProgress() {
    localStorage.setItem('fantasyFighterProgress', JSON.stringify(gameProgress));
}

// Reset progress
function resetProgress() {
    gameProgress = {
        level1: { completed: false },
        level2: { completed: false },
        level3: { completed: false }
    };
    saveProgress();
}

const backgroundImage = new Image();
backgroundImage.src = "assets/img/background.jpg";

const background2Image = new Image();
background2Image.src = "assets/img/background2.jpg";

const background3Image = new Image();
background3Image.src = "assets/img/background3.jpg";

const playerIdleImage = new Image();
playerIdleImage.src = "assets/img/player_stand.png";

const playerWalkImage = new Image();
playerWalkImage.src = "assets/img/player_walk.png";

const playerJumpImage = new Image();
playerJumpImage.src = "assets/img/player_jump.png";

const playerAttackImage = new Image();
playerAttackImage.src = "assets/img/player_basicAttack.png";

const enemyWalkImage = new Image();
enemyWalkImage.src = "assets/img/enemy_walk.png";

const enemyAttackImage = new Image();
enemyAttackImage.src = "assets/img/enemy_attack.png";

const portalImage = new Image();
portalImage.src = "assets/img/portal.png";

const shootEnemyImage = new Image();
shootEnemyImage.src = "assets/img/shootEnemy.png";

const bossIdleImage = new Image();
bossIdleImage.src = "assets/img/boss_idle.png";

const bossWalkImage = new Image();
bossWalkImage.src = "assets/img/boss_walk.png";

const bossDeathImage = new Image();
bossDeathImage.src = "assets/img/boss_death.png";

const bossAttackImage = new Image();
bossAttackImage.src = "assets/img/boss_attack.png";

let imagesLoaded = false;
let loadedCount = 0;
function onAssetLoaded() {
    loadedCount++;
    if (loadedCount === 13) {
        imagesLoaded = true;
    }
}

backgroundImage.onload = onAssetLoaded;
background2Image.onload = onAssetLoaded;
background3Image.onload = onAssetLoaded;
playerIdleImage.onload = onAssetLoaded;
playerWalkImage.onload = onAssetLoaded;
playerJumpImage.onload = onAssetLoaded;
playerAttackImage.onload = onAssetLoaded;
enemyWalkImage.onload = onAssetLoaded;
enemyAttackImage.onload = onAssetLoaded;
portalImage.onload = onAssetLoaded;
shootEnemyImage.onload = onAssetLoaded;
bossIdleImage.onload = onAssetLoaded;
bossWalkImage.onload = onAssetLoaded;
bossDeathImage.onload = onAssetLoaded;
bossAttackImage.onload = onAssetLoaded;

let playerX = 300;
let playerY = 300;
let playerVelX = 0;
let playerVelY = 0;
const playerScale = 2;
const playerSpeed = 5;
const gravity = 0.8;
const jumpStrength = -15;
let onGround = false;
let facingRight = true;
const MAX_KILLS = 15;
const LEVEL2_KILLS_NEEDED = 7;
const LEVEL3_KILLS_NEEDED = 1;

const PLAYER_MAX_HP = 30;
let playerHP = PLAYER_MAX_HP;

// Player animation variables
const idleFrameWidth = 24;
const idleFrameHeight = 48;
const idleFrames = 5;
let idleFrameIndex = 0;
let idleFrameTimer = 0;
const idleFrameSpeed = 8;

const walkFrameWidth = 24;
const walkFrameHeight = 48;
const walkFrames = 4;
let walkFrameIndex = 0;
let walkFrameTimer = 0;
const walkFrameSpeed = 6;

const jumpFrameWidth = 22;
const jumpFrameHeight = 48;
const jumpFrames = 5;
let jumpFrameIndex = 0;
let jumpFrameTimer = 0;
const jumpFrameSpeed = 8;

// Player attack animation
let isAttacking = false;
let attackFrameIndex = 0;
let attackFrameTimer = 0;
const attackFrameWidths = [25,25,25,24,25,48,36];
const attackFrameHeights = 62;
const attackFrames = 7;
const attackFrameSpeed = 4; 
let damageAppliedThisAttack = false;

// Portal animation
const portalFrameWidth = 215;
const portalFrameHeight = 200;
const portalFrames = 3;
let portalFrameIndex = 0;
let portalFrameTimer = 0;
const portalFrameSpeed = 8;
let portalSpawned = false;
let portalX = 0;
let portalY = 0;

// Enemy animation variables
const enemyWalkWidths = [54, 56, 65, 55, 52, 68];
const enemyWalkHeight = 67;
const enemyWalkFrames = 6;
let enemyWalkSpeed = 6;

let enemyAttackWidths = [58, 86, 82, 66];
let enemyAttackHeights = [60, 103, 103, 62];
let enemyAttackFrames = 4;
let enemyAttackSpeed = 6;

// Level 2 platform collision data
const level2Platforms = [
    { x: 990, y: 360, width: 135, height: 55 },
    { x: 630, y: 675, width: 405, height: 10 },
    { x: 1035, y: 630, width: 800, height: 55 },
    { x: 0, y: 630, width: 630, height: 55 },
    { x: 0, y: 170, width: 945, height: 55 },
    { x: 755, y: 0, width: 55, height: 170 },
    { x: 1080, y: 215, width: 180, height: 55 },
    { x: 1260, y: 0, width: 400, height: 315 },
    { x: 1620, y: 305, width: 180, height: 55 },
    { x: 360, y: 485, width: 180, height: 55 },
    { x: 810, y: 490, width: 180, height: 55 }
];

// Level 2 trapezium platform
const level2Trapezium = {
    points: [
        { x: 1440, y: 630 },
        { x: 1715, y: 630 },
        { x: 1625, y: 540 },
        { x: 1500, y: 540 }
    ]
};

// Level 3 platform collision data
const level3Platforms = [
    { x: 0, y: 800, width: 1800, height: 100 }
];

// Level 2 enemy data
const level2EnemyFrames = [
    { width: 50, height: 52 },
    { width: 52, height: 52 },
    { width: 57, height: 52 },
    { width: 57, height: 52 }
];

let level2Enemies = [
    { x: 850, y: 120, alive: true, velY: 0, direction: "east", originalX: 850, originalY: 120, lastShot: 0, shootCooldown: 2000 },
    { x: 440, y: 435, alive: true, velY: 0, direction: "east", originalX: 440, originalY: 435, lastShot: 0, shootCooldown: 2000 },
    { x: 900, y: 440, alive: true, velY: 0, direction: "east", originalX: 900, originalY: 440, lastShot: 0, shootCooldown: 2000 },
    { x: 1550, y: 480, alive: true, velY: 0, direction: "east", originalX: 1550, originalY: 480, lastShot: 0, shootCooldown: 2000 },
    { x: 1040, y: 300, alive: true, velY: 0, direction: "east", originalX: 1040, originalY: 300, lastShot: 0, shootCooldown: 2000 },
    { x: 900, y: 620, alive: true, velY: 0, direction: "east", originalX: 900, originalY: 620, lastShot: 0, shootCooldown: 2000 },
    { x: 1200, y: 160, alive: true, velY: 0, direction: "east", originalX: 1200, originalY: 160, lastShot: 0, shootCooldown: 2000 }
];

// Level 3 Boss enemy data
const bossIdleFrameWidth = 120;
const bossIdleFrameHeight = 85;
const bossIdleFrames = 5;

const bossWalkFrameWidth = 120;
const bossWalkFrameHeight = 85;
const bossWalkFrames = 5;

const bossDeathFrameWidth = 120;
const bossDeathFrameHeight = 85;
const bossDeathFrames = 5;

const bossAttackFrameWidths = [90, 130, 112, 112, 136];
const bossAttackFrameHeight = 100;
const bossAttackFrames = 5;

const bossScale = 3;

let level3Boss = {
    x: canvas.width / 2 - (bossIdleFrameWidth * bossScale) / 2,
    y: level3Platforms[0].y - (bossIdleFrameHeight * bossScale),
    alive: true,
    hp: 10,
    maxHp: 10,
    velX: 2,
    velY: 0,
    direction: "east",
    state: "intro",
    frameIndex: 0,
    frameTimer: 0,
    animationSpeed: 8,
    attackCooldown: 2000,
    lastAttack: 0,
    damageAppliedThisAttack: false,
    introStartTime: 0,
    deathAnimationComplete: false
};

// Bullet system for Level 2 enemies
let level2Bullets = [];
const BULLET_SPEED = 3;
const BULLET_RADIUS = 6;
const BULLET_COLOR = "#ff4444";

// Particle effect for bullet impacts
let bulletImpactParticles = [];

let level2AnimationFrame = 0;
const level2AnimationSpeed = 0.15;
const level2EnemyGravity = 0.8;

let keys = { w: false, a: false, s: false, d: false, q: false };

// Store original player controls state
let playerControlsEnabled = true;

// Virtual buttons for mobile
const virtualButtons = {
    left: { x: 50, y: canvas.height - 150, width: 80, height: 80, active: false },
    right: { x: 150, y: canvas.height - 150, width: 80, height: 80, active: false },
    jump: { x: canvas.width - 150, y: canvas.height - 150, width: 80, height: 80, active: false },
    attack: { x: canvas.width - 50, y: canvas.height - 150, width: 80, height: 80, active: false }
};

// Menu buttons
const playBtn = { x: 0, y: 0, w: 280, h: 90 };
const controlsBtn = { x: 0, y: 0, w: 300, h: 80 };
const progressBtn = { x: 0, y: 0, w: 300, h: 80 };
const backBtn = { x: 0, y: 0, w: 260, h: 80 };

// Initialize menu button positions
function initMenuButtons() {
    playBtn.x = canvas.width / 2 - playBtn.w / 2;
    playBtn.y = canvas.height / 2 + 80;
    
    controlsBtn.x = canvas.width / 2 - controlsBtn.w / 2;
    controlsBtn.y = canvas.height / 2 + 200;
    
    progressBtn.x = canvas.width / 2 - progressBtn.w / 2;
    progressBtn.y = canvas.height / 2 + 320;
    
    backBtn.x = canvas.width / 2 - backBtn.w / 2;
    backBtn.y = canvas.height - 200;
}

// Initialize buttons
initMenuButtons();

// KEYBOARD EVENT LISTENERS - Moved to window level
window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    
    // Always update the keys state regardless of playerControlsEnabled
    if (keys.hasOwnProperty(k)) {
        keys[k] = true;
        e.preventDefault(); // Only prevent default for game keys
    }

    // Only process movement/actions if controls are enabled
    if (playerControlsEnabled) {
        if (k === "w" && onGround) {
            playerVelY = jumpStrength;
            onGround = false;
            jumpFrameIndex = 0;
        }

        if (k === "q" && !isAttacking) {
            isAttacking = true;
            attackFrameIndex = 0;
            attackFrameTimer = 0;
            damageAppliedThisAttack = false;
        }
    }
    
    // Try to start audio if not playing
    if (soundtrack.paused) {
        startAudio();
    }
});

window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    
    // Always update the keys state regardless of playerControlsEnabled
    if (keys.hasOwnProperty(k)) {
        keys[k] = false;
        e.preventDefault(); // Only prevent default for game keys
    }
});

const platform = {
    x: 0,
    y: 705,
    width: 1800,
    height: 10
};

// Load progress when game starts
loadProgress();

function updatePlayer(dt) {
    // Only process movement if controls are enabled
    if (!playerControlsEnabled) {
        playerVelX = 0;
        return;
    }
    
    playerVelX = 0;
    
    // Handle keyboard movement
    if (keys.a) {
        playerVelX = -playerSpeed;
        facingRight = false;
    }
    if (keys.d) {
        playerVelX = playerSpeed;
        facingRight = true;
    }
    
    // Handle virtual button movement (overrides keyboard if both are pressed)
    if (virtualButtons.left.active) {
        playerVelX = -playerSpeed;
        facingRight = false;
    }
    if (virtualButtons.right.active) {
        playerVelX = playerSpeed;
        facingRight = true;
    }

    // Handle jump from both keyboard and virtual buttons
    if ((keys.w && onGround) || (virtualButtons.jump.active && onGround && !virtualButtons.jump.jumpTriggered)) {
        playerVelY = jumpStrength;
        onGround = false;
        jumpFrameIndex = 0;
        if (virtualButtons.jump.active) {
            virtualButtons.jump.jumpTriggered = true;
        }
    }
    
    // Handle attack from both keyboard and virtual buttons
    if ((keys.q && !isAttacking) || (virtualButtons.attack.active && !isAttacking && !virtualButtons.attack.attackTriggered)) {
        isAttacking = true;
        attackFrameIndex = 0;
        attackFrameTimer = 0;
        damageAppliedThisAttack = false;
        if (virtualButtons.attack.active) {
            virtualButtons.attack.attackTriggered = true;
        }
    }

    playerVelY += gravity;
    if (playerVelY > 20) playerVelY = 20;
}

function checkTrapeziumCollision(nextX, nextY, playerW, playerH) {
    const playerBottom = nextY + playerH;
    const playerCenterX = nextX + playerW / 2;
    
    const surfaceY = getTrapeziumSurfaceY(playerCenterX);
    
    if (playerBottom > surfaceY && playerVelY >= 0) {
        const leftBound = level2Trapezium.points[3].x;
        const rightBound = level2Trapezium.points[2].x;
        
        if (playerCenterX >= leftBound && playerCenterX <= rightBound) {
            nextY = surfaceY - playerH;
            playerVelY = 0;
            onGround = true;
            jumpFrameIndex = 0;
            return true;
        }
    }
    
    return false;
}

function checkCollisions() {
    onGround = false;
    
    const playerW = walkFrameWidth * playerScale;
    const playerH = walkFrameHeight * playerScale;

    let nextX = playerX + playerVelX;
    let nextY = playerY + playerVelY;

    if (state === "level1") {
        if (
            nextX < platform.x + platform.width &&
            nextX + playerW > platform.x &&
            nextY < platform.y + platform.height &&
            nextY + playerH > platform.y
        ) {
            let overlapLeft = (nextX + playerW) - platform.x;
            let overlapRight = (platform.x + platform.width) - nextX;
            let overlapTop = (nextY + playerH) - platform.y;
            let overlapBottom = (platform.y + platform.height) - nextY;

            let minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

            if (minOverlap === overlapTop && playerVelY > 0) {
                nextY = platform.y - playerH;
                playerVelY = 0;
                onGround = true;
                jumpFrameIndex = 0;
            } else if (minOverlap === overlapBottom && playerVelY < 0) {
                nextY = platform.y + platform.height;
                playerVelY = 0;
            } else if (minOverlap === overlapLeft && playerVelX > 0) {
                nextX = platform.x - playerW;
            } else if (minOverlap === overlapRight && playerVelX < 0) {
                nextX = platform.x + platform.width;
            }
        }
    } else if (state === "level2") {
        for (let plat of level2Platforms) {
            if (
                nextX < plat.x + plat.width &&
                nextX + playerW > plat.x &&
                nextY < plat.y + plat.height &&
                nextY + playerH > plat.y
            ) {
                let overlapLeft = (nextX + playerW) - plat.x;
                let overlapRight = (plat.x + plat.width) - nextX;
                let overlapTop = (nextY + playerH) - plat.y;
                let overlapBottom = (plat.y + plat.height) - nextY;

                let minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                if (minOverlap === overlapTop && playerVelY > 0) {
                    nextY = plat.y - playerH;
                    playerVelY = 0;
                    onGround = true;
                    jumpFrameIndex = 0;
                } else if (minOverlap === overlapBottom && playerVelY < 0) {
                    nextY = plat.y + plat.height;
                    playerVelY = 0;
                } else if (minOverlap === overlapLeft && playerVelX > 0) {
                    nextX = plat.x - playerW;
                } else if (minOverlap === overlapRight && playerVelX < 0) {
                    nextX = plat.x + plat.width;
                }
            }
        }

        if (checkTrapeziumCollision(nextX, nextY, playerW, playerH)) {
            // Collision handled in the function
        }
    } else if (state === "level3") {
        for (let plat of level3Platforms) {
            if (
                nextX < plat.x + plat.width &&
                nextX + playerW > plat.x &&
                nextY < plat.y + plat.height &&
                nextY + playerH > plat.y
            ) {
                let overlapLeft = (nextX + playerW) - plat.x;
                let overlapRight = (plat.x + plat.width) - nextX;
                let overlapTop = (nextY + playerH) - plat.y;
                let overlapBottom = (plat.y + plat.height) - nextY;

                let minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                if (minOverlap === overlapTop && playerVelY > 0) {
                    nextY = plat.y - playerH;
                    playerVelY = 0;
                    onGround = true;
                    jumpFrameIndex = 0;
                } else if (minOverlap === overlapBottom && playerVelY < 0) {
                    nextY = plat.y + plat.height;
                    playerVelY = 0;
                } else if (minOverlap === overlapLeft && playerVelX > 0) {
                    nextX = plat.x - playerW;
                } else if (minOverlap === overlapRight && playerVelX < 0) {
                    nextX = plat.x + platform.width;
                }
            }
        }
    }

    // canvas bounds
    if (nextX < 0) nextX = 0;
    if (nextX + playerW > canvas.width) nextX = canvas.width - playerW;
    if (nextY < 0) nextY = 0;
    if (nextY + playerH > canvas.height) {
        nextY = canvas.height - playerH;
        playerVelY = 0;
        onGround = true;
    }

    playerX = nextX;
    playerY = nextY;
}

function pointInPolygon(x, y, points) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const xi = points[i].x, yi = points[i].y;
        const xj = points[j].x, yj = points[j].y;
        
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

function getTrapeziumSurfaceY(x) {
    const leftX = level2Trapezium.points[3].x;
    const rightX = level2Trapezium.points[2].x;
    const leftY = level2Trapezium.points[3].y;
    const rightY = level2Trapezium.points[2].y;
    
    if (x < leftX) return leftY;
    if (x > rightX) return rightY;
    
    const t = (x - leftX) / (rightX - leftX);
    return leftY + t * (rightY - leftY);
}

function lineCircleCollision(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    
    const fx = cx - x1;
    const fy = cy - y1;
    
    const lineLengthSquared = dx * dx + dy * dy;
    
    if (lineLengthSquared === 0) {
        return Math.sqrt(fx * fx + fy * fy) <= r;
    }
    
    const t = Math.max(0, Math.min(1, (fx * dx + fy * dy) / lineLengthSquared));
    
    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;
    
    const distanceX = cx - closestX;
    const distanceY = cy - closestY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    
    return distance <= r;
}

function shootAtPlayer(enemy) {
    const now = performance.now();
    if (now - enemy.lastShot >= enemy.shootCooldown) {
        enemy.lastShot = now;
        
        const dx = playerX - enemy.x;
        const dy = playerY - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const velX = (dx / distance) * BULLET_SPEED;
        const velY = (dy / distance) * BULLET_SPEED;
        
        const bulletX = enemy.x + level2EnemyFrames[0].width / 2;
        const bulletY = enemy.y + level2EnemyFrames[0].height / 2;
        
        level2Bullets.push({
            x: bulletX,
            y: bulletY,
            velX: velX,
            velY: velY,
            radius: BULLET_RADIUS,
            color: BULLET_COLOR
        });
    }
}

function createBulletImpact(x, y) {
    for (let i = 0; i < 8; i++) {
        bulletImpactParticles.push({
            x: x,
            y: y,
            velX: (Math.random() - 0.5) * 4,
            velY: (Math.random() - 0.5) * 4,
            life: 30,
            color: `hsl(${Math.random() * 30 + 10}, 100%, 60%)`
        });
    }
}

function updateBulletImpactParticles() {
    for (let i = bulletImpactParticles.length - 1; i >= 0; i--) {
        const p = bulletImpactParticles[i];
        p.x += p.velX;
        p.y += p.velY;
        p.life--;
        
        if (p.life <= 0) {
            bulletImpactParticles.splice(i, 1);
        }
    }
}

function drawBulletImpactParticles() {
    for (const p of bulletImpactParticles) {
        const alpha = p.life / 30;
        ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('hsl', 'hsla');
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

function checkBulletPlatformCollision(bullet, platform) {
    let closestX = Math.max(platform.x, Math.min(bullet.x, platform.x + platform.width));
    let closestY = Math.max(platform.y, Math.min(bullet.y, platform.y + platform.height));
    
    const distanceX = bullet.x - closestX;
    const distanceY = bullet.y - closestY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    
    return distance <= bullet.radius;
}

function updateLevel2Bullets() {
    for (let i = level2Bullets.length - 1; i >= 0; i--) {
        const bullet = level2Bullets[i];
        
        bullet.x += bullet.velX;
        bullet.y += bullet.velY;
        
        const playerR = playerRect();
        const bulletR = { 
            x: bullet.x - bullet.radius, 
            y: bullet.y - bullet.radius, 
            w: bullet.radius * 2, 
            h: bullet.radius * 2 
        };
        
        if (rectCollision(playerR, bulletR)) {
            playerHP -= 1;
            level2Bullets.splice(i, 1);
            
            playerX += (bullet.velX > 0) ? -30 : 30;
            
            if (playerHP <= 0) state = "gameover";
            continue;
        }
        
        let bulletHitPlatform = false;
        
        if (state === "level2") {
            for (let plat of level2Platforms) {
                if (checkBulletPlatformCollision(bullet, plat)) {
                    bulletHitPlatform = true;
                    createBulletImpact(bullet.x, bullet.y);
                    break;
                }
            }
            
            if (!bulletHitPlatform) {
                const points = level2Trapezium.points;
                for (let j = 0; j < points.length; j++) {
                    const p1 = points[j];
                    const p2 = points[(j + 1) % points.length];
                    
                    if (lineCircleCollision(p1.x, p1.y, p2.x, p2.y, bullet.x, bullet.y, bullet.radius)) {
                        bulletHitPlatform = true;
                        createBulletImpact(bullet.x, bullet.y);
                        break;
                    }
                }
                
                if (!bulletHitPlatform && pointInPolygon(bullet.x, bullet.y, points)) {
                    bulletHitPlatform = true;
                    createBulletImpact(bullet.x, bullet.y);
                }
            }
        }
        
        if (bulletHitPlatform || 
            bullet.x < -50 || bullet.x > canvas.width + 50 || 
            bullet.y < -50 || bullet.y > canvas.height + 50) {
            level2Bullets.splice(i, 1);
        }
    }
    
    updateBulletImpactParticles();
}

function drawLevel2Bullets() {
    for (const bullet of level2Bullets) {
        ctx.fillStyle = bullet.color;
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        ctx.fill();
        
        const gradient = ctx.createRadialGradient(
            bullet.x, bullet.y, 0,
            bullet.x, bullet.y, bullet.radius * 2
        );
        gradient.addColorStop(0, "rgba(255, 100, 100, 0.8)");
        gradient.addColorStop(1, "rgba(255, 100, 100, 0)");
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius * 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = "rgba(255, 200, 100, 0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bullet.x - bullet.velX * 3, bullet.y - bullet.velY * 3);
        ctx.lineTo(bullet.x, bullet.y);
        ctx.stroke();
    }
}

function updateLevel2Enemies() {
    for (let enemy of level2Enemies) {
        if (!enemy.alive) continue;
        
        enemy.velY += level2EnemyGravity;
        if (enemy.velY > 20) enemy.velY = 20;
        
        const prevY = enemy.y;
        enemy.y += enemy.velY;
        
        let onPlatform = false;
        const enemyW = level2EnemyFrames[0].width;
        const enemyH = level2EnemyFrames[0].height;
        
        for (let plat of level2Platforms) {
            if (
                enemy.x < plat.x + plat.width &&
                enemy.x + enemyW > plat.x &&
                enemy.y < plat.y + plat.height &&
                enemy.y + enemyH > plat.y
            ) {
                let overlapLeft = (enemy.x + enemyW) - plat.x;
                let overlapRight = (plat.x + plat.width) - enemy.x;
                let overlapTop = (enemy.y + enemyH) - plat.y;
                let overlapBottom = (plat.y + plat.height) - enemy.y;

                let minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                if (minOverlap === overlapTop && enemy.velY > 0) {
                    enemy.y = plat.y - enemyH;
                    enemy.velY = 0;
                    onPlatform = true;
                } else if (minOverlap === overlapBottom && enemy.velY < 0) {
                    enemy.y = plat.y + plat.height;
                    enemy.velY = 0;
                }
            }
        }
        
        if (pointInPolygon(enemy.x + enemyW/2, enemy.y + enemyH, level2Trapezium.points) && enemy.velY > 0) {
            enemy.y = getTrapeziumSurfaceY(enemy.x + enemyW/2) - enemyH;
            enemy.velY = 0;
            onPlatform = true;
        }
        
        // Update boss direction to look at player during intro
        if (state === "level3" && level3Boss.state === "intro") {
            if (playerX > level3Boss.x) {
                level3Boss.direction = "east";
            } else {
                level3Boss.direction = "west";
            }
        }
        
        if (playerX > enemy.x) {
            enemy.direction = "east";
        } else {
            enemy.direction = "west";
        }
        
        if (enemy.alive && (onPlatform || enemy.velY === 0)) {
            shootAtPlayer(enemy);
        }
        
        if (enemy.y > canvas.height) {
            enemy.x = enemy.originalX;
            enemy.y = enemy.originalY;
            enemy.velY = 0;
        }
    }
    
    updateLevel2Bullets();
}

function updateBoss() {
    if (!level3Boss.alive && level3Boss.state !== "death") {
        level3Boss.state = "death";
        level3Boss.frameIndex = 0;
        level3Boss.frameTimer = 0;
        return;
    }
    
    // Make boss look at player during intro
    if (level3Boss.state === "intro") {
        if (playerX > level3Boss.x) {
            level3Boss.direction = "east";
        } else {
            level3Boss.direction = "west";
        }
    }
    
    if (level3Boss.state !== "intro" && level3Boss.state !== "death") {
        level3Boss.velY += gravity;
        if (level3Boss.velY > 20) level3Boss.velY = 20;
        level3Boss.y += level3Boss.velY;
        
        let onPlatform = false;
        const bossW = bossIdleFrameWidth * bossScale;
        const bossH = bossIdleFrameHeight * bossScale;
        
        for (let plat of level3Platforms) {
            if (
                level3Boss.x < plat.x + plat.width &&
                level3Boss.x + bossW > plat.x &&
                level3Boss.y < plat.y + plat.height &&
                level3Boss.y + bossH > plat.y
            ) {
                let overlapLeft = (level3Boss.x + bossW) - plat.x;
                let overlapRight = (plat.x + plat.width) - level3Boss.x;
                let overlapTop = (level3Boss.y + bossH) - plat.y;
                let overlapBottom = (plat.y + plat.height) - level3Boss.y;

                let minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                if (minOverlap === overlapTop && level3Boss.velY > 0) {
                    level3Boss.y = plat.y - bossH;
                    level3Boss.velY = 0;
                    onPlatform = true;
                } else if (minOverlap === overlapBottom && level3Boss.velY < 0) {
                    level3Boss.y = plat.y + plat.height;
                    level3Boss.velY = 0;
                } else if (minOverlap === overlapLeft && level3Boss.velX > 0) {
                    nextX = plat.x - bossW;
                } else if (minOverlap === overlapRight && level3Boss.velX < 0) {
                    nextX = plat.x + plat.width;
                }
            }
        }
        
        if (level3Boss.y + bossH > canvas.height) {
            level3Boss.y = canvas.height - bossH;
            level3Boss.velY = 0;
        }
    }
    
    if (level3Boss.state === "death") {
        level3Boss.frameTimer++;
        if (level3Boss.frameTimer >= level3Boss.animationSpeed) {
            level3Boss.frameIndex++;
            level3Boss.frameTimer = 0;
            
            if (level3Boss.frameIndex >= bossDeathFrames) {
                level3Boss.deathAnimationComplete = true;
                state = "win";
                gameProgress.level3.completed = true;
                saveProgress();
            }
        }
        return;
    }
    
    if (level3Boss.state === "intro") {
        if (level3Boss.introStartTime === 0) {
            level3Boss.introStartTime = performance.now();
            playerControlsEnabled = false;
        }
        
        const introTime = performance.now() - level3Boss.introStartTime;
        if (introTime >= 5000) {
            level3Boss.state = "idle";
            playerControlsEnabled = true;
        }
        
        level3Boss.frameTimer++;
        if (level3Boss.frameTimer >= level3Boss.animationSpeed) {
            level3Boss.frameIndex = (level3Boss.frameIndex + 1) % bossIdleFrames;
            level3Boss.frameTimer = 0;
        }
        return;
    }
    
    if (level3Boss.state === "attack") {
        level3Boss.frameTimer++;
        if (level3Boss.frameTimer >= level3Boss.animationSpeed) {
            level3Boss.frameIndex++;
            level3Boss.frameTimer = 0;
            
            if (level3Boss.frameIndex >= bossAttackFrames) {
                level3Boss.state = "idle";
                level3Boss.frameIndex = 0;
                level3Boss.damageAppliedThisAttack = false;
            }
        }
        
        if (!level3Boss.damageAppliedThisAttack && level3Boss.frameIndex >= 2 && level3Boss.frameIndex <= 3) {
            const bossAttackRect = getBossAttackRect();
            const playerR = playerRect();
            
            if (rectCollision(bossAttackRect, playerR)) {
                playerHP -= 2;
                level3Boss.damageAppliedThisAttack = true;
                playerX += (playerX < level3Boss.x) ? -50 : 50;
                
                if (playerHP <= 0) state = "gameover";
            }
        }
        return;
    }
    
    const distanceToPlayer = Math.abs(playerX - level3Boss.x);
    
    if (distanceToPlayer < 200) {
        const now = performance.now();
        if (now - level3Boss.lastAttack >= level3Boss.attackCooldown) {
            level3Boss.state = "attack";
            level3Boss.frameIndex = 0;
            level3Boss.frameTimer = 0;
            level3Boss.lastAttack = now;
            level3Boss.damageAppliedThisAttack = false;
        } else {
            level3Boss.state = "idle";
        }
    } else {
        level3Boss.state = "walk";
        if (playerX > level3Boss.x) {
            level3Boss.x += level3Boss.velX;
            level3Boss.direction = "east";
        } else {
            level3Boss.x -= level3Boss.velX;
            level3Boss.direction = "west";
        }
        
        const bossW = bossIdleFrameWidth * bossScale;
        if (level3Boss.x < 100) level3Boss.x = 100;
        if (level3Boss.x > canvas.width - bossW - 100) level3Boss.x = canvas.width - bossW - 100;
    }
    
    level3Boss.frameTimer++;
    if (level3Boss.frameTimer >= level3Boss.animationSpeed) {
        if (level3Boss.state === "idle") {
            level3Boss.frameIndex = (level3Boss.frameIndex + 1) % bossIdleFrames;
        } else if (level3Boss.state === "walk") {
            level3Boss.frameIndex = (level3Boss.frameIndex + 1) % bossWalkFrames;
        }
        level3Boss.frameTimer = 0;
    }
}

function getBossAttackRect() {
    const frameWidth = bossAttackFrameWidths[level3Boss.frameIndex] * bossScale;
    const attackRange = 150 * bossScale;
    
    if (level3Boss.direction === "east") {
        return {
            x: level3Boss.x + 100 * bossScale,
            y: level3Boss.y + 20 * bossScale,
            w: attackRange,
            h: 80 * bossScale
        };
    } else {
        return {
            x: level3Boss.x - attackRange,
            y: level3Boss.y + 20 * bossScale,
            w: attackRange,
            h: 80 * bossScale
        };
    }
}

function drawBoss() {
    if (!level3Boss.alive && level3Boss.deathAnimationComplete) return;
    
    let currentImage;
    let frameWidth, frameHeight, totalFrames;
    
    switch (level3Boss.state) {
        case "intro":
        case "idle":
            currentImage = bossIdleImage;
            frameWidth = bossIdleFrameWidth;
            frameHeight = bossIdleFrameHeight;
            totalFrames = bossIdleFrames;
            break;
        case "walk":
            currentImage = bossWalkImage;
            frameWidth = bossWalkFrameWidth;
            frameHeight = bossWalkFrameHeight;
            totalFrames = bossWalkFrames;
            break;
        case "attack":
            currentImage = bossAttackImage;
            frameWidth = bossAttackFrameWidths[level3Boss.frameIndex];
            frameHeight = bossAttackFrameHeight;
            totalFrames = bossAttackFrames;
            break;
        case "death":
            currentImage = bossDeathImage;
            frameWidth = bossDeathFrameWidth;
            frameHeight = bossDeathFrameHeight;
            totalFrames = bossDeathFrames;
            break;
        default:
            currentImage = bossIdleImage;
            frameWidth = bossIdleFrameWidth;
            frameHeight = bossIdleFrameHeight;
            totalFrames = bossIdleFrames;
            break;
    }
    
    if (currentImage.complete) {
        let srcX = 0;
        for (let i = 0; i < level3Boss.frameIndex; i++) {
            if (level3Boss.state === "attack") {
                srcX += bossAttackFrameWidths[i];
            } else {
                srcX += frameWidth;
            }
        }
        
        ctx.save();
        
        if (level3Boss.direction === "west") {
            ctx.scale(-1, 1);
            ctx.drawImage(
                currentImage,
                srcX, 0, frameWidth, frameHeight,
                -level3Boss.x - frameWidth * bossScale,
                level3Boss.y,
                frameWidth * bossScale, frameHeight * bossScale
            );
        } else {
            ctx.drawImage(
                currentImage,
                srcX, 0, frameWidth, frameHeight,
                level3Boss.x,
                level3Boss.y,
                frameWidth * bossScale, frameHeight * bossScale
            );
        }
        
        ctx.restore();
    } else {
        ctx.fillStyle = "purple";
        ctx.fillRect(level3Boss.x, level3Boss.y, frameWidth * bossScale, frameHeight * bossScale);
    }
    
    if (level3Boss.state === "intro") {
        drawSpeechBubble("Prepare to die!", level3Boss.x + (frameWidth * bossScale) / 2, level3Boss.y - 50);
    }
    
    if (level3Boss.state !== "death" && level3Boss.state !== "intro") {
        const barWidth = 200;
        const barHeight = 20;
        const barX = level3Boss.x + (frameWidth * bossScale - barWidth) / 2;
        const barY = level3Boss.y - 30;
        
        ctx.fillStyle = "#333";
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        const healthWidth = (level3Boss.hp / level3Boss.maxHp) * barWidth;
        ctx.fillStyle = level3Boss.hp > level3Boss.maxHp * 0.5 ? "#4CAF50" : 
                       level3Boss.hp > level3Boss.maxHp * 0.25 ? "#FF9800" : "#F44336";
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = "#fff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`BOSS: ${level3Boss.hp}/${level3Boss.maxHp}`, barX + barWidth / 2, barY + barHeight / 2 + 1);
        ctx.textAlign = "left";
    }
}

function drawSpeechBubble(text, x, y) {
    const bubbleWidth = 200;
    const bubbleHeight = 60;
    const bubbleX = x - bubbleWidth / 2;
    const bubbleY = y - bubbleHeight;
    
    ctx.fillStyle = "white";
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 10);
    ctx.fill();
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x, bubbleY + bubbleHeight);
    ctx.lineTo(x - 10, bubbleY + bubbleHeight + 10);
    ctx.lineTo(x + 10, bubbleY + bubbleHeight + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = "#333";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, bubbleY + bubbleHeight / 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

function drawPlayerIdle() {
    idleFrameTimer++;
    if (idleFrameTimer >= idleFrameSpeed) {
        idleFrameIndex = (idleFrameIndex + 1) % idleFrames;
        idleFrameTimer = 0;
    }

    ctx.save();
    if (!facingRight) ctx.scale(-1, 1);

    ctx.drawImage(
        playerIdleImage,
        idleFrameIndex * idleFrameWidth,
        0,
        idleFrameWidth,
        idleFrameHeight,
        facingRight ? playerX : -playerX - idleFrameWidth * playerScale,
        playerY,
        idleFrameWidth * playerScale,
        idleFrameHeight * playerScale
    );

    ctx.restore();
}

function drawPlayerWalk() {
    walkFrameTimer++;
    if (walkFrameTimer >= walkFrameSpeed) {
        walkFrameIndex = (walkFrameIndex + 1) % walkFrames;
        walkFrameTimer = 0;
    }

    ctx.save();
    if (!facingRight) ctx.scale(-1, 1);

    ctx.drawImage(
        playerWalkImage,
        walkFrameIndex * walkFrameWidth,
        0,
        walkFrameWidth,
        walkFrameHeight,
        facingRight ? playerX : -playerX - walkFrameWidth * playerScale,
        playerY,
        walkFrameWidth * playerScale,
        walkFrameHeight * playerScale
    );

    ctx.restore();
}

function drawPlayerJump() {
    jumpFrameTimer++;
    if (jumpFrameTimer >= jumpFrameSpeed) {
        jumpFrameIndex = (jumpFrameIndex + 1) % jumpFrames;
        jumpFrameTimer = 0;
    }

    ctx.save();
    if (!facingRight) ctx.scale(-1, 1);

    ctx.drawImage(
        playerJumpImage,
        jumpFrameIndex * jumpFrameWidth,
        0,
        jumpFrameWidth,
        jumpFrameHeight,
        facingRight ? playerX : -playerX - jumpFrameWidth * playerScale,
        playerY,
        jumpFrameWidth * playerScale,
        jumpFrameHeight * playerScale
    );

    ctx.restore();
}

function drawPlayerAttack() {
    let frameWidth = attackFrameWidths[attackFrameIndex];

    attackFrameTimer++;
    if (attackFrameTimer >= attackFrameSpeed) {
        attackFrameIndex++;
        attackFrameTimer = 0;

        if (attackFrameIndex >= attackFrames) {
            attackFrameIndex = 0;
            isAttacking = false;
            damageAppliedThisAttack = false;
            return;
        }
    }

    let spriteOffsetX = 0;
    for (let i = 0; i < attackFrameIndex; i++) {
        spriteOffsetX += attackFrameWidths[i];
    }

    const attackYOffset = (attackFrameHeights - walkFrameHeight) * playerScale;

    ctx.save();
    if (!facingRight) ctx.scale(-1, 1);

    ctx.drawImage(
        playerAttackImage,
        spriteOffsetX,
        0,
        frameWidth,
        attackFrameHeights,
        facingRight ? playerX : -playerX - frameWidth * playerScale,
        playerY - attackYOffset,
        frameWidth * playerScale,
        attackFrameHeights * playerScale
    );

    ctx.restore();
}

function drawPortal() {
    if (!portalSpawned) return;
    
    portalFrameTimer++;
    if (portalFrameTimer >= portalFrameSpeed) {
        portalFrameIndex = (portalFrameIndex + 1) % portalFrames;
        portalFrameTimer = 0;
    }

    ctx.drawImage(
        portalImage,
        portalFrameIndex * portalFrameWidth,
        0,
        portalFrameWidth,
        portalFrameHeight,
        portalX,
        portalY,
        portalFrameWidth,
        portalFrameHeight
    );
}

function spawnPortal() {
    if (!portalSpawned) {
        portalSpawned = true;
        portalX = canvas.width / 2 - portalFrameWidth / 2;
        portalY = platform.y - portalFrameHeight;
        gameProgress.level1.completed = true;
        saveProgress();
    }
}

function spawnLevel2Portal() {
    if (!portalSpawned) {
        portalSpawned = true;
        portalX = canvas.width - 300;
        portalY = 500 - 150;
        gameProgress.level2.completed = true;
        saveProgress();
    }
}

function checkPortalCollision() {
    if (!portalSpawned) return false;
    
    const playerR = playerRect();
    const portalR = {
        x: portalX + 50,
        y: portalY + 50,
        w: portalFrameWidth - 100,
        h: portalFrameHeight - 100
    };
    
    return rectCollision(playerR, portalR);
}

let menuParticles = [];
for (let i = 0; i < 40; i++) {
    menuParticles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 2 + 1, v: Math.random() * 0.8 + 0.2 });
}

function drawMenuParticles() {
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let p of menuParticles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.y -= p.v;
        if (p.y < -10) {
            p.y = canvas.height + 10;
            p.x = Math.random() * canvas.width;
        }
    }
}

function drawSteelButton(x, y, w, h, text) {
    let pulse = Math.sin(Date.now() / 300) * 4;
    ctx.fillStyle = "#2c2c2c";
    ctx.strokeStyle = "#8f8f8f";
    ctx.lineWidth = 5 + pulse;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e6e6e6";
    ctx.font = "42px Impact";
    ctx.textAlign = "center";
    ctx.fillText(text, x + w / 2, y + h / 2 + 14);
}

// Draw virtual buttons
function drawVirtualButtons() {
    if (state !== "level1" && state !== "level2" && state !== "level3") return;
    
    // Use fixed positions relative to the canvas internal coordinates (1800x900)
    const buttonSize = 80;
    const buttonMargin = 50;
    
    const leftButton = {
        x: buttonMargin,
        y: canvas.height - buttonSize - buttonMargin,
        width: buttonSize,
        height: buttonSize
    };
    
    const rightButton = {
        x: buttonMargin + buttonSize + 20,
        y: canvas.height - buttonSize - buttonMargin,
        width: buttonSize,
        height: buttonSize
    };
    
    const jumpButton = {
        x: canvas.width - buttonSize - buttonMargin,
        y: canvas.height - buttonSize - buttonMargin,
        width: buttonSize,
        height: buttonSize
    };
    
    const attackButton = {
        x: canvas.width - buttonSize * 2 - buttonMargin - 20,
        y: canvas.height - buttonSize - buttonMargin,
        width: buttonSize,
        height: buttonSize
    };
    
    // Left button
    ctx.fillStyle = virtualButtons.left.active ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)";
    ctx.beginPath();
    ctx.arc(leftButton.x + leftButton.width/2, 
            leftButton.y + leftButton.height/2, 
            leftButton.width/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Arrow inside left button
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(leftButton.x + leftButton.width/2 - 15, leftButton.y + leftButton.height/2);
    ctx.lineTo(leftButton.x + leftButton.width/2 + 5, leftButton.y + leftButton.height/2 - 15);
    ctx.lineTo(leftButton.x + leftButton.width/2 + 5, leftButton.y + leftButton.height/2 + 15);
    ctx.closePath();
    ctx.fill();
    
    // Right button
    ctx.fillStyle = virtualButtons.right.active ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)";
    ctx.beginPath();
    ctx.arc(rightButton.x + rightButton.width/2, 
            rightButton.y + rightButton.height/2, 
            rightButton.width/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Arrow inside right button
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(rightButton.x + rightButton.width/2 + 15, rightButton.y + rightButton.height/2);
    ctx.lineTo(rightButton.x + rightButton.width/2 - 5, rightButton.y + rightButton.height/2 - 15);
    ctx.lineTo(rightButton.x + rightButton.width/2 - 5, rightButton.y + rightButton.height/2 + 15);
    ctx.closePath();
    ctx.fill();
    
    // Jump button
    ctx.fillStyle = virtualButtons.jump.active ? "rgba(0,255,0,0.7)" : "rgba(0,255,0,0.3)";
    ctx.beginPath();
    ctx.arc(jumpButton.x + jumpButton.width/2, 
            jumpButton.y + jumpButton.height/2, 
            jumpButton.width/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // "W" inside jump button
    ctx.fillStyle = "white";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("W", jumpButton.x + jumpButton.width/2, jumpButton.y + jumpButton.height/2);
    
    // Attack button
    ctx.fillStyle = virtualButtons.attack.active ? "rgba(255,0,0,0.7)" : "rgba(255,0,0,0.3)";
    ctx.beginPath();
    ctx.arc(attackButton.x + attackButton.width/2, 
            attackButton.y + attackButton.height/2, 
            attackButton.width/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // "Q" inside attack button
    ctx.fillStyle = "white";
    ctx.font = "bold 24px Arial";
    ctx.fillText("Q", attackButton.x + attackButton.width/2, attackButton.y + attackButton.height/2);
    
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    
    // Update virtual button positions for touch detection (use the same coordinates)
    virtualButtons.left.x = leftButton.x;
    virtualButtons.left.y = leftButton.y;
    virtualButtons.left.width = leftButton.width;
    virtualButtons.left.height = leftButton.height;
    
    virtualButtons.right.x = rightButton.x;
    virtualButtons.right.y = rightButton.y;
    virtualButtons.right.width = rightButton.width;
    virtualButtons.right.height = rightButton.height;
    
    virtualButtons.jump.x = jumpButton.x;
    virtualButtons.jump.y = jumpButton.y;
    virtualButtons.jump.width = jumpButton.width;
    virtualButtons.jump.height = jumpButton.height;
    
    virtualButtons.attack.x = attackButton.x;
    virtualButtons.attack.y = attackButton.y;
    virtualButtons.attack.width = attackButton.width;
    virtualButtons.attack.height = attackButton.height;
}

// Touch event handlers
function getTouchPos(touch) {
    const rect = canvas.getBoundingClientRect();
    
    // Calculate scale factors based on displayed size vs internal size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // Convert touch position to canvas coordinates
    return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY
    };
}

function handleTouchStart(e) {
    e.preventDefault();
    const touches = e.changedTouches;
    
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        const pos = getTouchPos(touch);
        
        // Check virtual buttons for gameplay
        for (const buttonName in virtualButtons) {
            const button = virtualButtons[buttonName];
            const distance = Math.sqrt(
                Math.pow(pos.x - (button.x + button.width/2), 2) + 
                Math.pow(pos.y - (button.y + button.height/2), 2)
            );
            
            if (distance <= button.width/2) {
                button.active = true;
                button.touchId = touch.identifier;
                
                // Reset trigger flags when button is first pressed
                if (buttonName === 'jump') {
                    button.jumpTriggered = false;
                }
                if (buttonName === 'attack') {
                    button.attackTriggered = false;
                }
            }
        }
        
        // Check menu buttons based on current state
        if (state === "welcome") {
            if (pos.x >= playBtn.x && pos.x <= playBtn.x + playBtn.w && 
                pos.y >= playBtn.y && pos.y <= playBtn.y + playBtn.h) {
                state = "fade";
                fade = 0;
                return;
            }
            if (pos.x >= controlsBtn.x && pos.x <= controlsBtn.x + controlsBtn.w && 
                pos.y >= controlsBtn.y && pos.y <= controlsBtn.y + controlsBtn.h) {
                state = "controls";
                return;
            }
            if (pos.x >= progressBtn.x && pos.x <= progressBtn.x + progressBtn.w && 
                pos.y >= progressBtn.y && pos.y <= progressBtn.y + progressBtn.h) {
                state = "progress";
                return;
            }
        } else if (state === "controls" || state === "progress") {
            if (pos.x >= backBtn.x && pos.x <= backBtn.x + backBtn.w && 
                pos.y >= backBtn.y && pos.y <= backBtn.y + backBtn.h) {
                state = "welcome";
                return;
            }
        } else if (state === "gameover") {
            if (pos.x >= playBtn.x && pos.x <= playBtn.x + playBtn.w && 
                pos.y >= playBtn.y && pos.y <= playBtn.y + playBtn.h) {
                resetGame();
                return;
            }
        } else if (state === "win") {
            if (pos.x >= playBtn.x && pos.x <= playBtn.x + playBtn.w && 
                pos.y >= playBtn.y && pos.y <= playBtn.y + playBtn.h) {
                state = "welcome";
                return;
            }
        }
        
        // Check progress reset button
        if (state === "progress") {
            const resetTextY = 420;
            const textWidth = ctx.measureText("Click here to reset progress").width;
            const textX = canvas.width / 2 - textWidth / 2;
            
            if (pos.x >= textX && pos.x <= textX + textWidth && 
                pos.y >= resetTextY - 20 && pos.y <= resetTextY + 10) {
                resetProgress();
                return;
            }
        }
    }
    
    // Try to start audio on touch
    if (soundtrack.paused) {
        startAudio();
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    const touches = e.touches;
    
    // Reset all virtual buttons first
    for (const buttonName in virtualButtons) {
        virtualButtons[buttonName].active = false;
    }
    
    // Reactivate virtual buttons that are still being touched
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        const pos = getTouchPos(touch);
        
        for (const buttonName in virtualButtons) {
            const button = virtualButtons[buttonName];
            const distance = Math.sqrt(
                Math.pow(pos.x - (button.x + button.width/2), 2) + 
                Math.pow(pos.y - (button.y + button.height/2), 2)
            );
            
            if (distance <= button.width/2) {
                button.active = true;
            }
        }
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    const touches = e.changedTouches;
    
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        
        for (const buttonName in virtualButtons) {
            const button = virtualButtons[buttonName];
            if (button.touchId === touch.identifier) {
                button.active = false;
                delete button.touchId;
            }
        }
    }
}

// Add touch event listeners
canvas.addEventListener('touchstart', handleTouchStart, false);
canvas.addEventListener('touchmove', handleTouchMove, false);
canvas.addEventListener('touchend', handleTouchEnd, false);
canvas.addEventListener('touchcancel', handleTouchEnd, false);

// Prevent default touch behaviors (only for touch events)
canvas.addEventListener('touchstart', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, false);
canvas.addEventListener('touchmove', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, false);
canvas.addEventListener('touchend', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, false);
canvas.addEventListener('touchcancel', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, false);

// Prevent context menu on long press
canvas.addEventListener('contextmenu', (e) => e.preventDefault(), false);

// Reset game function
function resetGame() {
    state = "welcome";
    enemies = [];
    playerHP = PLAYER_MAX_HP;
    kills = 0;
    enemyCount = 0;
    playerX = 300;
    playerY = 300;
    playerVelX = 0;
    playerVelY = 0;
    portalSpawned = false;
    level2Enemies = [
        { x: 850, y: 120, alive: true, velY: 0, direction: "east", originalX: 850, originalY: 120, lastShot: 0, shootCooldown: 2000 },
        { x: 440, y: 435, alive: true, velY: 0, direction: "east", originalX: 440, originalY: 435, lastShot: 0, shootCooldown: 2000 },
        { x: 900, y: 440, alive: true, velY: 0, direction: "east", originalX: 900, originalY: 440, lastShot: 0, shootCooldown: 2000 },
        { x: 1550, y: 480, alive: true, velY: 0, direction: "east", originalX: 1550, originalY: 480, lastShot: 0, shootCooldown: 2000 },
        { x: 1040, y: 300, alive: true, velY: 0, direction: "east", originalX: 1040, originalY: 300, lastShot: 0, shootCooldown: 2000 },
        { x: 900, y: 620, alive: true, velY: 0, direction: "east", originalX: 900, originalY: 620, lastShot: 0, shootCooldown: 2000 },
        { x: 1200, y: 160, alive: true, velY: 0, direction: "east", originalX: 1200, originalY: 160, lastShot: 0, shootCooldown: 2000 }
    ];
    level3Boss = {
        x: canvas.width / 2 - (bossIdleFrameWidth * bossScale) / 2,
        y: level3Platforms[0].y - (bossIdleFrameHeight * bossScale),
        alive: true,
        hp: 10,
        maxHp: 10,
        velX: 2,
        velY: 0,
        direction: "east",
        state: "intro",
        frameIndex: 0,
        frameTimer : 0,
        animationSpeed: 8,
        attackCooldown: 2000,
        lastAttack: 0,
        damageAppliedThisAttack: false,
        introStartTime: 0,
        deathAnimationComplete: false
    };
    level2Bullets = [];
    bulletImpactParticles = [];
    playerControlsEnabled = true;
}

// Update the click event handler to account for canvas scaling
canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    
    // Calculate scale factors
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // Convert click position to canvas coordinates
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    // Try to start audio on click
    if (soundtrack.paused) {
        startAudio();
    }

    if (state === "welcome") {
        if (mx >= playBtn.x && mx <= playBtn.x + playBtn.w && my >= playBtn.y && my <= playBtn.y + playBtn.h) {
            state = "fade";
            fade = 0;
            return;
        }
        if (mx >= controlsBtn.x && mx <= controlsBtn.x + controlsBtn.w && my >= controlsBtn.y && my <= controlsBtn.y + controlsBtn.h) {
            state = "controls";
            return;
        }
        if (mx >= progressBtn.x && mx <= progressBtn.x + progressBtn.w && my >= progressBtn.y && my <= progressBtn.y + progressBtn.h) {
            state = "progress";
            return;
        }
    } else if (state === "controls" || state === "progress") {
        if (mx >= backBtn.x && mx <= backBtn.x + backBtn.w && my >= backBtn.y && my <= backBtn.y + backBtn.h) {
            state = "welcome";
            return;
        }
    } else if (state === "gameover") {
        if (mx >= playBtn.x && mx <= playBtn.x + playBtn.w && my >= playBtn.y && my <= playBtn.y + playBtn.h) {
            resetGame();
            return;
        }
    } else if (state === "win") {
        if (mx >= playBtn.x && mx <= playBtn.x + playBtn.w && my >= playBtn.y && my <= playBtn.y + playBtn.h) {
            state = "welcome";
            return;
        }
    }
});

// Update the progress reset click handler
canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    
    // Calculate scale factors
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // Convert click position to canvas coordinates
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    if (state === "progress") {
        // Check if reset progress text was clicked
        const resetTextY = 420;
        const textWidth = ctx.measureText("Click here to reset progress").width;
        const textX = canvas.width / 2 - textWidth / 2;
        
        if (mx >= textX && mx <= textX + textWidth && 
            my >= resetTextY - 20 && my <= resetTextY + 10) {
            resetProgress();
            return;
        }
    }
});

let enemies = [];
let kills = 0;
let enemyCount = 0;
let gameWon = false;

let lastSpawn = 0;
const SPAWN_INTERVAL = 2000;

function spawnEnemy() {
    if (kills >= MAX_KILLS) {
        return;
    }
    
    const e = {
        x: Math.random() < 0.5 ? -100 : canvas.width + 100,
        y: platform.y - (enemyWalkHeight * 1.5),
        w: 60,
        h: 80,
        speed: 2 + Math.random() * 2,
        alive: true,
        hp: 1,
        state: "walk",
        frameIndex: 0,
        frameTimer: 0, 
        lastHitTime: 0,
        attackCooldown: 1000,
        direction: "east",
        attackTimer: 0,
        isAttacking: false,
        attackCooldownTimer: 0,
        damageAppliedThisAttack: false
    };
    enemies.push(e);
    enemyCount++;
}

function playerRect() {
    const w = walkFrameWidth * playerScale;
    const h = walkFrameHeight * playerScale;
    return { x: playerX, y: playerY, w: w, h: h };
}

function attackRect() {
    const baseW = 80;
    const baseH = 60;
    const px = facingRight ? (playerX + walkFrameWidth * playerScale - 20) : (playerX - baseW + 20);
    const py = playerY + 10;
    return { x: px, y: py, w: baseW, h: baseH };
}

function enemyRect(e) {
    const enemyW = e.isAttacking ? enemyAttackWidths[e.frameIndex] * 1.5 : enemyWalkWidths[e.frameIndex] * 1.5;
    const enemyH = e.isAttacking ? enemyAttackHeights[e.frameIndex] * 1.5 : enemyWalkHeight * 1.5;
    return { 
        x: e.x, 
        y: platform.y - enemyH,
        w: enemyW, 
        h: enemyH 
    };
}

function rectCollision(a, b) {
    return a.x < b.x + b.w &&
           a.x + a.w > b.x &&
           a.y < b.y + b.h &&
           a.y + a.h > b.y;
}

function updateEnemies(dt) {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (!e.alive) {
            enemies.splice(i, 1);
            continue;
        }

        const pr = playerRect();
        const enemyR = enemyRect(e);

        if (e.attackCooldownTimer > 0) {
            e.attackCooldownTimer -= 16.67;
        }

        if (rectCollision(pr, enemyR) && !e.isAttacking && e.attackCooldownTimer <= 0) {
            e.state = "attack";
            e.isAttacking = true;
            e.frameIndex = 0;
            e.frameTimer = 0;
            e.attackTimer = 0;
            e.damageAppliedThisAttack = false;
        }

        if (e.isAttacking) {
            e.frameTimer++;
            if (e.frameTimer >= enemyAttackSpeed) {
                e.frameIndex = (e.frameIndex + 1) % enemyAttackFrames;
                e.frameTimer = 0;
                
                if (!e.damageAppliedThisAttack && e.frameIndex >= 2) {
                    const now = performance.now();
                    if (rectCollision(pr, enemyR) && now - e.lastHitTime >= e.attackCooldown) {
                        e.lastHitTime = now;
                        playerHP -= 1;
                        playerX += (playerX < e.x) ? -30 : 30;
                        e.damageAppliedThisAttack = true;

                        if (playerHP <= 0) state = "gameover";
                    }
                }
            }
            
            if (e.frameIndex >= enemyAttackFrames - 1) {
                e.isAttacking = false;
                e.state = "walk";
                e.frameIndex = 0;
                e.frameTimer = 0;
                e.attackCooldownTimer = 1000;
                e.damageAppliedThisAttack = false;
            }
        }

        if (e.state === "walk" && !e.isAttacking) {
            e.frameTimer++;
            if (e.frameTimer >= enemyWalkSpeed) {
                e.frameIndex = (e.frameIndex + 1) % enemyWalkFrames;
                e.frameTimer = 0;
            }
            
            if (Math.abs(e.x - playerX) > 50) {
                if (e.x < playerX) {
                    e.x += e.speed;
                    e.direction = "east";
                } else {
                    e.x -= e.speed;
                    e.direction = "west";
                }
            }
            
            if (e.x < -200) e.x = -200;
            if (e.x > canvas.width + 200) e.x = canvas.width + 200;
        }
    }
}

function drawEnemies() {
    for (let e of enemies) {
        if (!e.alive) continue;

        if (e.isAttacking) {
            drawEnemyAttack(e);
        } else {
            drawEnemyWalk(e);
        }
    }
}

function drawEnemyWalk(e) {
    let sx = 0;
    for (let i = 0; i < e.frameIndex; i++) {
        sx += enemyWalkWidths[i];
    }

    let sw = enemyWalkWidths[e.frameIndex];
    let sh = enemyWalkHeight;
    
    const enemyY = platform.y - (sh * 1.5);

    ctx.save();
    
    if (e.direction === "west") {
        ctx.scale(-1, 1);
        ctx.drawImage(
            enemyWalkImage,
            sx, 0, sw, sh,
            -e.x - sw * 1.5,
            enemyY,
            sw * 1.5, sh * 1.5
        );
    } else {
        ctx.drawImage(
            enemyWalkImage,
            sx, 0, sw, sh,
            e.x,
            enemyY,
            sw * 1.5, sh * 1.5
        );
    }
    ctx.restore();
}

function drawEnemyAttack(e) {
    let sx = 0;
    for (let i = 0; i < e.frameIndex; i++) {
        sx += enemyAttackWidths[i];
    }

    let sw = enemyAttackWidths[e.frameIndex];
    let sh = enemyAttackHeights[e.frameIndex];
    
    const enemyY = platform.y - (sh * 1.5);

    ctx.save();
    
    if (e.direction === "west") {
        ctx.scale(-1, 1);
        ctx.drawImage(
            enemyAttackImage,
            sx, 0, sw, sh,
            -e.x - sw * 1.5,
            enemyY,
            sw * 1.5, sh * 1.5
        );
    } else {
        ctx.drawImage(
            enemyAttackImage,
            sx, 0, sw, sh,
            e.x,
            enemyY,
            sw * 1.5, sh * 1.5
        );
    }
    ctx.restore();
}

function drawLevel2Enemies() {
    const currentFrameIndex = Math.floor(level2AnimationFrame) % 4;
    const frame = level2EnemyFrames[currentFrameIndex];
    
    for (let enemy of level2Enemies) {
        if (!enemy.alive) continue;
        
        if (shootEnemyImage.complete) {
            let srcX = 0;
            
            for (let i = 0; i < currentFrameIndex; i++) {
                srcX += level2EnemyFrames[i].width;
            }
            
            const srcY = 0;
            const srcWidth = frame.width;
            const srcHeight = frame.height;
            
            ctx.save();
            
            if (enemy.direction === "west") {
                ctx.scale(-1, 1);
                ctx.drawImage(
                    shootEnemyImage,
                    srcX, srcY, srcWidth, srcHeight,
                    -enemy.x - frame.width,
                    enemy.y,
                    frame.width, frame.height
                );
            } else {
                ctx.drawImage(
                    shootEnemyImage,
                    srcX, srcY, srcWidth, srcHeight,
                    enemy.x,
                    enemy.y,
                    frame.width, frame.height
                );
            }
            
            ctx.restore();
        } else {
            ctx.fillStyle = "red";
            ctx.fillRect(enemy.x, enemy.y, frame.width, frame.height);
        }
    }
}

function hitEnemiesFromAttack() {
    if (!isAttacking) return;

    const a = attackRect();

    if (!damageAppliedThisAttack && attackFrameIndex >= 2) {
        for (let i = enemies.length - 1; i >= 0; i--) {
            const e = enemies[i];
            if (!e.alive) continue;

            const enemyR = enemyRect(e);

            if (rectCollision(a, enemyR)) {
                e.alive = false;
                kills++;
                damageAppliedThisAttack = true;
                
                enemies.splice(i, 1);
                
                if (state === "level1" && kills >= MAX_KILLS && enemies.length === 0) {
                    spawnPortal();
                }
                break;
            }
        }

        if (state === "level2") {
            for (let i = level2Enemies.length - 1; i >= 0; i--) {
                const e = level2Enemies[i];
                if (!e.alive) continue;

                const enemyR = {
                    x: e.x,
                    y: e.y,
                    w: level2EnemyFrames[0].width,
                    h: level2EnemyFrames[0].height
                };

                if (rectCollision(a, enemyR)) {
                    e.alive = false;
                    kills++;
                    damageAppliedThisAttack = true;
                    
                    level2Enemies.splice(i, 1);
                    
                    if (kills >= LEVEL2_KILLS_NEEDED && level2Enemies.length === 0) {
                        spawnLevel2Portal();
                    }
                    break;
                }
            }
        }
        
        if (state === "level3" && level3Boss.alive && level3Boss.state !== "death") {
            const bossR = {
                x: level3Boss.x,
                y: level3Boss.y,
                w: bossIdleFrameWidth * bossScale,
                h: bossIdleFrameHeight * bossScale
            };

            if (rectCollision(a, bossR)) {
                level3Boss.hp--;
                damageAppliedThisAttack = true;
                
                if (level3Boss.hp <= 0) {
                    level3Boss.alive = false;
                    kills++;
                }
            }
        }
    }
}

function drawPlayerHealthBar() {
    const barWidth = 200;
    const barHeight = 20;
    const barX = 20;
    const barY = 20;
    
    ctx.fillStyle = "#333";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    const healthWidth = (playerHP / PLAYER_MAX_HP) * barWidth;
    ctx.fillStyle = playerHP > PLAYER_MAX_HP * 0.5 ? "#4CAF50" : 
                   playerHP > PLAYER_MAX_HP * 0.25 ? "#FF9800" : "#F44336";
    ctx.fillRect(barX, barY, healthWidth, barHeight);
    
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`PLAYER: ${playerHP}/${PLAYER_MAX_HP}`, barX + 5, barY + barHeight / 2 + 1);
}

function drawUI() {
    if (state === "level1" || state === "level2" || state === "level3") {
        drawPlayerHealthBar();
    }
    
    ctx.fillStyle = "#fff";
    ctx.font = "bold 24px Arial";
    
    // Show level indicator without kill counts
    if (state === "level1") {
        ctx.fillText("Level 1", 20, 100);
        ctx.fillText(`Enemies remaining: ${enemies.length}`, 20, 140);
    } else if (state === "level2") {
        ctx.fillText("Level 2", 20, 100);
        ctx.fillText(`Enemies remaining: ${level2Enemies.filter(e => e.alive).length}`, 20, 140);
    } else if (state === "level3") {
        ctx.fillText("Level 3 - BOSS FIGHT!", 20, 100);
        ctx.fillText(`Boss HP: ${level3Boss.hp}/${level3Boss.maxHp}`, 20, 140);
    }
    
    if (portalSpawned && state === "level1") {
        ctx.fillStyle = "#4CAF50";
        ctx.font = "bold 24px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Enter the portal to advance to Level 2!", canvas.width / 2, 160);
        ctx.textAlign = "left";
    } else if (portalSpawned && state === "level2") {
        ctx.fillStyle = "#4CAF50";
        ctx.font = "bold 24px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Enter the portal to face the BOSS!", canvas.width / 2, 160);
        ctx.textAlign = "left";
    }
}

function drawWelcomeScreen() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawMenuParticles();

    let float = Math.sin(Date.now() / 400) * 8;
    ctx.font = "100px Impact";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText("FANTASY FIGHTER", canvas.width / 2, canvas.height / 2 - 120 + float);

    drawSteelButton(playBtn.x, playBtn.y, playBtn.w, playBtn.h, "PLAY");
    drawSteelButton(controlsBtn.x, controlsBtn.y, controlsBtn.w, controlsBtn.h, "CONTROLS");
    drawSteelButton(progressBtn.x, progressBtn.y, progressBtn.w, progressBtn.h, "PROGRESS");

    ctx.font = "18px sans-serif";
    ctx.fillStyle = "#ccc";
    ctx.textAlign = "center";
    ctx.fillText("Press Q to attack", canvas.width / 2, canvas.height - 40);
    ctx.textAlign = "left";
}

function drawControlsScreen() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawMenuParticles();

    ctx.font = "64px Impact";
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText("CONTROLS", canvas.width / 2, 120);

    ctx.font = "30px sans-serif";
    ctx.fillStyle = "#e6e6e6";
    ctx.fillText("A / D  - Move left / right", canvas.width / 2, 240);
    ctx.fillText("W      - Jump", canvas.width / 2, 290);
    ctx.fillText("Q      - Attack", canvas.width / 2, 340);

    drawSteelButton(backBtn.x, backBtn.y, backBtn.w, backBtn.h, "BACK");
}

function drawProgressScreen() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawMenuParticles();

    ctx.font = "64px Impact";
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText("GAME PROGRESS", canvas.width / 2, 120);

    ctx.font = "36px sans-serif";
    ctx.fillStyle = "#e6e6e6";
    
    // Level 1 status
    if (gameProgress.level1.completed) {
        ctx.fillStyle = "#4CAF50";
        ctx.fillText("✓ Level 1: COMPLETED", canvas.width / 2, 220);
    } else {
        ctx.fillStyle = "#FF9800";
        ctx.fillText("○ Level 1: IN PROGRESS", canvas.width / 2, 220);
    }
    
    // Level 2 status
    if (gameProgress.level2.completed) {
        ctx.fillStyle = "#4CAF50";
        ctx.fillText("✓ Level 2: COMPLETED", canvas.width / 2, 280);
    } else if (gameProgress.level1.completed) {
        ctx.fillStyle = "#2196F3";
        ctx.fillText("● Level 2: UNLOCKED", canvas.width / 2, 280);
    } else {
        ctx.fillStyle = "#666";
        ctx.fillText("○ Level 2: LOCKED", canvas.width / 2, 280);
    }
    
    // Level 3 status
    if (gameProgress.level3.completed) {
        ctx.fillStyle = "#4CAF50";
        ctx.fillText("✓ Level 3: COMPLETED", canvas.width / 2, 340);
    } else if (gameProgress.level2.completed) {
        ctx.fillStyle = "#2196F3";
        ctx.fillText("● Level 3: UNLOCKED", canvas.width / 2, 340);
    } else {
        ctx.fillStyle = "#666";
        ctx.fillText("○ Level 3: LOCKED", canvas.width / 2, 340);
    }
    
    // Reset progress button
    ctx.fillStyle = "#F44336";
    ctx.font = "24px sans-serif";
    ctx.fillText("Click here to reset progress", canvas.width / 2, 420);
    
    drawSteelButton(backBtn.x, backBtn.y, backBtn.w, backBtn.h, "BACK");
}

function drawGameOverScreen() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawMenuParticles();

    let float = Math.sin(Date.now() / 400) * 6;
    ctx.font = "110px Impact";
    ctx.fillStyle = "#ff4c4c";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 80 + float);

    ctx.font = "36px sans-serif"; 
    ctx.fillStyle = "#fff";
    
    if (state === "level1") {
        ctx.fillText(`Level 1 Progress: ${kills}/${MAX_KILLS}`, canvas.width / 2, canvas.height / 2 + 20);
    } else if (state === "level2") {
        ctx.fillText(`Level 2 Progress: ${kills}/${LEVEL2_KILLS_NEEDED}`, canvas.width / 2, canvas.height / 2 + 20);
    } else {
        ctx.fillText(`Boss HP: ${level3Boss.hp}/${level3Boss.maxHp}`, canvas.width / 2, canvas.height / 2 + 20);
    }

    drawSteelButton(playBtn.x, playBtn.y, playBtn.w, playBtn.h, "PLAY AGAIN");
}

function drawWinScreen() {
    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawMenuParticles();

    let float = Math.sin(Date.now() / 400) * 6;
    ctx.font = "110px Impact";
    ctx.fillStyle = "#4CAF50";
    ctx.textAlign = "center";
    ctx.fillText("VICTORY!", canvas.width / 2, canvas.height / 2 - 80 + float);

    ctx.font = "36px sans-serif"; 
    ctx.fillStyle = "#fff";
    ctx.fillText(`You completed all three levels!`, canvas.width / 2, canvas.height / 2 + 20);

    drawSteelButton(playBtn.x, playBtn.y, playBtn.w, playBtn.h, "PLAY AGAIN");
}

let endTime = 0;

const FPS = 60;
const frameInterval = 1000 / FPS;
let lastFrameTime = 0;

function gameLoop(timestamp) {
    if (timestamp - lastFrameTime < frameInterval) {
        requestAnimationFrame(gameLoop);
        return;
    }
    lastFrameTime = timestamp;

    let dt = 1;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (state === "level1" || state === "fade") {
        ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    } else if (state === "level2") {
        ctx.drawImage(background2Image, 0, 0, canvas.width, canvas.height);
    } else if (state === "level3") {
        ctx.drawImage(background3Image, 0, 0, canvas.width, canvas.height);
    }

    if (state === "level1") {
        if (kills < MAX_KILLS && timestamp - lastSpawn > SPAWN_INTERVAL) {
            spawnEnemy();
            lastSpawn = timestamp;
        }
        
        if (portalSpawned && checkPortalCollision()) {
            state = "level2";
            kills = 0;
            enemies = [];
            enemyCount = 0;
            portalSpawned = false;
            playerX = 300;
            playerY = 300;
            playerVelX = 0;
            playerVelY = 0;
            lastSpawn = timestamp;
        }
    } else if (state === "level2") {
        level2AnimationFrame += level2AnimationSpeed;
        if (level2AnimationFrame >= 4) {
            level2AnimationFrame = 0;
        }
        
        updateLevel2Enemies();
        
        if (portalSpawned && checkPortalCollision()) {
            state = "level3";
            kills = 0;
            portalSpawned = false;
            playerX = 300;
            playerY = 700;
            playerVelX = 0;
            playerVelY = 0;
            lastSpawn = timestamp;
        }
    } else if (state === "level3") {
        updateBoss();
    }

    if (state === "welcome") {
        drawWelcomeScreen();
        requestAnimationFrame(gameLoop);
        return;
    }
    if (state === "controls") {
        drawControlsScreen();
        requestAnimationFrame(gameLoop);
        return;
    }
    if (state === "progress") {
        drawProgressScreen();
        requestAnimationFrame(gameLoop);
        return;
    }
    if (state === "fade") {
        drawWelcomeScreen();
        fade += 0.03;
        if (fade >= 1) {
            fade = 1;
            state = "level1"; 
            playerHP = PLAYER_MAX_HP;
            kills = 0;
            enemies = [];
            enemyCount = 0;
            gameWon = false;
            portalSpawned = false;
            playerX = 300;
            playerY = 300;
            playerVelX = 0;
            playerVelY = 0;
            lastSpawn = timestamp;
        }
        ctx.fillStyle = `rgba(0,0,0,${fade})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        requestAnimationFrame(gameLoop);
        return;
    }
    if (state === "gameover") {
        drawGameOverScreen();
        requestAnimationFrame(gameLoop);
        return;
    }
    if (state === "win") {
        drawWinScreen();
        requestAnimationFrame(gameLoop);
        return;
    }

    updatePlayer(dt);
    checkCollisions();

    playerX += playerVelX;
    playerY += playerVelY;

    if (isAttacking) drawPlayerAttack();
    else if (!onGround) drawPlayerJump();
    else if (keys.a || keys.d || virtualButtons.left.active || virtualButtons.right.active) drawPlayerWalk();
    else drawPlayerIdle();

    hitEnemiesFromAttack();
    
    if (state === "level1") {
        updateEnemies(dt);
        drawEnemies();
    } else if (state === "level2") {
        drawLevel2Enemies();
        drawLevel2Bullets();
        drawBulletImpactParticles();
    } else if (state === "level3") {
        drawBoss();
        drawBulletImpactParticles();
    }
    
    if (portalSpawned && (state === "level1" || state === "level2")) {
        drawPortal();
    }
    
    drawUI();

    // Draw virtual buttons at the end, after UI
    drawVirtualButtons();

    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop(0);