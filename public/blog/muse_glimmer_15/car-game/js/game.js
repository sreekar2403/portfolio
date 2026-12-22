'use strict';

/* ================= CONSTANTS ================= */
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const ROAD_LEFT = 200;
const ROAD_WIDTH = 400;
const LANE_WIDTH = ROAD_WIDTH / 3;
const LANE_CENTERS = [
  ROAD_LEFT + LANE_WIDTH * 0.5, // 266.67
  ROAD_LEFT + LANE_WIDTH,       // 400
  ROAD_LEFT + LANE_WIDTH * 1.5  // 533.33
];
const AI_COLORS = ['#00ccff','#ffcc00','#00ff88','#ff6600','#cc66ff','#ffffff','#ff3366','#33ffcc'];
const DIFFICULTIES = {
  easy:   { spawnMin:1.6, spawnMax:2.4, aiMin:120, aiMax:260, maxSpeed:480, label:'EASY' },
  normal: { spawnMin:1.0, spawnMax:1.7, aiMin:160, aiMax:320, maxSpeed:560, label:'NORMAL' },
  hard:   { spawnMin:0.6, spawnMax:1.1, aiMin:200, aiMax:380, maxSpeed:640, label:'HARD' }
};
const MAX_DIFFICULTY_LEVEL = 6; // 6 * 500m = 3000m cap

/* ================= PARTICLE ================= */
class Particle {
  constructor(x, y, { vx=0, vy=0, life=0.6, size=4, color='#ffffff', type='wind', gravity=0 } = {}) {
    this.x=x; this.y=y; this.vx=vx; this.vy=vy;
    this.life=life; this.maxLife=life; this.size=size; this.color=color;
    this.type=type; this.gravity=gravity;
  }
  update(dt) {
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.vy += this.gravity * dt;
    if (this.type==='explosion') this.size += 18 * dt;
    this.life -= dt;
  }
  draw(ctx) {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color; ctx.shadowBlur = this.type==='explosion' ? 12 : 4;
    ctx.beginPath(); ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
  get dead() { return this.life <= 0; }
}

/* ================= CAR (BASE) ================= */
class Car {
  constructor(x, y, w, h, color) {
    this.x=x; this.y=y; this.w=w; this.h=h; this.color=color;
    this.speed=0; this.brakeGlow=false; this.flashTimer=0;
  }
  get left() { return this.x - this.w/2; }
  get right() { return this.x + this.w/2; }
  get top() { return this.y - this.h/2; }
  get bottom() { return this.y + this.h/2; }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.flashTimer > 0) ctx.globalAlpha = 0.6 + Math.sin(performance.now()/40)*0.4;

    // Shadow
    ctx.fillStyle='rgba(0,0,0,.45)';
    ctx.beginPath(); ctx.ellipse(0, 6, this.w*0.55, this.h*0.55, 0, 0, Math.PI*2); ctx.fill();

    // Wheels - 4 black circles (2 visible per side)
    ctx.fillStyle='#111';
    const wheelR=8;
    [[-this.w/2, -this.h*0.28],[this.w/2, -this.h*0.28],[-this.w/2, this.h*0.28],[this.w/2, this.h*0.28]]
      .forEach(([wx,wy])=>{ ctx.beginPath(); ctx.arc(wx, wy, wheelR, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle='#888'; ctx.beginPath(); ctx.arc(wx, wy, 3, 0, Math.PI*2); ctx.fill(); ctx.fillStyle='#111'; });

    // Body - rectangle with neon stroke
    ctx.shadowColor=this.color; ctx.shadowBlur=18;
    ctx.fillStyle=this.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-this.w/2, -this.h/2, this.w, this.h, 10);
    else ctx.rect(-this.w/2, -this.h/2, this.w, this.h);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();

    // Spoiler (player only flag handled by subclass via this.isPlayer)
    if (this.isPlayer) {
      ctx.fillStyle='#111'; ctx.fillRect(-this.w/2-2, this.h/2-10, this.w+4, 8);
      ctx.fillStyle='#00ffff'; ctx.fillRect(-this.w/2-2, this.h/2-10, this.w+4, 2);
    }

    // Windshield - triangle
    ctx.fillStyle='#aef4ff'; ctx.shadowColor='#00ffff'; ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.moveTo(-this.w*0.32, -this.h*0.28);
    ctx.lineTo( this.w*0.32, -this.h*0.28);
    ctx.lineTo(0, this.h*0.08);
    ctx.closePath(); ctx.fill(); ctx.shadowBlur=0;

    // Roof / cabin
    ctx.fillStyle='rgba(0,0,0,.35)';
    ctx.fillRect(-this.w*0.28, this.h*0.12, this.w*0.56, this.h*0.18);

    // Headlights - yellow glow
    ctx.shadowColor='#ffff00'; ctx.shadowBlur=22; ctx.fillStyle='#ffff66';
    [-this.w*0.32, this.w*0.32].forEach(hx=>{ ctx.beginPath(); ctx.arc(hx, -this.h/2+8, 6, 0, Math.PI*2); ctx.fill(); });
    ctx.shadowBlur=0;

    // Brake lights - red rectangles, glow when close
    const glow = this.brakeGlow;
    ctx.shadowColor='#ff0000'; ctx.shadowBlur = glow ? 22 : 6;
    ctx.fillStyle = glow ? '#ff2222' : '#aa1122';
    ctx.fillRect(-this.w*0.38, this.h/2-8, 12, 6);
    ctx.fillRect( this.w*0.38-12, this.h/2-8, 12, 6);
    ctx.shadowBlur=0;

    // Flash red overlay
    if (this.flashTimer > 0) {
      ctx.globalAlpha = Math.min(0.7, this.flashTimer*2);
      ctx.fillStyle='#ff0000'; ctx.fillRect(-this.w/2, -this.h/2, this.w, this.h);
    }
    ctx.restore();
  }
}

/* ================= PLAYER CAR ================= */
class PlayerCar extends Car {
  constructor() {
    super(LANE_CENTERS[1], 500, 50, 90, '#ff00ff');
    this.isPlayer = true;
    this.lane = 1; this.speed = 0;
    this.invincibleTimer = 0; this.lives = 3;
    this.screechCooldown = 0;
  }
  get maxSpeed() { return this._maxSpeed || 560; }
  set maxSpeed(v) { this._maxSpeed = v; }

  tryChangeLane(dir, game) {
    const newLane = this.lane + dir;
    if (newLane < 0 || newLane > 2) return false;
    // Prevent changing if obstacle directly beside player
    const blocked = game.obstacles.some(o =>
      o.lane === newLane && Math.abs(o.y - this.y) < 115
    );
    if (blocked) return false;
    this.lane = newLane;
    if (this.speed > 320 && this.screechCooldown <= 0) {
      game.playScreech(); this.screechCooldown = 0.35;
    }
    return true;
  }

  update(dt, keys, game) {
    if (this.screechCooldown > 0) this.screechCooldown -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;

    const accel = 340, brake = 560, drag = 65;
    if (keys['ArrowUp'] || keys['KeyW'] || keys['touchUp']) this.speed += accel * dt;
    else if (keys['ArrowDown'] || keys['KeyS'] || keys['touchDown']) this.speed -= brake * dt;
    else this.speed -= drag * dt; // momentum / coasting, no instant stop
    this.speed = Math.max(0, Math.min(this.maxSpeed, this.speed));

    // Smooth lane slide
    const targetX = LANE_CENTERS[this.lane];
    const dx = targetX - this.x;
    const step = 430 * dt;
    if (Math.abs(dx) <= step) this.x = targetX; else this.x += Math.sign(dx) * step;
  }
}

/* ================= OBSTACLE (AI CAR) ================= */
class Obstacle extends Car {
  constructor(lane, y, speed, color) {
    super(LANE_CENTERS[lane], y, 48, 86, color);
    this.lane = lane; this.speed = speed; this.passed = false;
  }
  update(dt, player) {
    this.y += (player.speed - this.speed) * dt; // relative motion
    if (this.flashTimer > 0) this.flashTimer -= dt;
    // Brake lights glow when player is close behind, same lane
    const distBehind = player.y - this.y;
    this.brakeGlow = (distBehind > -20 && distBehind < 200 && this.lane === player.lane);
  }
}

/* ================= GAME ================= */
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.container = document.getElementById('game-container');
    this.el = {
      hud: document.getElementById('hud'), hudScore: document.getElementById('hudScore'),
      hudHighScore: document.getElementById('hudHighScore'), hudLives: document.getElementById('hudLives'),
      hudDistance: document.getElementById('hudDistance'), hudTime: document.getElementById('hudTime'),
      hudPassed: document.getElementById('hudPassed'), fps: document.getElementById('fpsCounter'),
      start: document.getElementById('startScreen'), pause: document.getElementById('pauseScreen'),
      gameOver: document.getElementById('gameOverScreen'), muteBtn: document.getElementById('muteBtn'),
      badge: document.getElementById('difficultyBadge'),
      finalScore: document.getElementById('finalScore'), finalDistance: document.getElementById('finalDistance'),
      finalCars: document.getElementById('finalCars'), finalTime: document.getElementById('finalTime'),
      finalHighScore: document.getElementById('finalHighScore'), newRecord: document.getElementById('newRecord'),
      startHigh: document.getElementById('startHighScore')
    };
    this.state = 'start'; // start | playing | paused | gameover
    this.difficulty = 'normal';
    this.keys = {};
    this.player = new PlayerCar();
    this.obstacles = []; this.particles = []; this.trees = [];
    this.roadOffset = 0; this.distance = 0; this.score = 0;
    this.carsPassed = 0; this.elapsed = 0; this.survivalTimer = 0;
    this.spawnTimer = 1.2; this.treeTimer = 0.4;
    this.highScore = parseInt(localStorage.getItem('neonRacerHighScore') || '0', 10);
    this.muted = false; this.showFPS = false;
    this.lastTime = performance.now(); this.fpsFrames = 0; this.fpsTimer = 0; this.fps = 60;
    this.audioCtx = null; this.engineOsc = null; this.engineGain = null; this.masterGain = null;
    this.el.startHigh.textContent = this.highScore;
    this.el.hudHighScore.textContent = this.highScore;
    this.bindEvents();
    this.spawnInitialTrees();
    requestAnimationFrame(t => this.loop(t));
  }

  /* ---------- Setup ---------- */
  spawnInitialTrees() {
    for (let i=0;i<10;i++) this.trees.push(this.makeTree(Math.random()*CANVAS_HEIGHT));
  }
  makeTree(y) {
    const left = Math.random() < 0.5;
    return { x: left ? 25 + Math.random()*140 : 635 + Math.random()*140, y, size: 22 + Math.random()*16 };
  }
  bindEvents() {
    window.addEventListener('keydown', e => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      this.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (this.state === 'start' || this.state === 'gameover') this.startGame();
        else if (this.state === 'paused') this.resumeGame();
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (this.state === 'playing') this.pauseGame();
        else if (this.state === 'paused') this.resumeGame();
      }
      if (e.code === 'KeyF') { this.showFPS = !this.showFPS; this.el.fps.classList.toggle('hidden', !this.showFPS); }
      if (e.code === 'KeyM') this.toggleMute();
      if (this.state === 'playing' && (e.code === 'ArrowLeft' || e.code === 'KeyA')) this.player.tryChangeLane(-1, this);
      if (this.state === 'playing' && (e.code === 'ArrowRight' || e.code === 'KeyD')) this.player.tryChangeLane(1, this);
    });
    window.addEventListener('keyup', e => this.keys[e.code] = false);
    window.addEventListener('blur', () => { if (this.state==='playing') this.pauseGame(); });

    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.difficulty-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active'); this.difficulty = btn.dataset.difficulty;
        this.initAudio();
      });
    });
    document.getElementById('startBtn').addEventListener('click', () => this.startGame());
    document.getElementById('resumeBtn').addEventListener('click', () => this.resumeGame());
    document.getElementById('restartBtn').addEventListener('click', () => this.startGame());
    document.getElementById('quitBtn').addEventListener('click', () => this.quitToMenu());
    document.getElementById('tryAgainBtn').addEventListener('click', () => this.startGame());
    document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGame());
    this.el.muteBtn.addEventListener('click', () => this.toggleMute());
    this.el.start.addEventListener('click', e => { if (this.state==='start' && e.target===this.el.start) this.startGame(); });

    // Touch controls
    const bindHold = (id, key) => {
      const el = document.getElementById(id);
      const on = e => { e.preventDefault(); this.initAudio(); this.keys[key]=true; };
      const off = e => { e.preventDefault(); this.keys[key]=false; };
      el.addEventListener('touchstart', on, {passive:false});
      el.addEventListener('touchend', off, {passive:false});
      el.addEventListener('mousedown', on); el.addEventListener('mouseup', off); el.addEventListener('mouseleave', off);
    };
    bindHold('btnUp','touchUp'); bindHold('btnDown','touchDown');
    const bindLane = (id, dir) => {
      const el = document.getElementById(id);
      const act = e => { e.preventDefault(); this.initAudio(); if (this.state==='playing') this.player.tryChangeLane(dir, this); };
      el.addEventListener('touchstart', act, {passive:false});
      el.addEventListener('mousedown', act);
    };
    bindLane('btnLeft', -1); bindLane('btnRight', 1);
  }

  /* ---------- Audio (Web Audio API, synthesized) ---------- */
  initAudio() {
    if (this.audioCtx) { if (this.audioCtx.state==='suspended') this.audioCtx.resume(); return; }
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.audioCtx.destination);
      // Engine hum
      this.engineOsc = this.audioCtx.createOscillator();
      this.engineOsc.type = 'sawtooth'; this.engineOsc.frequency.value = 55;
      const filter = this.audioCtx.createBiquadFilter();
      filter.type='lowpass'; filter.frequency.value=420;
      this.engineGain = this.audioCtx.createGain(); this.engineGain.gain.value = 0;
      this.engineOsc.connect(filter); filter.connect(this.engineGain); this.engineGain.connect(this.masterGain);
      this.engineOsc.start();
    } catch(e) { /* audio unavailable */ }
  }
  updateEngine() {
    if (!this.engineOsc || !this.engineGain) return;
    const t = this.audioCtx.currentTime;
    if (this.state !== 'playing') { this.engineGain.gain.setTargetAtTime(0, t, 0.1); return; }
    const ratio = this.player.speed / Math.max(1, this.player.maxSpeed);
    this.engineOsc.frequency.setTargetAtTime(50 + ratio*190, t, 0.08);
    this.engineGain.gain.setTargetAtTime(0.025 + ratio*0.045, t, 0.08);
  }
  playDing() {
    if (!this.audioCtx || this.muted) return;
    const t=this.audioCtx.currentTime;
    [880,1320].forEach((f,i)=>{
      const o=this.audioCtx.createOscillator(), g=this.audioCtx.createGain();
      o.type='sine'; o.frequency.value=f;
      g.gain.setValueAtTime(0.12, t+i*0.07); g.gain.exponentialRampToValueAtTime(0.001, t+i*0.07+0.22);
      o.connect(g); g.connect(this.masterGain); o.start(t+i*0.07); o.stop(t+i*0.07+0.25);
    });
  }
  playScreech() {
    if (!this.audioCtx || this.muted) return;
    const dur=0.25, buf=this.audioCtx.createBuffer(1, this.audioCtx.sampleRate*dur, this.audioCtx.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const src=this.audioCtx.createBufferSource(); src.buffer=buf;
    const bp=this.audioCtx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1100; bp.Q.value=6;
    const g=this.audioCtx.createGain(); g.gain.setValueAtTime(0.07, this.audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime+dur);
    src.connect(bp); bp.connect(g); g.connect(this.masterGain); src.start();
  }
  playCrash() {
    if (!this.audioCtx || this.muted) return;
    const dur=0.4, buf=this.audioCtx.createBuffer(1, this.audioCtx.sampleRate*dur, this.audioCtx.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
    const src=this.audioCtx.createBufferSource(); src.buffer=buf;
    const g=this.audioCtx.createGain(); g.gain.value=0.35;
    src.connect(g); g.connect(this.masterGain); src.start();
    const o=this.audioCtx.createOscillator(), og=this.audioCtx.createGain();
    o.type='sine'; o.frequency.setValueAtTime(90, this.audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(35, this.audioCtx.currentTime+0.3);
    og.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
    og.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime+0.35);
    o.connect(og); og.connect(this.masterGain); o.start(); o.stop(this.audioCtx.currentTime+0.4);
  }
  toggleMute() {
    this.muted = !this.muted;
    this.el.muteBtn.textContent = this.muted ? '🔇' : '🔊';
    if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : 1;
  }

  /* ---------- State ---------- */
  startGame() {
    this.initAudio();
    this.player = new PlayerCar();
    this.player.maxSpeed = DIFFICULTIES[this.difficulty].maxSpeed;
    this.obstacles=[]; this.particles=[]; this.distance=0; this.score=0;
    this.carsPassed=0; this.elapsed=0; this.survivalTimer=0; this.spawnTimer=1.0; this.roadOffset=0;
    this.state='playing';
    this.el.start.classList.add('hidden'); this.el.gameOver.classList.add('hidden'); this.el.pause.classList.add('hidden');
    this.el.hud.classList.remove('hidden'); this.el.badge.classList.remove('hidden');
    this.el.badge.textContent = DIFFICULTIES[this.difficulty].label;
    this.updateHUD();
  }
  pauseGame() { if(this.state!=='playing') return; this.state='paused'; this.el.pause.classList.remove('hidden'); }
  resumeGame() { if(this.state!=='paused') return; this.state='playing'; this.el.pause.classList.add('hidden'); this.initAudio(); }
  quitToMenu() {
    this.state='start'; this.el.pause.classList.add('hidden'); this.el.gameOver.classList.add('hidden');
    this.el.start.classList.remove('hidden'); this.el.hud.classList.add('hidden'); this.el.badge.classList.add('hidden');
    this.player = new PlayerCar(); this.obstacles=[]; this.particles=[];
    this.el.startHigh.textContent = this.highScore;
  }
  gameOver() {
    this.state='gameover';
    const isRecord = this.score > this.highScore;
    if (isRecord) { this.highScore=this.score; localStorage.setItem('neonRacerHighScore', String(this.highScore)); }
    this.el.finalScore.textContent=this.score;
    this.el.finalDistance.textContent=Math.floor(this.distance)+' m';
    this.el.finalCars.textContent=this.carsPassed;
    this.el.finalTime.textContent=this.formatTime(this.elapsed);
    this.el.finalHighScore.textContent=this.highScore;
    this.el.newRecord.classList.toggle('hidden', !isRecord);
    this.el.hudHighScore.textContent=this.highScore;
    this.el.gameOver.classList.remove('hidden');
  }
  formatTime(s){ const m=Math.floor(s/60), sec=Math.floor(s%60); return `${m}:${String(sec).padStart(2,'0')}`; }

  /* ---------- Spawning ---------- */
  get difficultyLevel(){ return Math.min(MAX_DIFFICULTY_LEVEL, Math.floor(this.distance/500)); }
  spawnObstacle() {
    const cfg=DIFFICULTIES[this.difficulty];
    // Avoid spawning two cars in same lane near top
    const occupied = new Set(this.obstacles.filter(o=>o.y<160).map(o=>o.lane));
    const free = [0,1,2].filter(l=>!occupied.has(l));
    if (!free.length) return;
    const lane = free[Math.floor(Math.random()*free.length)];
    const speed = cfg.aiMin + Math.random()*(cfg.aiMax-cfg.aiMin);
    const color = AI_COLORS[Math.floor(Math.random()*AI_COLORS.length)];
    this.obstacles.push(new Obstacle(lane, -110, speed, color));
  }
  spawnWindParticles(x,y){
    for(let i=0;i<8;i++) this.particles.push(new Particle(
      x + (Math.random()<0.5?-28:28), y + (Math.random()-0.5)*60,
      { vx:(Math.random()-0.5)*60, vy:120+Math.random()*80, life:0.35+Math.random()*0.25, size:2+Math.random()*2, color:'#ffffff', type:'wind' }));
  }
  spawnExplosion(x,y){
    const colors=['#ff6600','#ff3300','#ffaa00','#ff2222','#ffcc33'];
    const count=12+Math.floor(Math.random()*4); // 12-15
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2, sp=80+Math.random()*220;
      this.particles.push(new Particle(x,y,{ vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-60,
        life:0.5+Math.random()*0.5, size:4+Math.random()*5, color:colors[i%colors.length], type:'explosion', gravity:180 }));
    }
  }

  /* ---------- Update ---------- */
  loop(now) {
    let dt=(now-this.lastTime)/1000; this.lastTime=now;
    dt=Math.min(dt,0.05); // frame-rate independent, capped
    this.fpsFrames++; this.fpsTimer+=dt;
    if(this.fpsTimer>=0.5){ this.fps=Math.round(this.fpsFrames/this.fpsTimer); this.fpsFrames=0; this.fpsTimer=0;
      if(this.showFPS) this.el.fps.textContent=`FPS: ${this.fps}`; }

    if(this.state==='playing') this.update(dt);
    else if(this.state==='start'){ this.roadOffset+=160*dt; this.updateTrees(160*dt); this.updateParticles(dt); }
    else if(this.state==='gameover'){ this.updateParticles(dt); this.roadOffset+=40*dt; }

    this.updateEngine();
    this.render();
    requestAnimationFrame(t=>this.loop(t));
  }

  update(dt) {
    this.elapsed+=dt;
    const level=this.difficultyLevel;
    const cfg=DIFFICULTIES[this.difficulty];
    this.player.maxSpeed = cfg.maxSpeed + level*15; // progressive speed, capped by level 6

    this.player.update(dt, this.keys, this);
    this.roadOffset += this.player.speed*dt;
    this.distance += this.player.speed*dt*0.05; // px -> meters

    // Survival scoring: +10 / second
    this.survivalTimer+=dt;
    while(this.survivalTimer>=1){ this.survivalTimer-=1; this.score+=10; }

    // Spawning - more frequent with difficulty
    this.spawnTimer-=dt;
    if(this.spawnTimer<=0){
      this.spawnObstacle();
      const mult=Math.max(0.5, 1-level*0.08);
      this.spawnTimer=(cfg.spawnMin+Math.random()*(cfg.spawnMax-cfg.spawnMin))*mult;
    }
    this.updateTrees(this.player.speed*dt);

    // Obstacles + passing + collisions
    for(let i=this.obstacles.length-1;i>=0;i--){
      const o=this.obstacles[i]; o.update(dt, this.player);
      if(!o.passed && o.top > this.player.bottom){
        o.passed=true; this.score+=50; this.carsPassed++; this.playDing();
        if(Math.abs(o.x-this.player.x)<85) this.spawnWindParticles(this.player.x, this.player.y);
      }
      if(this.rectsCollide(this.player, o, 10) && this.player.invincibleTimer<=0){
        this.handleCollision(o); this.obstacles.splice(i,1); continue;
      }
      if(o.y>CANVAS_HEIGHT+130 || o.y<-220) this.obstacles.splice(i,1);
    }
    this.updateParticles(dt);
    this.updateHUD();
  }
  updateTrees(scrollPx){
    this.treeTimer-=0.016;
    this.trees.forEach(t=>t.y+=scrollPx);
    this.trees=this.trees.filter(t=>t.y<CANVAS_HEIGHT+50);
    if(this.trees.length<9 && this.treeTimer<=0){ this.trees.push(this.makeTree(-40)); this.treeTimer=0.3+Math.random()*0.4; }
  }
  updateParticles(dt){ this.particles.forEach(p=>p.update(dt)); this.particles=this.particles.filter(p=>!p.dead); }

  rectsCollide(a,b,tolerance=10){
    return a.left+tolerance < b.right-tolerance && a.right-tolerance > b.left+tolerance &&
           a.top+tolerance < b.bottom-tolerance && a.bottom-tolerance > b.top+tolerance;
  }
  handleCollision(obstacle){
    this.player.lives--; this.player.flashTimer=0.35; this.player.invincibleTimer=2;
    this.player.speed*=0.4;
    this.spawnExplosion(this.player.x, this.player.y);
    this.playCrash();
    this.container.classList.remove('shake'); void this.container.offsetWidth; // restart animation
    this.container.classList.add('shake');
    setTimeout(()=>this.container.classList.remove('shake'),450);
    if(this.player.lives<=0) this.gameOver();
  }
  updateHUD(){
    this.el.hudScore.textContent=this.score;
    this.el.hudHighScore.textContent=Math.max(this.highScore,this.score);
    this.el.hudDistance.textContent=Math.floor(this.distance);
    this.el.hudTime.textContent=this.formatTime(this.elapsed);
    this.el.hudPassed.textContent=this.carsPassed;
    this.el.hudLives.textContent='❤️'.repeat(Math.max(0,this.player.lives))+'🖤'.repeat(Math.max(0,3-this.player.lives));
  }

  /* ---------- Render ---------- */
  render(){
    const ctx=this.ctx;
    ctx.clearRect(0,0,CANVAS_WIDTH,CANVAS_HEIGHT);
    this.drawGrass(ctx); this.drawRoad(ctx); this.drawTrees(ctx);
    this.obstacles.forEach(o=>o.draw(ctx));
    if(this.state!=='start' || true) this.drawPlayer(ctx);
    this.particles.forEach(p=>p.draw(ctx));
    if(this.state==='playing'||this.state==='paused'||this.state==='gameover'){
      this.drawSpeedometer(ctx); this.drawDistanceCanvas(ctx);
    }
  }
  drawPlayer(ctx){
    ctx.save();
    if(this.player.invincibleTimer>0) ctx.globalAlpha=0.5; // ghost mode
    this.player.draw(ctx);
    ctx.restore();
    if(this.player.invincibleTimer>0 && this.state==='playing'){
      ctx.fillStyle='#00ffff'; ctx.font='bold 13px Orbitron, monospace'; ctx.textAlign='center';
      ctx.fillText('GHOST MODE', this.player.x, this.player.y+this.player.h/2+22);
    }
  }
  drawGrass(ctx){
    ctx.fillStyle='#14532d'; ctx.fillRect(0,0,ROAD_LEFT,CANVAS_HEIGHT);
    ctx.fillStyle='#14532d'; ctx.fillRect(ROAD_LEFT+ROAD_WIDTH,0,ROAD_LEFT,CANVAS_HEIGHT);
    // scrolling grass dots
    ctx.fillStyle='rgba(34,197,94,.5)';
    const off=this.roadOffset%60;
    for(let y=-60+off;y<CANVAS_HEIGHT;y+=60){
      ctx.fillRect(30,y,6,6); ctx.fillRect(ROAD_LEFT+ROAD_WIDTH+40,y+30,6,6);
      ctx.fillRect(120,y+20,5,5); ctx.fillRect(ROAD_LEFT+ROAD_WIDTH+110,y+10,5,5);
    }
  }
  drawRoad(ctx){
    ctx.fillStyle='#23233a'; ctx.fillRect(ROAD_LEFT,0,ROAD_WIDTH,CANVAS_HEIGHT);
    // Edge lines - cyan glow
    ctx.save(); ctx.shadowColor='#00ffff'; ctx.shadowBlur=12; ctx.strokeStyle='#00ffff'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(ROAD_LEFT,0); ctx.lineTo(ROAD_LEFT,CANVAS_HEIGHT); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ROAD_LEFT+ROAD_WIDTH,0); ctx.lineTo(ROAD_LEFT+ROAD_WIDTH,CANVAS_HEIGHT); ctx.stroke();
    ctx.restore();
    // Dashed lane markings - cyan, scrolling
    ctx.save(); ctx.shadowColor='#00ffff'; ctx.shadowBlur=8; ctx.fillStyle='#00ffff';
    const dashH=42, gap=28, period=dashH+gap, off=this.roadOffset%period;
    [ROAD_LEFT+LANE_WIDTH, ROAD_LEFT+LANE_WIDTH*2].forEach(x=>{
      for(let y=-period+off;y<CANVAS_HEIGHT;y+=period) ctx.fillRect(x-3, y, 6, dashH);
    });
    ctx.restore();
  }
  drawTrees(ctx){
    this.trees.forEach(t=>{
      ctx.save(); ctx.translate(t.x,t.y);
      ctx.strokeStyle='#7a4a21'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,t.size); ctx.stroke();
      ctx.fillStyle='#22c55e'; ctx.shadowColor='#22c55e'; ctx.shadowBlur=8;
      ctx.beginPath(); ctx.moveTo(0,-t.size*1.4); ctx.lineTo(-t.size*0.7,0); ctx.lineTo(t.size*0.7,0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0,-t.size*0.9); ctx.lineTo(-t.size*0.55,t.size*0.5); ctx.lineTo(t.size*0.55,t.size*0.5); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  }
  drawSpeedometer(ctx){
    const cx=700, cy=522, r=56;
    ctx.save();
    ctx.fillStyle='rgba(15,15,35,.88)'; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#00ffff'; ctx.lineWidth=3; ctx.shadowColor='#00ffff'; ctx.shadowBlur=12; ctx.stroke(); ctx.shadowBlur=0;
    const kmh=Math.round(this.player.speed*0.37);
    const start=Math.PI*0.75, end=Math.PI*2.25;
    ctx.strokeStyle='#555'; ctx.lineWidth=2;
    for(let v=0;v<=260;v+=52){
      const a=start+(end-start)*(v/260);
      ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*(r-8), cy+Math.sin(a)*(r-8));
      ctx.lineTo(cx+Math.cos(a)*(r-16), cy+Math.sin(a)*(r-16)); ctx.stroke();
    }
    const needle=start+(end-start)*Math.min(1,kmh/260);
    ctx.strokeStyle='#ff00ff'; ctx.lineWidth=4; ctx.shadowColor='#ff00ff'; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(needle)*(r-14), cy+Math.sin(needle)*(r-14)); ctx.stroke();
    ctx.shadowBlur=0; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx,cy,6,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px Orbitron, monospace'; ctx.textAlign='center';
    ctx.fillText(String(kmh), cx, cy+34);
    ctx.font='10px Orbitron, monospace'; ctx.fillStyle='#00ffff'; ctx.fillText('km/h', cx, cy+48);
    ctx.restore();
  }
  drawDistanceCanvas(ctx){
    ctx.save(); ctx.textAlign='center';
    ctx.font='bold 20px Orbitron, monospace'; ctx.fillStyle='#fff';
    ctx.shadowColor='#00ffff'; ctx.shadowBlur=12;
    ctx.fillText(`DISTANCE: ${Math.floor(this.distance)} m`, CANVAS_WIDTH/2, 28);
    ctx.restore();
  }
}

new Game();
