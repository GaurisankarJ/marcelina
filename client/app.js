// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const loadingScreen = document.getElementById('loading-screen');
const giftScreen = document.getElementById('gift-screen');
const gameScreen = document.getElementById('game-screen');
const giftBox = document.getElementById('gift-box');
const scoreDisplay = document.getElementById('score-display');
const resetBtn = document.getElementById('resetBtn');
const muteBtn = document.getElementById('muteBtn');
const modal = document.getElementById('modal-overlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const cssPony = document.getElementById('css-pony');
const cssBadgesContainer = document.getElementById('css-badges-container');

// Badge icon HTML templates
const badgeIcons = {
    wawel: `<div class="badge-icon">
        <div class="castle-tower left"></div>
        <div class="castle-tower right"></div>
        <div class="castle-base"></div>
    </div>`,
    rynek: `<div class="badge-icon">
        <div class="building-roof"></div>
        <div class="building-base">
            <div class="building-window left"></div>
            <div class="building-window right"></div>
        </div>
    </div>`,
    planty: `<div class="badge-icon">
        <div class="tree-leaves"></div>
        <div class="tree-trunk"></div>
    </div>`,
    vistula: `<div class="badge-icon">
        <div class="wave"></div>
        <div class="wave"></div>
        <div class="wave"></div>
    </div>`,
    kazimierz: `<div class="badge-icon">
        <div class="house left"><div class="door"></div></div>
        <div class="house center"><div class="door"></div></div>
        <div class="house right"><div class="door"></div></div>
    </div>`
};

// Audio setup
const chime = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3'); // Placeholder soft chime
let isMuted = true;

// Game state
const game = {
    worldWidth: 2000, 
    worldHeight: 1500,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    score: 0,
    totalHearts: 10,
    boxClicks: 0,
    isPlaying: false,
    lastTime: 0,
    camera: {
        x: 0,
        y: 0,
        lerp: 0.1
    },
    pony: {
        x: 1000,
        y: 750,
        targetX: 1000,
        targetY: 750,
        vx: 0,
        vy: 0,
        speed: 300, 
        size: 100,
        name: 'Sparkle'
    },
    keys: {},
    joystick: null,
    joystickInput: { x: 0, y: 0 },
    hotspots: [
        {
            id: 'castle',
            x: 600,
            y: 1000,
            radius: 100,
            heartsRequired: 3,
            messageTitle: "Royal Ride",
            messageBody: "You’re my favourite kind of royalty, my princess, ChuchuPieee.",
            visited: false,
            label: "Wawel Castle",
            badge: 'wawel'
        },
        {
            id: 'market',
            x: 1000,
            y: 500,
            radius: 120,
            heartsRequired: 3,
            messageTitle: "Main Character Energy",
            messageBody: "You make my life brighter. Even this whole world can’t compete.",
            visited: false,
            label: "Main Square",
            badge: 'rynek'
        },
        {
            id: 'planty',
            x: 700,
            y: 350,
            radius: 100,
            heartsRequired: 3,
            messageTitle: "My Calm Place",
            messageBody: "Being with you makes everything feel safe.",
            visited: false,
            label: "Planty Park",
            badge: 'planty'
        },
        {
            id: 'river',
            x: 400,
            y: 800,
            radius: 100,
            heartsRequired: 3,
            messageTitle: "Always Flowing",
            messageBody: "My love for you just keeps going. No end, no pause.",
            visited: false,
            label: "Vistula River",
            badge: 'vistula'
        },
        {
            id: 'kazimierz',
            x: 1400,
            y: 900,
            radius: 110,
            heartsRequired: 3,
            messageTitle: "Magic Neighbourhood",
            messageBody: "You’re my favourite vibe. My favourite story. My favourite person. My Honey Bunny!!!",
            visited: false,
            label: "Kazimierz",
            badge: 'kazimierz'
        },
        {
            id: 'secret',
            x: 1600,
            y: 600,
            radius: 90,
            heartsRequired: 3,
            messageTitle: "What does my baby say? (like the Fox)",
            messageBody: "Mimi mimi miiimi miiiimi mi, mimi miimi mimi mi ❤️",
            visited: false,
            label: "Secret Spot",
            badge: 'planty'
        },
        {
            id: 'sunset',
            x: 300,
            y: 300,
            radius: 100,
            heartsRequired: 3,
            messageTitle: "Tiny Forever",
            messageBody: "Today is your birthday, but I want to celebrate you every day.",
            visited: false,
            label: "Sunset View",
            badge: 'vistula'
        },
        {
            id: 'final',
            x: 1700,
            y: 350,
            radius: 120,
            heartsRequired: 3,
            messageTitle: "One Last Heart",
            messageBody: "Collect them all... I saved something for you.",
            visited: false,
            label: "Final Heart",
            badge: 'wawel'
        }
    ],
    hearts: [],
    particles: [],
    assets: {
        map: new Image(),
        pony: new Image(),
        heart: new Image(),
        sparkle: new Image(),
        heartParticle: new Image(),
        riderBody: new Image(),
        loadingPony: new Image(),
        giftFrames: [new Image(), new Image(), new Image(), new Image()],
        badges: {
            wawel: new Image(),
            rynek: new Image(),
            planty: new Image(),
            vistula: new Image(),
            kazimierz: new Image()
        }
    },
    hotspotPulse: 0,
    assetsLoaded: false,
    placementMode: false,
    placementMarkers: []
};

// Update HUD with gold highlighted numbers
function updateScoreUI() {
    const totalRequired = game.hotspots.reduce((sum, s) => sum + s.heartsRequired, 0);
    scoreDisplay.innerHTML = `Hearts: <span class="gold-num">${game.score}</span> / <span class="gold-num">${totalRequired}</span>`;
}

// Mute toggle
muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    muteBtn.textContent = isMuted ? 'Off' : 'On';
    chime.muted = isMuted;
});

// Setup
function resize() {
    const dpr = window.devicePixelRatio || 1;
    game.viewportWidth = window.innerWidth;
    game.viewportHeight = window.innerHeight;
    canvas.width = game.viewportWidth * dpr;
    canvas.height = game.viewportHeight * dpr;
    // Reset transform before scaling to avoid compounded scaling on resize
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    canvas.style.width = game.viewportWidth + 'px';
    canvas.style.height = game.viewportHeight + 'px';
}

window.addEventListener('resize', resize);
resize();

// Preload all assets before showing gift screen
function preloadAssets() {
    return new Promise((resolve) => {
        const assetSources = {
            map: 'assets/map/map_krakow_topdown.png',
            pony: 'assets/sprites/pony.png',
            heart: 'assets/sprites/heart.png',
            sparkle: 'assets/sprites/sparkle.png',
            heartParticle: 'assets/sprites/heart_particle.png',
            riderBody: 'assets/sprites/rider_body.png',
            loadingPony: 'assets/intro/loading_pony.png'
        };
        
        const giftFrameSources = [
            'assets/intro/gift_0.png',
            'assets/intro/gift_1.png',
            'assets/intro/gift_2.png',
            'assets/intro/gift_3.png'
        ];
        
        const badgeSources = {
            wawel: 'assets/landmarks/wawel_badge.png',
            rynek: 'assets/landmarks/rynek_badge.png',
            planty: 'assets/landmarks/planty_badge.png',
            vistula: 'assets/landmarks/vistula_badge.png',
            kazimierz: 'assets/landmarks/kazimierz_badge.png'
        };
        
        let loaded = 0;
        const total = Object.keys(assetSources).length + giftFrameSources.length + Object.keys(badgeSources).length;
        
        const onAssetLoad = () => {
            loaded++;
            if (loaded >= total) {
                game.assetsLoaded = true;
                resolve();
            }
        };
        
        for (const [key, src] of Object.entries(assetSources)) {
            game.assets[key].onload = onAssetLoad;
            game.assets[key].onerror = onAssetLoad;
            game.assets[key].src = src;
        }
        
        giftFrameSources.forEach((src, i) => {
            game.assets.giftFrames[i].onload = onAssetLoad;
            game.assets.giftFrames[i].onerror = onAssetLoad;
            game.assets.giftFrames[i].src = src;
        });
        
        for (const [key, src] of Object.entries(badgeSources)) {
            game.assets.badges[key].onload = onAssetLoad;
            game.assets.badges[key].onerror = onAssetLoad;
            game.assets.badges[key].src = src;
        }
    });
}

// Initialize app after assets load
preloadAssets().then(() => {
    // Fade out loading screen
    loadingScreen.classList.add('fade-out');
    
    // After fade, hide loading and show gift screen
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        giftScreen.classList.remove('hidden');
        giftScreen.style.opacity = '1';
    }, 500);
});

// Gift Logic - 6 taps to open with frame animation
const TAPS_TO_OPEN = 6;
const GIFT_FRAMES = 4; // 0, 1, 2, 3

giftBox.addEventListener('click', (e) => {
    if (game.isPlaying) return;

    game.boxClicks++;
    
    // Shake animation
    giftBox.classList.remove('shake');
    void giftBox.offsetWidth; // trigger reflow
    giftBox.classList.add('shake');
    
    // Change gift frame based on progress
    const frameIndex = Math.min(Math.floor((game.boxClicks / TAPS_TO_OPEN) * GIFT_FRAMES), GIFT_FRAMES - 1);
    if (game.assets.giftFrames[frameIndex] && game.assets.giftFrames[frameIndex].complete) {
        giftBox.src = game.assets.giftFrames[frameIndex].src;
    }
    
    // Scale up slightly with each tap
    const scale = 1 + (game.boxClicks * 0.04);
    giftBox.style.transform = `scale(${Math.min(scale, 1.25)})`;
    
    // Add glow effect as clicks progress
    const glowIntensity = Math.min(game.boxClicks * 6, 35);
    giftBox.style.filter = `drop-shadow(0 0 ${glowIntensity}px var(--gold, #F2C94C))`;

    if (game.boxClicks >= TAPS_TO_OPEN) {
        document.querySelector('.instruction').textContent = "Surprise!";
        giftBox.style.transform = 'scale(1.25)';
        giftBox.style.filter = 'drop-shadow(0 0 45px var(--gold, #F2C94C))';
        setTimeout(() => {
            giftScreen.classList.add('fade-out');
            setTimeout(startGame, 400);
        }, 600);
    }
});

function createCSSBadges() {
    cssBadgesContainer.innerHTML = '';
    game.hotspots.forEach((spot, index) => {
        const badgeEl = document.createElement('div');
        badgeEl.className = `css-badge badge-${spot.badge}`;
        badgeEl.id = `badge-${spot.id}`;
        badgeEl.innerHTML = `
            <div class="badge-glow"></div>
            <div class="badge-circle">
                ${badgeIcons[spot.badge] || ''}
            </div>
            <div class="badge-label">${spot.label}</div>
        `;
        cssBadgesContainer.appendChild(badgeEl);
        spot.element = badgeEl; // Store reference
    });
}

function startGame() {
    giftScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    game.isPlaying = true;
    game.lastTime = performance.now();
    game.hearts = [];
    game.score = 0;
    updateScoreUI();
    createCSSBadges(); // Create CSS badge elements
    initControls();
    requestAnimationFrame(gameLoop);
}

function initControls() {
    // Keyboard
    window.addEventListener('keydown', (e) => {
        game.keys[e.key.toLowerCase()] = true;
        
        // Toggle placement mode with 'H' key
        if (e.key.toLowerCase() === 'h') {
            game.placementMode = !game.placementMode;
            console.log(`🎯 Hotspot Placement Mode: ${game.placementMode ? 'ON' : 'OFF'}`);
            if (game.placementMode) {
                console.log('Click on the map to log world coordinates. Press H again to disable.');
            }
        }
    });
    window.addEventListener('keyup', (e) => game.keys[e.key.toLowerCase()] = false);

    // Joystick
    if (typeof nipplejs !== 'undefined') {
        game.joystick = nipplejs.create({
            zone: document.getElementById('joystick-container'),
            mode: 'static',
            position: { left: '60px', bottom: '60px' },
            color: 'pink'
        });

        game.joystick.on('move', (evt, data) => {
            if (data.vector) {
                game.joystickInput.x = data.vector.x;
                game.joystickInput.y = -data.vector.y;
            }
        });

        game.joystick.on('end', () => {
            game.joystickInput.x = 0;
            game.joystickInput.y = 0;
        });
    }
}

function spawnHearts(count) {
    for (let i = 0; i < count; i++) {
        game.hearts.push({
            x: Math.random() * (game.worldWidth - 100) + 50,
            y: Math.random() * (game.worldHeight - 100) + 50,
            size: 40,
            collected: false
        });
    }
}

canvas.addEventListener('click', (e) => {
    if (!game.isPlaying) return;
    
    // Calculate world coordinates
    const worldX = Math.round(e.clientX + game.camera.x);
    const worldY = Math.round(e.clientY + game.camera.y);
    
    // Placement mode: log coordinates and add marker
    if (game.placementMode) {
        console.log(`HOTSPOT x=${worldX} y=${worldY}`);
        game.placementMarkers.push({ x: worldX, y: worldY });
        return; // Don't move pony in placement mode
    }
    
    // Normal mode: move pony to target
    game.pony.targetX = worldX;
    game.pony.targetY = worldY;
});

function update(dt) {
    if (!game.isPlaying) return;

    // 1. Calculate target velocity from inputs
    let targetVx = 0;
    let targetVy = 0;

    // Keyboard (WASD + Arrows)
    if (game.keys['w'] || game.keys['arrowup']) targetVy -= 1;
    if (game.keys['s'] || game.keys['arrowdown']) targetVy += 1;
    if (game.keys['a'] || game.keys['arrowleft']) targetVx -= 1;
    if (game.keys['d'] || game.keys['arrowright']) targetVx += 1;

    // Normalize keyboard diagonal
    if (targetVx !== 0 || targetVy !== 0) {
        const len = Math.sqrt(targetVx * targetVx + targetVy * targetVy);
        targetVx = (targetVx / len) * game.pony.speed;
        targetVy = (targetVy / len) * game.pony.speed;
    }

    // Joystick override
    if (game.joystickInput.x !== 0 || game.joystickInput.y !== 0) {
        targetVx = game.joystickInput.x * game.pony.speed;
        targetVy = game.joystickInput.y * game.pony.speed;
    }

    // Smooth velocity (lerp + friction)
    const lerpFactor = targetVx === 0 && targetVy === 0 ? 0.1 : 0.15;
    game.pony.vx += (targetVx - game.pony.vx) * lerpFactor;
    game.pony.vy += (targetVy - game.pony.vy) * lerpFactor;

    // Apply movement
    game.pony.x += game.pony.vx * dt;
    game.pony.y += game.pony.vy * dt;

    // Clamp to world
    game.pony.x = Math.max(0, Math.min(game.worldWidth, game.pony.x));
    game.pony.y = Math.max(0, Math.min(game.worldHeight, game.pony.y));

    // Update camera to follow pony (center the pony)
    game.camera.x += (game.pony.x - game.viewportWidth / 2 - game.camera.x) * game.camera.lerp;
    game.camera.y += (game.pony.y - game.viewportHeight / 2 - game.camera.y) * game.camera.lerp;

    // Clamp camera to world bounds
    game.camera.x = Math.max(0, Math.min(game.worldWidth - game.viewportWidth, game.camera.x));
    game.camera.y = Math.max(0, Math.min(game.worldHeight - game.viewportHeight, game.camera.y));

    // Hotspot detection
    game.hotspots.forEach(spot => {
        if (!spot.visited) {
            const dx = spot.x - game.pony.x;
            const dy = spot.y - game.pony.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < spot.radius) {
                spot.visited = true;
                showHotspotModal(spot);
            }
        }
    });

    // Collision detection - pick up hearts when pony is close
    for (let i = game.hearts.length - 1; i >= 0; i--) {
        const heart = game.hearts[i];
        if (heart.collected) continue;
        
        const dx = heart.x - game.pony.x;
        const dy = heart.y - game.pony.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Pick up when pony center is within 80px of heart center
        if (dist < 80) {
            heart.collected = true;
            game.score++;
            updateScoreUI();
            spawnParticles(heart.x, heart.y, 'sparkle', 8);
            if (!isMuted) {
                chime.currentTime = 0;
                chime.play().catch(() => {});
            }
            checkCompletion();
        }
    }

    // Update particles
    game.particles = game.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= dt;
        return p.life > 0;
    });
}

// Track current modal handler to avoid stacking listeners
let currentModalHandler = null;

function showHotspotModal(spot) {
    game.isPlaying = false;
    modal.classList.remove('hidden');
    document.getElementById('modal-title').textContent = spot.messageTitle;
    document.getElementById('modal-message').textContent = spot.messageBody;
    
    const btn = document.getElementById('modalCloseBtn');
    btn.textContent = "Collect Hearts";

    // Spawn floating hearts for the message
    spawnParticles(spot.x, spot.y, 'heart', 12);

    // Remove previous handler if exists
    if (currentModalHandler) {
        btn.removeEventListener('click', currentModalHandler);
    }

    // Create a one-time listener for the modal close button
    currentModalHandler = (e) => {
        e.preventDefault();
        e.stopPropagation();
        modal.classList.add('hidden');
        // Spawn hearts around the BADGE location
        spawnHeartsAround(spot.x, spot.y, spot.heartsRequired);
        game.isPlaying = true;
        game.lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    };
    
    btn.addEventListener('click', currentModalHandler);
}

function spawnHeartsAround(centerX, centerY, count) {
    // Spawn hearts in a tight circle around the badge
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const dist = 50 + Math.random() * 30; // Close to badge: 50-80px
        game.hearts.push({
            x: centerX + Math.cos(angle) * dist,
            y: centerY + Math.sin(angle) * dist,
            size: 50,
            collected: false
        });
    }
}

function checkCompletion() {
    const allVisited = game.hotspots.every(s => s.visited);
    const totalRequired = game.hotspots.reduce((sum, s) => sum + s.heartsRequired, 0);
    
    if (allVisited && game.score >= totalRequired) {
        showFinalEnding();
    }
}

function showFinalEnding() {
    game.isPlaying = false;
    modal.classList.remove('hidden');
    document.getElementById('modal-title').textContent = "You Have My Heart";
    document.getElementById('modal-message').innerHTML = "Happy Birthday, Marcelina. I can’t buy a real pony… but I can give you all my love.";
    
    // Confetti celebration!
    if (typeof confetti === 'function') {
        const duration = 5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    }

    const btn = document.getElementById('modalCloseBtn');
    
    // Remove previous handler if exists
    if (currentModalHandler) {
        btn.removeEventListener('click', currentModalHandler);
    }
    
    btn.textContent = "Replay";
    currentModalHandler = (e) => {
        e.preventDefault();
        e.stopPropagation();
        location.reload();
    };
    btn.addEventListener('click', currentModalHandler);
}

function spawnParticles(x, y, type = 'sparkle', count = 8) {
    for (let i = 0; i < count; i++) {
        game.particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 1.0,
            size: 20 + Math.random() * 20,
            type: type
        });
    }
}

// Canvas-drawn heart shape (true transparency)
function drawHeart(ctx, x, y, size, fillColor = '#F2A7B5', strokeColor = '#7A4A3A') {
    const scale = size / 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(-10, -18, -20, -5, 0, 12);
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(10, -18, 20, -5, 0, 12);
    
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Inner glow highlight
    ctx.beginPath();
    ctx.arc(-5, -6, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fill();
    
    ctx.restore();
}

// Canvas-drawn sparkle/star shape (true transparency)
function drawSparkle(ctx, x, y, size, color = '#F2C94C', strokeColor = '#7A4A3A') {
    const scale = size / 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    
    // 4-pointed star
    ctx.beginPath();
    const points = 4;
    const outerRadius = 12;
    const innerRadius = 4;
    
    for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (i * Math.PI) / points - Math.PI / 2;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Center glow
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fill();
    
    ctx.restore();
}

function draw() {
    if (!game.isPlaying && !giftScreen.classList.contains('hidden')) return; // Don't draw if not playing or in gift screen
    ctx.clearRect(0, 0, game.viewportWidth, game.viewportHeight);
    
    ctx.save();
    ctx.translate(-game.camera.x, -game.camera.y);

    // 1. Draw Map
    if (game.assets.map.complete) {
        ctx.drawImage(game.assets.map, 0, 0, game.worldWidth, game.worldHeight);
    }

    // 2. Draw Hearts (canvas-drawn for true transparency)
    game.hearts.forEach(heart => {
        if (!heart.collected) {
            drawHeart(ctx, heart.x, heart.y, heart.size);
        }
    });

    // 3. Position CSS Pony (instead of drawing on canvas)
    const ponyScreenX = game.pony.x - game.camera.x - 45; // Center the 90px pony
    const ponyScreenY = game.pony.y - game.camera.y - 50; // Center the 80px pony (offset for legs)
    cssPony.style.left = ponyScreenX + 'px';
    cssPony.style.top = ponyScreenY + 'px';
    
    // Flip pony based on movement direction
    const isMovingLeft = game.pony.vx < -5;
    const isMovingRight = game.pony.vx > 5;
    const isMoving = Math.abs(game.pony.vx) > 5 || Math.abs(game.pony.vy) > 5;
    
    if (isMovingLeft) {
        cssPony.classList.add('flipped');
    } else if (isMovingRight) {
        cssPony.classList.remove('flipped');
    }
    
    // Walking animation when moving
    if (isMoving) {
        cssPony.classList.add('walking');
    } else {
        cssPony.classList.remove('walking');
    }

    // 4. Draw Particles (canvas-drawn for true transparency)
    game.particles.forEach(p => {
        ctx.globalAlpha = p.life;
        if (p.type === 'heart') {
            drawHeart(ctx, p.x, p.y, p.size);
        } else {
            drawSparkle(ctx, p.x, p.y, p.size);
        }
    });
    ctx.globalAlpha = 1.0;

    // 5. Position CSS Badges (instead of drawing on canvas)
    game.hotspots.forEach(spot => {
        if (!spot.element) return;
        
        const badgeEl = spot.element;
        const badgeScreenX = spot.x - game.camera.x - 30; // Center 60px badge
        const badgeScreenY = spot.y - game.camera.y - 30;
        
        badgeEl.style.left = badgeScreenX + 'px';
        badgeEl.style.top = badgeScreenY + 'px';
        
        // Check if visited
        if (spot.visited) {
            badgeEl.classList.add('visited');
            badgeEl.classList.remove('nearby');
        } else {
            badgeEl.classList.remove('visited');
            
            // Check if pony is nearby
            const dx = game.pony.x - spot.x;
            const dy = game.pony.y - spot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const isNearby = distance < spot.radius;
            
            if (isNearby) {
                badgeEl.classList.add('nearby');
                badgeEl.querySelector('.badge-label').textContent = 'Tap to read';
            } else {
                badgeEl.classList.remove('nearby');
                badgeEl.querySelector('.badge-label').textContent = spot.label;
            }
        }
    });
    
    // 6. Draw placement markers (debug mode)
    if (game.placementMode && game.placementMarkers.length > 0) {
        game.placementMarkers.forEach((marker, i) => {
            // Outer ring
            ctx.beginPath();
            ctx.arc(marker.x, marker.y, 12, 0, Math.PI * 2);
            ctx.strokeStyle = '#F2C94C';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Inner dot
            ctx.beginPath();
            ctx.arc(marker.x, marker.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#F2C94C';
            ctx.fill();
            
            // Number label
            ctx.font = 'bold 12px sans-serif';
            ctx.fillStyle = '#7A4A3A';
            ctx.textAlign = 'center';
            ctx.fillText(String(i + 1), marker.x, marker.y - 18);
        });
    }

    ctx.restore();
}

function showEndModal() {
    game.isPlaying = false;
    modal.classList.remove('hidden');
    document.getElementById('modal-message').textContent = `You found all the hearts in Krakow! Marcelina is so proud!`;
}

// Reset button only - modal button is managed dynamically
resetBtn.addEventListener('click', () => location.reload());

function gameLoop(now) {
    const dt = (now - game.lastTime) / 1000;
    game.lastTime = now;
    
    update(dt);
    draw();
    
    if (game.isPlaying) requestAnimationFrame(gameLoop);
}
