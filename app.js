// ANURAG GAMING ZONE — app.js

/* ══════════════════════════════════════════
   APP STATE
══════════════════════════════════════════ */
const appState = {
    soundEnabled: true,
    totalPlays: 0,
    highScore: 0,
    currentGame: null,
    currentTheme: 'space',
    currentBg: 'aurora',
    activeFx: [],
    gameScores: { 1:0, 2:0, 3:0, 4:0 }
};

function loadAppData() {
    const saved = localStorage.getItem('anurag-gaming-data');
    if (saved) {
        const d = JSON.parse(saved);
        appState.totalPlays    = d.totalPlays    || 0;
        appState.highScore     = d.highScore     || 0;
        appState.gameScores    = d.gameScores    || {1:0,2:0,3:0,4:0};
        appState.soundEnabled  = d.soundEnabled  !== false;
        appState.currentTheme  = d.currentTheme  || 'space';
        appState.currentBg     = d.currentBg     || 'aurora';
        appState.activeFx      = d.activeFx      || [];
        updateStats();
        updateSoundIcon();
    }
}
function saveAppData() {
    localStorage.setItem('anurag-gaming-data', JSON.stringify({
        totalPlays:   appState.totalPlays,
        highScore:    appState.highScore,
        gameScores:   appState.gameScores,
        soundEnabled: appState.soundEnabled,
        currentTheme: appState.currentTheme,
        currentBg:    appState.currentBg,
        activeFx:     appState.activeFx,
    }));
}
function updateStats() {
    document.getElementById('totalPlays').textContent = appState.totalPlays;
    document.getElementById('highScore').textContent  = appState.highScore;
}

/* ══════════════════════════════════════════
   THEMES
══════════════════════════════════════════ */
const themes = {
    // original dark
    space:        { name:'🌌 Space',      dark:true,  from:'#0d1b2a', via:'#16213e', to:'#1b263b' },
    lava:         { name:'🔥 Lava',       dark:true,  from:'#0a0000', via:'#1a0500', to:'#2d0a00' },
    ocean:        { name:'🌊 Ocean',      dark:true,  from:'#001233', via:'#03045e', to:'#023e8a' },
    anime:        { name:'🌸 Anime',      dark:true,  from:'#1a001a', via:'#2d0030', to:'#3d0038' },
    cyberpunk:    { name:'⚡ Cyberpunk',  dark:true,  from:'#000005', via:'#05000f', to:'#0a001a' },
    sunset:       { name:'🌅 Sunset',     dark:true,  from:'#1a0000', via:'#2a0030', to:'#3a0050' },
    forest:       { name:'🌿 Forest',     dark:true,  from:'#000d00', via:'#001200', to:'#001f00' },
    // original light/pro
    light:        { name:'☀️ Light',      dark:false, from:'#e8f4fd', via:'#d0e4f0', to:'#dce8f4' },
    professional: { name:'💼 Pro',        dark:false, from:'#0a0e1a', via:'#0f1422', to:'#141b2d' },
    // NEW THEMES
    neon:         { name:'💜 Neon',       dark:true,  from:'#020010', via:'#080018', to:'#100020' },
    blood:        { name:'🩸 Blood',      dark:true,  from:'#0a0000', via:'#140000', to:'#200000' },
    galaxy:       { name:'🔮 Galaxy',     dark:true,  from:'#02001a', via:'#050020', to:'#0a0030' },
    toxic:        { name:'☢️ Toxic',      dark:true,  from:'#010800', via:'#001000', to:'#001500' },
};

const themeBeamColors = {
    space:        ['#f5576c','#f093fb','#4ecdc4','#7b61ff','#fff'],
    lava:         ['#ff4500','#ff8c00','#ffd700','#ff2200','#fff'],
    ocean:        ['#00b4d8','#48cae4','#90e0ef','#0077b6','#fff'],
    anime:        ['#ff6eb4','#ffa6d5','#c77dff','#ff9ff3','#fff'],
    cyberpunk:    ['#00ff41','#00d4ff','#ff007a','#fffb00','#fff'],
    sunset:       ['#ff6b00','#ff9f1c','#ffbf69','#e040fb','#fff'],
    forest:       ['#4caf50','#8bc34a','#cddc39','#00e676','#fff'],
    light:        ['#0077b6','#0096c7','#00b4d8','#48cae4','#fff'],
    professional: ['#5e81f4','#8b9af0','#a8b4f7','#3a5af0','#fff'],
    neon:         ['#ff00ff','#00ffff','#ffff00','#ff00aa','#fff'],
    blood:        ['#cc0000','#ff3333','#ff8888','#8b0000','#fff'],
    galaxy:       ['#9b59b6','#c39bd3','#e8daef','#6c3483','#fff'],
    toxic:        ['#39ff14','#7fff00','#adff2f','#00ff00','#fff'],
};

function applyTheme(name) {
    if (!themes[name]) name = 'space';
    appState.currentTheme = name;
    document.body.setAttribute('data-theme', name);
    saveAppData();
    startBackground(appState.currentBg);
    document.querySelectorAll('.theme-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.theme === name));
}

function buildThemePanel() {
    const dark  = document.getElementById('darkThemeGrid');
    const light = document.getElementById('lightThemeGrid');
    dark.innerHTML = ''; light.innerHTML = '';
    Object.entries(themes).forEach(([key, t]) => {
        const btn = document.createElement('button');
        btn.className = 'theme-btn' + (key === appState.currentTheme ? ' active' : '');
        btn.dataset.theme = key;
        btn.innerHTML = `<div class="theme-preview" style="background:linear-gradient(135deg,${t.from},${t.to})"></div><span>${t.name}</span>`;
        btn.onclick = () => { applyTheme(key); };
        (t.dark ? dark : light).appendChild(btn);
    });
}

function showThemePanel() { document.getElementById('themeOverlay').classList.add('open'); }
function hideThemePanel() { document.getElementById('themeOverlay').classList.remove('open'); }

/* ══════════════════════════════════════════
   BACKGROUND SYSTEM
══════════════════════════════════════════ */
const bgModes = {
    aurora:   { name:'Aurora',    icon:'🌌', desc:'Northern lights + waves' },
    hex:      { name:'HexGrid',   icon:'⬡',  desc:'Glowing hex grid' },
    circuit:  { name:'Circuit',   icon:'🔌', desc:'Circuit board traces' },
    nebula:   { name:'Nebula',    icon:'🔮', desc:'Deep space nebula' },
    rain:     { name:'Rain',      icon:'🌧️', desc:'Neon rain drops' },
    grid:     { name:'Grid',      icon:'▦',  desc:'Perspective grid' },
    void:     { name:'Void',      icon:'⚫', desc:'Pure dark depth' },
    particles:{ name:'Particles', icon:'✦',  desc:'Floating particles' },
    matrix:   { name:'Matrix',    icon:'👾', desc:'Digital matrix' },
};

function buildBgPanel() {
    const grid = document.getElementById('bgGrid');
    grid.innerHTML = '';
    Object.entries(bgModes).forEach(([key, m]) => {
        const btn = document.createElement('button');
        btn.className = 'bg-btn' + (key === appState.currentBg ? ' active' : '');
        btn.dataset.bg = key;
        btn.innerHTML = `<div class="btn-icon">${m.icon}</div><div class="btn-name">${m.name}</div>`;
        btn.onclick = () => {
            appState.currentBg = key;
            saveAppData();
            startBackground(key);
            document.querySelectorAll('.bg-btn').forEach(b => b.classList.toggle('active', b.dataset.bg === key));
        };
        grid.appendChild(btn);
    });
}

function showBgPanel() { document.getElementById('bgOverlay').classList.add('open'); }
function hideBgPanel() { document.getElementById('bgOverlay').classList.remove('open'); }

/* ══════════════════════════════════════════
   FX SYSTEM
══════════════════════════════════════════ */
const fxModes = {
    scanlines: { name:'Scanlines', icon:'📺', cls:'fx-scanlines' },
    crt:       { name:'CRT',       icon:'🖥️', cls:'fx-crt' },
    vignette:  { name:'Vignette',  icon:'🔍', cls:'fx-vignette' },
    glitch:    { name:'Glitch',    icon:'💥', cls:'fx-glitch' },
    rain:      { name:'Neon Rain', icon:'🌧️', cls:'fx-rain' },   // canvas-driven
    glow:      { name:'Neon Glow', icon:'✨', cls:'fx-glow' },   // body pulse
};

function buildFxPanel() {
    const grid = document.getElementById('fxGrid');
    grid.innerHTML = '';
    Object.entries(fxModes).forEach(([key, m]) => {
        const btn = document.createElement('button');
        const on = appState.activeFx.includes(key);
        btn.className = 'fx-btn' + (on ? ' toggled' : '');
        btn.dataset.fx = key;
        btn.innerHTML = `<div class="btn-icon">${m.icon}</div><div class="btn-name">${m.name}</div>`;
        btn.onclick = () => {
            const idx = appState.activeFx.indexOf(key);
            if (idx === -1) {
                appState.activeFx.push(key);
                btn.classList.add('toggled');
            } else {
                appState.activeFx.splice(idx, 1);
                btn.classList.remove('toggled');
            }
            applyAllFx();
            saveAppData();
        };
        grid.appendChild(btn);
    });
}

function applyAllFx() {
    // Remove all fx classes
    Object.values(fxModes).forEach(m => document.body.classList.remove(m.cls));
    // Add active ones
    appState.activeFx.forEach(key => {
        if (fxModes[key]) document.body.classList.add(fxModes[key].cls);
    });
    // Neon rain is canvas-driven
    const fxCvs = document.getElementById('fxCanvas');
    if (appState.activeFx.includes('rain')) {
        fxCvs.style.display = '';
        startRainFx();
    } else {
        fxCvs.style.display = 'none';
        stopRainFx();
    }
    // Neon glow pulses accent border
    if (appState.activeFx.includes('glow')) {
        document.body.style.animation = 'glowPulse 2s ease-in-out infinite';
    } else {
        document.body.style.animation = '';
    }
}

function showFxPanel() { document.getElementById('fxOverlay').classList.add('open'); }
function hideFxPanel() { document.getElementById('fxOverlay').classList.remove('open'); }

// Inject glow pulse keyframe once
(function(){
    const s = document.createElement('style');
    s.textContent = `@keyframes glowPulse { 0%,100%{box-shadow:inset 0 0 0 2px transparent} 50%{box-shadow:inset 0 0 0 2px var(--accent1)} }`;
    document.head.appendChild(s);
})();

/* ══════════════════════════════════════════
   NEON RAIN FX (canvas)
══════════════════════════════════════════ */
let _rainAnim = null;
let _rainDrops = [];

function startRainFx() {
    const cvs = document.getElementById('fxCanvas');
    const ctx = cvs.getContext('2d');
    const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const W = () => cvs.width, H = () => cvs.height;
    const cols = Math.floor(window.innerWidth / 18);
    _rainDrops = Array.from({length: cols}, () => Math.random() * -100);

    if (_rainAnim) cancelAnimationFrame(_rainAnim);
    function draw() {
        if (!appState.activeFx.includes('rain')) return;
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(0, 0, W(), H());
        const style = getComputedStyle(document.body);
        ctx.fillStyle = style.getPropertyValue('--accent1').trim() || '#00ff41';
        ctx.font = '14px monospace';
        _rainDrops.forEach((y, i) => {
            const char = String.fromCharCode(0x30A0 + Math.random() * 96);
            ctx.fillText(char, i * 18, y * 18);
            _rainDrops[i] = y > H() / 18 && Math.random() > 0.975 ? 0 : y + 0.5;
        });
        _rainAnim = requestAnimationFrame(draw);
    }
    draw();
}

function stopRainFx() {
    if (_rainAnim) { cancelAnimationFrame(_rainAnim); _rainAnim = null; }
    const cvs = document.getElementById('fxCanvas');
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, cvs.width, cvs.height);
}

/* ══════════════════════════════════════════
   BACKGROUND ENGINE
══════════════════════════════════════════ */
let _bgAnim = null;

function startBackground(mode) {
    if (_bgAnim) { cancelAnimationFrame(_bgAnim); _bgAnim = null; }

    // Clear particle layer
    document.getElementById('particleLayer').innerHTML = '';

    const cvs = document.getElementById('bgCanvas');
    const ctx = cvs.getContext('2d');
    const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
    resize();
    window.removeEventListener('resize', resize);
    window.addEventListener('resize', resize);

    const theme = appState.currentTheme;
    const beamColors = (themeBeamColors[theme] || themeBeamColors.space).slice(0, 4);

    switch(mode) {
        case 'aurora':   _bgAnim = _drawAurora(cvs, ctx, beamColors); break;
        case 'hex':      _bgAnim = _drawHexGrid(cvs, ctx, beamColors); break;
        case 'circuit':  _bgAnim = _drawCircuit(cvs, ctx, beamColors); break;
        case 'nebula':   _bgAnim = _drawNebula(cvs, ctx, beamColors); break;
        case 'rain':     _bgAnim = _drawBgRain(cvs, ctx, beamColors); break;
        case 'grid':     _bgAnim = _drawGrid(cvs, ctx, beamColors); break;
        case 'void':     _bgAnim = _drawVoid(cvs, ctx, beamColors); break;
        case 'particles':_bgAnim = _drawParticles(cvs, ctx, beamColors); break;
        case 'matrix':   _bgAnim = _drawMatrix(cvs, ctx, beamColors); break;
        default:         _bgAnim = _drawAurora(cvs, ctx, beamColors); break;
    }
}

/* ── AURORA ── */
function _drawAurora(cvs, ctx, colors) {
    const blobs = Array.from({length: 7}, (_, i) => ({
        bx: Math.random() * cvs.width, by: Math.random() * cvs.height,
        r: 200 + Math.random() * 320, color: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2, drift: 90 + Math.random() * 110,
        speed: 0.0003 + Math.random() * 0.0005
    }));

    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        const t = performance.now() * 0.001;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        blobs.forEach(b => {
            const x = b.bx + Math.sin(t * b.speed * 1100 + b.phase) * b.drift;
            const y = b.by + Math.cos(t * b.speed * 800 + b.phase * 1.4) * b.drift * 0.65;
            const alpha = 0.28;
            const hex = Math.round(alpha * 255).toString(16).padStart(2, '0');
            const grd = ctx.createRadialGradient(x, y, 0, x, y, b.r);
            grd.addColorStop(0, b.color + hex);
            grd.addColorStop(0.55, b.color + '12');
            grd.addColorStop(1, b.color + '00');
            ctx.fillStyle = grd;
            ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.fill();
        });

        // Wave band
        const bandY = H * 0.65;
        for (let w = 0; w < 3; w++) {
            ctx.beginPath(); ctx.moveTo(0, bandY);
            for (let x = 0; x <= W; x += 5) {
                const y = bandY
                    + Math.sin((x / W) * Math.PI * 4.5 + t * 0.5 + w * 1.3) * 45
                    + Math.sin((x / W) * Math.PI * 8 + t * 0.8 + w) * 22;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
            const wc = colors[w % colors.length];
            const wg = ctx.createLinearGradient(0, bandY - 60, 0, H);
            wg.addColorStop(0, wc + '18'); wg.addColorStop(1, wc + '00');
            ctx.fillStyle = wg; ctx.fill();
        }
        ctx.restore();
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── HEX GRID ── */
function _drawHexGrid(cvs, ctx, colors) {
    const HEX_R = 38;
    let phase = 0;
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        phase += 0.008;
        const rowH = HEX_R * 1.732;
        const cols = Math.ceil(W / (HEX_R * 3)) + 2;
        const rows = Math.ceil(H / rowH) + 2;
        for (let r = -1; r < rows; r++) {
            for (let c = -1; c < cols; c++) {
                const offsetX = r % 2 === 0 ? 0 : HEX_R * 1.5;
                const cx = c * HEX_R * 3 + offsetX;
                const cy = r * rowH;
                const dist = Math.sqrt((cx - W/2)**2 + (cy - H/2)**2);
                const pulseFactor = 0.5 + 0.5 * Math.sin(dist * 0.012 - phase);
                const colIdx = Math.floor((dist * 0.01 + phase) % colors.length);
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 3) * i;
                    const px = cx + HEX_R * 0.9 * Math.cos(angle);
                    const py = cy + HEX_R * 0.9 * Math.sin(angle);
                    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                }
                ctx.closePath();
                const a = Math.round(pulseFactor * 0.18 * 255).toString(16).padStart(2,'0');
                ctx.fillStyle = colors[colIdx % colors.length] + a;
                ctx.fill();
                const sa = Math.round(pulseFactor * 0.55 * 255).toString(16).padStart(2,'0');
                ctx.strokeStyle = colors[colIdx % colors.length] + sa;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── CIRCUIT BOARD ── */
function _drawCircuit(cvs, ctx, colors) {
    const traces = [];
    function makeTraces(W, H) {
        traces.length = 0;
        for (let i = 0; i < 28; i++) {
            const pts = [{x: Math.random()*W, y: Math.random()*H}];
            const segs = 4 + Math.floor(Math.random() * 5);
            for (let s = 0; s < segs; s++) {
                const last = pts[pts.length-1];
                const dir = Math.floor(Math.random()*4);
                const len = 40 + Math.random()*100;
                const dx = [len,0,-len,0][dir], dy = [0,len,0,-len][dir];
                pts.push({x: last.x+dx, y: last.y+dy});
            }
            traces.push({ pts, color: colors[i%colors.length], phase: Math.random()*Math.PI*2, dot: Math.random()>0.5 });
        }
    }
    makeTraces(cvs.width, cvs.height);
    window.addEventListener('resize', () => makeTraces(cvs.width, cvs.height));
    let t = 0;
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        t += 0.03;
        traces.forEach(tr => {
            const a = 0.12 + 0.10 * Math.sin(t + tr.phase);
            const ahex = Math.round(a*255).toString(16).padStart(2,'0');
            ctx.strokeStyle = tr.color + ahex;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            tr.pts.forEach((p, i) => i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y));
            ctx.stroke();
            // Nodes
            if (tr.dot) {
                const bright = 0.5 + 0.5*Math.sin(t*1.5 + tr.phase);
                const ba = Math.round(bright*255).toString(16).padStart(2,'0');
                tr.pts.forEach(p => {
                    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2);
                    ctx.fillStyle = tr.color + ba; ctx.fill();
                });
            }
        });
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── NEBULA ── */
function _drawNebula(cvs, ctx, colors) {
    const clouds = Array.from({length:12}, (_, i) => ({
        x: Math.random()*cvs.width, y: Math.random()*cvs.height,
        r: 120 + Math.random()*220, color: colors[i%colors.length],
        phase: Math.random()*Math.PI*2, speed: 0.0002+Math.random()*0.0004,
        drift: 30 + Math.random()*60
    }));
    // Stars
    const stars = Array.from({length:160}, ()=>({
        x:Math.random()*cvs.width, y:Math.random()*cvs.height,
        r:Math.random()<0.2?2:1, phase:Math.random()*Math.PI*2, speed:1+Math.random()*3
    }));
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        const t = performance.now() * 0.001;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        clouds.forEach(c => {
            const x = c.x + Math.sin(t * c.speed * 800 + c.phase) * c.drift;
            const y = c.y + Math.cos(t * c.speed * 600 + c.phase) * c.drift * 0.6;
            const a = 0.22 + 0.08 * Math.sin(t * 0.5 + c.phase);
            const hex = Math.round(a*255).toString(16).padStart(2,'0');
            const grd = ctx.createRadialGradient(x,y,0,x,y,c.r);
            grd.addColorStop(0, c.color+hex);
            grd.addColorStop(0.6, c.color+'0a');
            grd.addColorStop(1, c.color+'00');
            ctx.fillStyle = grd;
            ctx.beginPath(); ctx.arc(x,y,c.r,0,Math.PI*2); ctx.fill();
        });
        ctx.restore();
        stars.forEach(s => {
            const alpha = 0.3 + 0.7 * Math.abs(Math.sin(t * s.speed + s.phase));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── BG RAIN ── */
function _drawBgRain(cvs, ctx, colors) {
    const drops = Array.from({length: 80}, () => ({
        x: Math.random()*cvs.width, y: Math.random()*cvs.height,
        speed: 4 + Math.random()*8, len: 15+Math.random()*35,
        color: colors[Math.floor(Math.random()*colors.length)],
        a: 0.3+Math.random()*0.5
    }));
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        drops.forEach(d => {
            const a = Math.round(d.a*255).toString(16).padStart(2,'0');
            const grd = ctx.createLinearGradient(d.x, d.y, d.x-d.len*0.2, d.y-d.len);
            grd.addColorStop(0, d.color+a);
            grd.addColorStop(1, d.color+'00');
            ctx.strokeStyle = grd;
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 6; ctx.shadowColor = d.color;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - d.len*0.2, d.y - d.len);
            ctx.stroke();
            ctx.shadowBlur = 0;
            d.y += d.speed; d.x += 0.5;
            if (d.y > H + d.len) { d.y = -d.len; d.x = Math.random()*W; }
        });
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── PERSPECTIVE GRID ── */
function _drawGrid(cvs, ctx, colors) {
    let phase = 0;
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0, 0, W, H);
        phase += 0.012;
        const VP = { x: W/2, y: H*0.45 }; // vanishing point
        const LINES = 18;
        const c1 = colors[0], c2 = colors[1] || colors[0];

        // Vertical perspective lines
        for (let i = 0; i <= LINES; i++) {
            const t = i / LINES;
            const bx = W * t;
            const alpha = 0.08 + 0.12 * Math.abs(Math.sin(t * Math.PI));
            const ahex = Math.round(alpha * 255).toString(16).padStart(2, '0');
            ctx.strokeStyle = c1 + ahex;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(VP.x, VP.y);
            ctx.lineTo(bx, H);
            ctx.stroke();
        }
        // Horizontal perspective lines (scrolling)
        const HLINES = 16;
        for (let j = 0; j < HLINES; j++) {
            const raw = (j / HLINES + (phase * 0.05) % 1);
            const tg = raw % 1;
            const y = VP.y + (H - VP.y) * tg * tg; // perspective squish
            const alpha = 0.04 + 0.14 * tg;
            const ahex = Math.round(alpha * 255).toString(16).padStart(2, '0');
            ctx.strokeStyle = c2 + ahex;
            ctx.lineWidth = 0.8;
            const lerpX = (t) => VP.x + (W * t - VP.x) * Math.sqrt(tg);
            ctx.beginPath();
            ctx.moveTo(lerpX(0), y);
            ctx.lineTo(lerpX(1), y);
            ctx.stroke();
        }
        // Horizon glow
        const hgrd = ctx.createLinearGradient(0, VP.y - 6, 0, VP.y + 6);
        hgrd.addColorStop(0, c1+'00');
        hgrd.addColorStop(0.5, c1 + '44');
        hgrd.addColorStop(1, c1+'00');
        ctx.fillStyle = hgrd;
        ctx.fillRect(0, VP.y - 6, W, 12);

        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── VOID ── */
function _drawVoid(cvs, ctx, colors) {
    // Just a few very subtle pulsing orbs in the dark
    const orbs = Array.from({length: 4}, (_, i) => ({
        x: cvs.width * (0.15 + i * 0.25), y: cvs.height * (0.2 + (i%2)*0.5),
        r: 200 + i*80, color: colors[i%colors.length], phase: i
    }));
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0,0,W,H);
        const t = performance.now() * 0.001;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        orbs.forEach(o => {
            const a = 0.06 + 0.04 * Math.sin(t * 0.4 + o.phase);
            const hex = Math.round(a*255).toString(16).padStart(2,'0');
            const grd = ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);
            grd.addColorStop(0, o.color+hex);
            grd.addColorStop(1, o.color+'00');
            ctx.fillStyle = grd;
            ctx.beginPath(); ctx.arc(o.x,o.y,o.r,0,Math.PI*2); ctx.fill();
        });
        ctx.restore();
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── FLOATING PARTICLES ── */
function _drawParticles(cvs, ctx, colors) {
    const pts = Array.from({length:120}, () => ({
        x: Math.random()*cvs.width, y: Math.random()*cvs.height,
        vx: (Math.random()-0.5)*0.6, vy: (Math.random()-0.5)*0.6,
        r: 1 + Math.random()*3, color: colors[Math.floor(Math.random()*colors.length)],
        phase: Math.random()*Math.PI*2
    }));
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.clearRect(0,0,W,H);
        const t = performance.now() * 0.001;
        pts.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if(p.x<0)p.x=W; if(p.x>W)p.x=0;
            if(p.y<0)p.y=H; if(p.y>H)p.y=0;
            const alpha = 0.4 + 0.6*Math.abs(Math.sin(t+p.phase));
            ctx.globalAlpha = alpha;
            ctx.shadowBlur = 8; ctx.shadowColor = p.color;
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
        });
        // Draw connections
        ctx.shadowBlur = 0;
        pts.forEach((p, i) => {
            pts.slice(i+1).forEach(q => {
                const d = Math.sqrt((p.x-q.x)**2+(p.y-q.y)**2);
                if (d < 80) {
                    ctx.globalAlpha = (1-d/80)*0.12;
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = 0.7;
                    ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
                }
            });
        });
        ctx.globalAlpha = 1;
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}

/* ── MATRIX ── */
function _drawMatrix(cvs, ctx, colors) {
    const FONT_SIZE = 14;
    const cols = Math.floor(cvs.width / FONT_SIZE);
    const drops = Array.from({length:cols}, () => Math.random() * -50);
    function draw() {
        const W = cvs.width, H = cvs.height;
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        ctx.fillRect(0,0,W,H);
        ctx.font = FONT_SIZE + 'px monospace';
        ctx.fillStyle = colors[0] || '#00ff41';
        drops.forEach((y, i) => {
            const char = String.fromCharCode(0x30A0 + Math.floor(Math.random()*96));
            ctx.fillText(char, i*FONT_SIZE, y*FONT_SIZE);
            if (y*FONT_SIZE > H && Math.random() > 0.975) drops[i] = 0;
            else drops[i]++;
        });
        return requestAnimationFrame(draw);
    }
    return requestAnimationFrame(draw);
}


/* ══════════════════════════════════════════
   STATS PANEL
══════════════════════════════════════════ */
function showStatsPanel() {
    const content = document.getElementById('statsContent');
    content.innerHTML = `
        <div class="stat-row"><span class="stat-row-label">🕹️ Total Plays</span><span class="stat-row-val">${appState.totalPlays}</span></div>
        <div class="stat-row"><span class="stat-row-label">🏆 Overall Best</span><span class="stat-row-val">${appState.highScore}</span></div>
        <div class="stats-divider"></div>
        <div class="stat-row"><span class="stat-row-label">🎈 Bubble Pop</span><span class="stat-row-val">${appState.gameScores[1]}</span></div>
        <div class="stat-row"><span class="stat-row-label">🏎️ Pixel Racer</span><span class="stat-row-val">${appState.gameScores[2]}</span></div>
        <div class="stat-row"><span class="stat-row-label">🥷 Ninja Runner</span><span class="stat-row-val">${appState.gameScores[3]}</span></div>
        <div class="stat-row"><span class="stat-row-label">🎯 Pinball</span><span class="stat-row-val">${appState.gameScores[4]}</span></div>`;
    document.getElementById('statsOverlay').classList.add('open');
}
function hideStatsPanel() { document.getElementById('statsOverlay').classList.remove('open'); }

function scrollToGames() { document.getElementById('games').scrollIntoView({ behavior: 'smooth' }); }

/* ══════════════════════════════════════════
   AUDIO
══════════════════════════════════════════ */
let audioContext;
function getAudioCtx() {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    return audioContext;
}
function playSound(type) {
    if (!appState.soundEnabled) return;
    try {
        const ctx = getAudioCtx(), osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        const t = ctx.currentTime;
        switch(type) {
            case 'pop':osc.frequency.setValueAtTime(800,t);osc.frequency.exponentialRampToValueAtTime(200,t+0.1);gain.gain.setValueAtTime(0.3,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.1);osc.start(t);osc.stop(t+0.1);break;
            case 'coin':osc.frequency.setValueAtTime(988,t);osc.frequency.setValueAtTime(1319,t+0.1);gain.gain.setValueAtTime(0.3,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.2);osc.start(t);osc.stop(t+0.2);break;
            case 'crash':osc.type='sawtooth';osc.frequency.setValueAtTime(100,t);osc.frequency.exponentialRampToValueAtTime(50,t+0.5);gain.gain.setValueAtTime(0.5,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.5);osc.start(t);osc.stop(t+0.5);break;
            case 'jump':osc.frequency.setValueAtTime(200,t);osc.frequency.exponentialRampToValueAtTime(600,t+0.15);gain.gain.setValueAtTime(0.3,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.15);osc.start(t);osc.stop(t+0.15);break;
            case 'bumper':osc.frequency.setValueAtTime(440,t);osc.frequency.exponentialRampToValueAtTime(880,t+0.12);gain.gain.setValueAtTime(0.4,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.18);osc.start(t);osc.stop(t+0.18);break;
            case 'flipper':osc.type='square';osc.frequency.setValueAtTime(160,t);osc.frequency.exponentialRampToValueAtTime(100,t+0.1);gain.gain.setValueAtTime(0.25,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.1);osc.start(t);osc.stop(t+0.1);break;
            case 'launch':osc.frequency.setValueAtTime(80,t);osc.frequency.exponentialRampToValueAtTime(500,t+0.25);gain.gain.setValueAtTime(0.5,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.25);osc.start(t);osc.stop(t+0.25);break;
            case 'loselife':osc.frequency.setValueAtTime(440,t);osc.frequency.exponentialRampToValueAtTime(80,t+0.4);gain.gain.setValueAtTime(0.45,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.4);osc.start(t);osc.stop(t+0.4);break;
            case 'start':osc.frequency.setValueAtTime(523,t);osc.frequency.setValueAtTime(659,t+0.12);osc.frequency.setValueAtTime(784,t+0.24);gain.gain.setValueAtTime(0.3,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.35);osc.start(t);osc.stop(t+0.35);break;
            case 'gameover':osc.frequency.setValueAtTime(330,t);osc.frequency.setValueAtTime(262,t+0.2);osc.frequency.setValueAtTime(196,t+0.4);gain.gain.setValueAtTime(0.45,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.65);osc.start(t);osc.stop(t+0.65);break;
            case 'highscore':for(let i=0;i<3;i++){setTimeout(()=>{const o2=getAudioCtx().createOscillator(),g2=getAudioCtx().createGain();o2.connect(g2);g2.connect(getAudioCtx().destination);o2.frequency.value=523+i*131;g2.gain.setValueAtTime(0.3,getAudioCtx().currentTime);g2.gain.exponentialRampToValueAtTime(0.01,getAudioCtx().currentTime+0.2);o2.start(getAudioCtx().currentTime);o2.stop(getAudioCtx().currentTime+0.2);},i*100);}break;
            default:osc.frequency.value=440;gain.gain.setValueAtTime(0.3,t);gain.gain.exponentialRampToValueAtTime(0.01,t+0.1);osc.start(t);osc.stop(t+0.1);
        }
    } catch(e) {}
}
function updateSoundIcon() {
    const on=document.getElementById('soundIconOn'), off=document.getElementById('soundIconOff');
    if(on&&off){on.style.display=appState.soundEnabled?'':'none';off.style.display=appState.soundEnabled?'none':'';}
}

/* ══════════════════════════════════════════
   GAMES DATA
══════════════════════════════════════════ */
const gameSVGs = {
    1: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <radialGradient id="b1" cx="50%" cy="50%"><stop offset="0%" stop-color="#b388ff"/><stop offset="100%" stop-color="#7c4dff"/></radialGradient>
    <radialGradient id="b2" cx="50%" cy="50%"><stop offset="0%" stop-color="#80d8ff"/><stop offset="100%" stop-color="#0091ea"/></radialGradient>
    <radialGradient id="b3" cx="50%" cy="50%"><stop offset="0%" stop-color="#f48fb1"/><stop offset="100%" stop-color="#e91e63"/></radialGradient>
    <radialGradient id="b4" cx="50%" cy="50%"><stop offset="0%" stop-color="#a5d6a7"/><stop offset="100%" stop-color="#2e7d32"/></radialGradient>
    <radialGradient id="b5" cx="50%" cy="50%"><stop offset="0%" stop-color="#ffe082"/><stop offset="100%" stop-color="#ff8f00"/></radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <!-- burst lines -->
  <g opacity="0.25" stroke="#fff" stroke-width="1.5">
    <line x1="100" y1="80" x2="30" y2="20"/><line x1="100" y1="80" x2="170" y2="15"/>
    <line x1="100" y1="80" x2="185" y2="80"/><line x1="100" y1="80" x2="170" y2="145"/>
    <line x1="100" y1="80" x2="20" y2="145"/><line x1="100" y1="80" x2="15" y2="80"/>
  </g>
  <!-- Bubbles -->
  <circle cx="100" cy="80" r="34" fill="url(#b1)" filter="url(#glow)" opacity="0.95"/>
  <circle cx="100" cy="80" r="34" fill="none" stroke="#e0d0ff" stroke-width="1.5" opacity="0.5"/>
  <ellipse cx="89" cy="68" rx="8" ry="5" fill="rgba(255,255,255,0.35)" transform="rotate(-30 89 68)"/>
  <circle cx="55" cy="40" r="20" fill="url(#b2)" filter="url(#glow)" opacity="0.9"/>
  <ellipse cx="48" cy="34" rx="5" ry="3" fill="rgba(255,255,255,0.38)" transform="rotate(-30 48 34)"/>
  <circle cx="148" cy="38" r="16" fill="url(#b3)" filter="url(#glow)" opacity="0.9"/>
  <ellipse cx="141" cy="33" rx="4" ry="2.5" fill="rgba(255,255,255,0.35)" transform="rotate(-30 141 33)"/>
  <circle cx="44" cy="115" r="14" fill="url(#b5)" filter="url(#glow)" opacity="0.9"/>
  <ellipse cx="38" cy="109" rx="3.5" ry="2" fill="rgba(255,255,255,0.38)" transform="rotate(-30 38 109)"/>
  <circle cx="158" cy="118" r="18" fill="url(#b4)" filter="url(#glow)" opacity="0.9"/>
  <ellipse cx="151" cy="112" rx="4.5" ry="3" fill="rgba(255,255,255,0.35)" transform="rotate(-30 151 112)"/>
  <!-- pop sparkles -->
  <g fill="#fff" opacity="0.7">
    <polygon points="100,42 102,48 108,48 103,52 105,58 100,54 95,58 97,52 92,48 98,48" transform="scale(0.6) translate(67,-10)"/>
  </g>
  <!-- score text -->
  <text x="100" y="155" text-anchor="middle" font-family="'Orbitron',monospace" font-size="9" fill="rgba(255,255,255,0.6)" letter-spacing="2">BUBBLE POP</text>
</svg>`,

    2: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <linearGradient id="road" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#1a1a2e"/><stop offset="100%" stop-color="#16213e"/></linearGradient>
    <linearGradient id="carbody" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ff6b35"/><stop offset="100%" stop-color="#cc2200"/></linearGradient>
    <linearGradient id="speed" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#ff6b35" stop-opacity="0"/><stop offset="100%" stop-color="#ff6b35" stop-opacity="0.6"/></linearGradient>
    <filter id="carglow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <!-- road -->
  <rect x="0" y="100" width="200" height="60" fill="url(#road)"/>
  <!-- road markings -->
  <rect x="10" y="128" width="35" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
  <rect x="60" y="128" width="35" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
  <rect x="115" y="128" width="35" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
  <rect x="162" y="128" width="35" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
  <!-- speed lines -->
  <line x1="5" y1="85" x2="60" y2="85" stroke="url(#speed)" stroke-width="2" opacity="0.8"/>
  <line x1="5" y1="95" x2="50" y2="95" stroke="url(#speed)" stroke-width="1.5" opacity="0.6"/>
  <line x1="5" y1="75" x2="45" y2="75" stroke="url(#speed)" stroke-width="1.5" opacity="0.5"/>
  <line x1="5" y1="108" x2="55" y2="108" stroke="url(#speed)" stroke-width="1" opacity="0.4"/>
  <!-- car shadow -->
  <ellipse cx="105" cy="108" rx="45" ry="6" fill="rgba(0,0,0,0.5)"/>
  <!-- car body -->
  <g filter="url(#carglow)">
    <!-- main chassis -->
    <rect x="62" y="84" width="86" height="22" rx="4" fill="url(#carbody)"/>
    <!-- cockpit/windshield -->
    <path d="M98 84 L120 84 L115 68 L103 68 Z" fill="#1a1a2e" opacity="0.9"/>
    <path d="M100 82 L118 82 L114 70 L104 70 Z" fill="#4fc3f7" opacity="0.7"/>
    <!-- front nose -->
    <path d="M148 90 L162 93 L162 97 L148 100 Z" fill="#cc2200"/>
    <!-- rear -->
    <path d="M62 88 L50 91 L50 97 L62 98 Z" fill="#cc2200"/>
    <!-- spoiler -->
    <rect x="56" y="80" width="12" height="3" rx="1" fill="#cc2200"/>
    <rect x="60" y="83" width="2" height="5" fill="#ff6b35"/>
    <rect x="66" y="83" width="2" height="5" fill="#ff6b35"/>
    <!-- wheels -->
    <circle cx="82" cy="106" r="11" fill="#111" stroke="#555" stroke-width="2"/>
    <circle cx="82" cy="106" r="6" fill="#333" stroke="#ff6b35" stroke-width="1.5"/>
    <circle cx="82" cy="106" r="2" fill="#ff6b35"/>
    <circle cx="128" cy="106" r="11" fill="#111" stroke="#555" stroke-width="2"/>
    <circle cx="128" cy="106" r="6" fill="#333" stroke="#ff6b35" stroke-width="1.5"/>
    <circle cx="128" cy="106" r="2" fill="#ff6b35"/>
    <!-- headlights -->
    <ellipse cx="159" cy="91" rx="4" ry="3" fill="#fff" opacity="0.9"/>
    <ellipse cx="159" cy="91" rx="7" ry="5" fill="#ffe082" opacity="0.3"/>
    <!-- exhaust flames -->
    <path d="M50 92 Q40 91 35 93 Q42 95 50 95" fill="#ff6b35" opacity="0.7"/>
    <path d="M50 93 Q38 93 32 96 Q40 96 50 94" fill="#ff0" opacity="0.4"/>
  </g>
  <!-- coin -->
  <circle cx="175" cy="70" r="10" fill="#ffd700" stroke="#ff8f00" stroke-width="1.5" filter="url(#carglow)"/>
  <text x="175" y="74" text-anchor="middle" font-size="10" font-weight="bold" fill="#ff8f00">$</text>
  <!-- title -->
  <text x="100" y="155" text-anchor="middle" font-family="'Orbitron',monospace" font-size="9" fill="rgba(255,255,255,0.6)" letter-spacing="2">PIXEL RACER</text>
</svg>`,

    3: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <linearGradient id="ninjagrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0d0d0d"/><stop offset="100%" stop-color="#1a0a2e"/></linearGradient>
    <filter id="ninjaglow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="swordgrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e0e0e0"/><stop offset="100%" stop-color="#9e9e9e"/></linearGradient>
  </defs>
  <!-- bg particles -->
  <circle cx="20" cy="25" r="2" fill="#7c4dff" opacity="0.5"/>
  <circle cx="180" cy="30" r="1.5" fill="#00e5ff" opacity="0.5"/>
  <circle cx="165" cy="110" r="2" fill="#7c4dff" opacity="0.4"/>
  <circle cx="15" cy="120" r="1.5" fill="#00e5ff" opacity="0.4"/>
  <circle cx="90" cy="15" r="1" fill="#fff" opacity="0.5"/>
  <!-- ground platform -->
  <rect x="0" y="120" width="200" height="8" rx="4" fill="rgba(124,77,255,0.3)" stroke="rgba(124,77,255,0.6)" stroke-width="1"/>
  <!-- floating platform -->
  <rect x="30" y="90" width="50" height="7" rx="3.5" fill="rgba(0,229,255,0.25)" stroke="rgba(0,229,255,0.5)" stroke-width="1"/>
  <!-- coin row -->
  <g filter="url(#ninjaglow)">
    <circle cx="105" cy="70" r="7" fill="#ffd700" stroke="#ff8f00" stroke-width="1"/>
    <circle cx="125" cy="70" r="7" fill="#ffd700" stroke="#ff8f00" stroke-width="1"/>
    <circle cx="145" cy="70" r="7" fill="#ffd700" stroke="#ff8f00" stroke-width="1"/>
    <text x="105" y="74" text-anchor="middle" font-size="7" font-weight="bold" fill="#cc6600">✦</text>
    <text x="125" y="74" text-anchor="middle" font-size="7" font-weight="bold" fill="#cc6600">✦</text>
    <text x="145" y="74" text-anchor="middle" font-size="7" font-weight="bold" fill="#cc6600">✦</text>
  </g>
  <!-- ninja body - running pose -->
  <g filter="url(#ninjaglow)">
    <!-- back leg -->
    <line x1="78" y1="95" x2="60" y2="115" stroke="#222" stroke-width="5" stroke-linecap="round"/>
    <line x1="60" y1="115" x2="65" y2="120" stroke="#222" stroke-width="4" stroke-linecap="round"/>
    <!-- front leg -->
    <line x1="78" y1="95" x2="92" y2="112" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round"/>
    <line x1="92" y1="112" x2="98" y2="120" stroke="#1a1a1a" stroke-width="4" stroke-linecap="round"/>
    <!-- body -->
    <rect x="68" y="72" width="20" height="26" rx="4" fill="#111" stroke="#333" stroke-width="1"/>
    <!-- belt/sash -->
    <rect x="68" y="88" width="20" height="4" rx="1" fill="#7c4dff" opacity="0.8"/>
    <!-- back arm holding sword high -->
    <line x1="78" y1="80" x2="55" y2="65" stroke="#222" stroke-width="4" stroke-linecap="round"/>
    <!-- front arm -->
    <line x1="78" y1="80" x2="95" y2="85" stroke="#1a1a1a" stroke-width="4" stroke-linecap="round"/>
    <!-- head -->
    <circle cx="78" cy="64" r="13" fill="#111" stroke="#333" stroke-width="1"/>
    <!-- mask wrap -->
    <path d="M65 64 Q78 58 91 64" fill="#7c4dff" opacity="0.85"/>
    <rect x="65" y="64" width="26" height="6" rx="3" fill="#7c4dff" opacity="0.85"/>
    <!-- eyes -->
    <ellipse cx="73" cy="60" rx="3" ry="2" fill="#00e5ff"/>
    <ellipse cx="83" cy="60" rx="3" ry="2" fill="#00e5ff"/>
    <!-- sword -->
    <line x1="55" y1="65" x2="28" y2="38" stroke="url(#swordgrad)" stroke-width="2" stroke-linecap="round"/>
    <rect x="48" y="57" width="14" height="3" rx="1.5" fill="#7c4dff" transform="rotate(-48 55 60)"/>
    <!-- sword glow -->
    <line x1="55" y1="65" x2="28" y2="38" stroke="rgba(224,224,224,0.3)" stroke-width="5" stroke-linecap="round"/>
    <!-- motion lines -->
    <line x1="5" y1="80" x2="50" y2="80" stroke="#00e5ff" stroke-width="1.5" opacity="0.3"/>
    <line x1="10" y1="90" x2="48" y2="90" stroke="#00e5ff" stroke-width="1" opacity="0.2"/>
    <line x1="2" y1="70" x2="42" y2="70" stroke="#7c4dff" stroke-width="1" opacity="0.2"/>
  </g>
  <text x="100" y="155" text-anchor="middle" font-family="'Orbitron',monospace" font-size="9" fill="rgba(255,255,255,0.6)" letter-spacing="2">NINJA RUNNER</text>
</svg>`,

    4: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <defs>
    <radialGradient id="ballrad" cx="35%" cy="30%"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#c0c0c0"/><stop offset="100%" stop-color="#606060"/></radialGradient>
    <linearGradient id="tablegrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0d2b0d"/><stop offset="100%" stop-color="#071507"/></linearGradient>
    <filter id="pinballglow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="bumperrad" cx="40%" cy="35%"><stop offset="0%" stop-color="#ff4444"/><stop offset="100%" stop-color="#880000"/></radialGradient>
  </defs>
  <!-- table surface -->
  <rect x="25" y="8" width="130" height="140" rx="8" fill="url(#tablegrad)" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/>
  <!-- table felt lines -->
  <line x1="35" y1="50" x2="145" y2="50" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <!-- side rails -->
  <path d="M25 8 Q25 148 60 148" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="4"/>
  <path d="M155 8 Q155 148 120 148" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="4"/>
  <!-- bumpers -->
  <circle cx="90" cy="48" r="14" fill="url(#bumperrad)" filter="url(#pinballglow)" stroke="rgba(255,100,100,0.5)" stroke-width="2"/>
  <circle cx="90" cy="48" r="8" fill="#ff6b6b" opacity="0.7"/>
  <circle cx="90" cy="48" r="4" fill="#fff" opacity="0.8"/>
  <circle cx="60" cy="75" r="11" fill="#ffdd00" filter="url(#pinballglow)" stroke="rgba(255,220,0,0.5)" stroke-width="2"/>
  <circle cx="60" cy="75" r="6" fill="#ffe44d" opacity="0.7"/>
  <circle cx="60" cy="75" r="3" fill="#fff" opacity="0.8"/>
  <circle cx="120" cy="75" r="11" fill="#00ccff" filter="url(#pinballglow)" stroke="rgba(0,200,255,0.5)" stroke-width="2"/>
  <circle cx="120" cy="75" r="6" fill="#40d9ff" opacity="0.7"/>
  <circle cx="120" cy="75" r="3" fill="#fff" opacity="0.8"/>
  <!-- targets -->
  <rect x="50" y="20" width="8" height="18" rx="2" fill="#ff8800" filter="url(#pinballglow)" opacity="0.9"/>
  <rect x="72" y="20" width="8" height="18" rx="2" fill="#ff4466" filter="url(#pinballglow)" opacity="0.9"/>
  <rect x="94" y="20" width="8" height="18" rx="2" fill="#aa00ff" filter="url(#pinballglow)" opacity="0.9"/>
  <rect x="116" y="20" width="8" height="18" rx="2" fill="#00cc88" filter="url(#pinballglow)" opacity="0.9"/>
  <!-- score display -->
  <rect x="40" y="100" width="100" height="18" rx="4" fill="rgba(0,0,0,0.5)"/>
  <text x="90" y="113" text-anchor="middle" font-family="'Orbitron',monospace" font-size="8" fill="#00ff88" letter-spacing="1">1250 PTS</text>
  <!-- flippers -->
  <path d="M40 135 Q65 125 80 130" fill="none" stroke="#4fc3f7" stroke-width="5" stroke-linecap="round" filter="url(#pinballglow)"/>
  <path d="M140 135 Q115 125 100 130" fill="none" stroke="#4fc3f7" stroke-width="5" stroke-linecap="round" filter="url(#pinballglow)"/>
  <!-- ball -->
  <circle cx="90" cy="95" r="8" fill="url(#ballrad)" filter="url(#pinballglow)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
  <!-- ball trail -->
  <path d="M90 95 Q80 82 75 70" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="3" stroke-linecap="round"/>
  <text x="100" y="155" text-anchor="middle" font-family="'Orbitron',monospace" font-size="9" fill="rgba(255,255,255,0.6)" letter-spacing="2">PINBALL MASTER</text>
</svg>`
};

const games = [
    { id:1, title:'Bubble Pop Kids', description:'Pop bubbles in 60 seconds! Beat the clock! Big bubbles = fewer points — tiny bubbles = big score!', ageRating:'3+', emoji:'🎈', gradient:'linear-gradient(135deg,#1a0533,#2d0f6e)' },
    { id:2, title:'Pixel Racer',     description:'Race at high speed! Avoid obstacles, collect coins!', ageRating:'13+', emoji:'🏎️', gradient:'linear-gradient(135deg,#1a0a00,#2d1500)' },
    { id:3, title:'Ninja Runner',    description:'Jump, run, collect coins! Challenge your reflexes!', ageRating:'8+', emoji:'🥷', gradient:'linear-gradient(135deg,#080010,#12002a)' },
    { id:4, title:'Pinball Master',  description:'REAL pinball with spring launcher! Pull & release! 3 balls!', ageRating:'8+', emoji:'🎯', gradient:'linear-gradient(135deg,#001208,#002814)' },
];

function renderGames() {
    const grid = document.getElementById('gamesGrid');
    grid.innerHTML = '';
    games.forEach((game, index) => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
            <div class="game-image" style="background:${game.gradient}">
                <div class="game-svg-art">${gameSVGs[game.id]}</div>
                <div class="game-image-shine"></div>
                <div class="game-badge">${game.ageRating}</div>
                <div class="game-card-glow"></div>
            </div>
            <div class="game-info">
                <h3 class="game-title">${game.title}</h3>
                <p class="game-description">${game.description}</p>
                <div class="game-meta">
                    <span class="age-rating">${game.ageRating}</span>
                    <button class="play-btn" onclick="openGame(${game.id})">▶ Play</button>
                </div>
            </div>`;
        card.style.opacity = '0';
        card.style.transform = 'translateY(24px)';
        card.style.transition = 'all 0.5s cubic-bezier(.175,.885,.32,1.275)';
        grid.appendChild(card);
        setTimeout(() => { card.style.opacity='1'; card.style.transform='translateY(0)'; }, 80 * index + 50);
    });
}

/* ══════════════════════════════════════════
   GAME SCREEN HELPERS
══════════════════════════════════════════ */
function getThemeColors() {
    const style = getComputedStyle(document.body);
    return {
        accent1: style.getPropertyValue('--accent1').trim() || '#f5576c',
        accent2: style.getPropertyValue('--accent2').trim() || '#f093fb',
        accent3: style.getPropertyValue('--accent3').trim() || '#ff9ff3',
    };
}

function drawStartScreen(canvas, ctx, title, hint) {
    const W = canvas.width, H = canvas.height;
    const t = getThemeColors();
    ctx.clearRect(0, 0, W, H);
    // Background
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, W, H);
    // Subtle radial glow
    const glow = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W*0.6);
    glow.addColorStop(0, t.accent1 + '22');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    // Horizontal neon lines
    for (let i = 0; i < 3; i++) {
        const y = H/2 - 80 + i * 100;
        const lg = ctx.createLinearGradient(0, y, W, y);
        lg.addColorStop(0, 'transparent');
        lg.addColorStop(0.5, t.accent1 + '44');
        lg.addColorStop(1, 'transparent');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Title text
    ctx.save();
    ctx.shadowBlur = 30; ctx.shadowColor = t.accent1;
    ctx.fillStyle = t.accent1;
    ctx.font = `bold ${Math.min(40, W/10)}px 'Orbitron', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(title, W/2, H/2 - 30);
    ctx.restore();
    // Divider line
    const div = ctx.createLinearGradient(W/2 - 100, 0, W/2 + 100, 0);
    div.addColorStop(0, 'transparent');
    div.addColorStop(0.5, t.accent2);
    div.addColorStop(1, 'transparent');
    ctx.strokeStyle = div;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(W/2 - 100, H/2); ctx.lineTo(W/2 + 100, H/2); ctx.stroke();
    // Press Start
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.min(22, W/16)}px 'Rajdhani', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('▶  PRESS START TO PLAY', W/2, H/2 + 40);
    // Hint
    if (hint) {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = `${Math.min(14, W/22)}px 'Rajdhani', sans-serif`;
        ctx.fillText(hint, W/2, H/2 + 75);
    }
}

function drawGameOverScreen(canvas, ctx, score, label) {
    const W = canvas.width, H = canvas.height;
    const t = getThemeColors();
    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    ctx.fillRect(0, 0, W, H);
    // Glow behind text
    const glow = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W*0.4);
    glow.addColorStop(0, t.accent1 + '33');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    // Game Over text
    ctx.save();
    ctx.shadowBlur = 40; ctx.shadowColor = t.accent1;
    ctx.fillStyle = t.accent1;
    ctx.font = `bold ${Math.min(52, W/8)}px 'Orbitron', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(label || 'GAME OVER', W/2, H/2 - 45);
    ctx.restore();
    // Score
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.min(30, W/13)}px 'Orbitron', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('Score: ' + score, W/2, H/2 + 15);
    // Divider
    const div = ctx.createLinearGradient(W/2 - 80, 0, W/2 + 80, 0);
    div.addColorStop(0, 'transparent'); div.addColorStop(0.5, t.accent2); div.addColorStop(1, 'transparent');
    ctx.strokeStyle = div; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(W/2 - 80, H/2 + 30); ctx.lineTo(W/2 + 80, H/2 + 30); ctx.stroke();
    // Restart hint
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `${Math.min(16, W/20)}px 'Rajdhani', sans-serif`;
    ctx.fillText('Press RESET to play again', W/2, H/2 + 60);
}



/* ══════════════════════════════════════════
   DIFFICULTY SYSTEM
══════════════════════════════════════════ */
var currentDifficulty = 'easy';
function setDiff(d) {
    currentDifficulty = d;
    document.querySelectorAll('.diff-btn').forEach(function(b){ b.classList.remove('active'); });
    var btn = document.querySelector('.diff-btn.'+d);
    if(btn) btn.classList.add('active');
}
function getDiffConfig() {
    var cfg = {
        easy:   { obstacleSpeed:3, spawnRate:1800, bubbleSpeed:1.2, bubbleCount:14, timer:60, gravity:0.45, jumpStr:-11, ninjaSpeed:4, pinballGravity:0.22, bumperBoost:3.5 },
        medium: { obstacleSpeed:5, spawnRate:1300, bubbleSpeed:2.0, bubbleCount:20, timer:60, gravity:0.60, jumpStr:-13, ninjaSpeed:6, pinballGravity:0.32, bumperBoost:4.5 },
        hard:   { obstacleSpeed:8, spawnRate:850,  bubbleSpeed:3.2, bubbleCount:28, timer:50, gravity:0.80, jumpStr:-15, ninjaSpeed:8, pinballGravity:0.42, bumperBoost:6.0 }
    };
    return cfg[currentDifficulty] || cfg.medium;
}

function openGame(gameId) {
    const game = games.find(g => g.id === gameId);
    const modal  = document.getElementById('gameModal');
    const canvas = document.getElementById('gameCanvas');
    const ctx    = canvas.getContext('2d');

    appState.currentGame = gameId;
    appState.totalPlays++;
    updateStats(); saveAppData();

    document.getElementById('modalTitle').textContent = game.emoji + ' ' + game.title;
    modal.classList.add('active');
    document.getElementById('scoreDisplay').classList.add('active');
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    playSound('start');

    if (window.innerWidth <= 768 && (gameId === 2 || gameId === 4))
        document.getElementById('touchControls').classList.add('active');

    document.getElementById('currentScore').textContent = '0';
    document.getElementById('bestScore').textContent = appState.gameScores[gameId];

    /* ── MULTIPLAYER HOOKS ── */
    if (window.MP && window.MP.state.active) {
        window.MP.hookScore();
    }

    initializeGame(gameId, canvas, ctx);
}

function initializeGame(gameId, canvas, ctx) {
    const instructions = document.getElementById('gameInstructions');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const hints = {
        1: 'Click / Tap bubbles to pop them',
        2: 'Arrow Keys / WASD to move • Avoid obstacles',
        3: 'SPACE / UP / Tap to jump • Collect coins',
        4: 'Drag plunger DOWN then release • Z/X = Flippers'
    };
    const titles = {
        1: 'BUBBLE POP', 2: 'PIXEL RACER', 3: 'NINJA RUNNER', 4: 'PINBALL MASTER'
    };
    drawStartScreen(canvas, ctx, titles[gameId], hints[gameId]);
    switch(gameId) {
        case 1: setupBubblePopGame(canvas, ctx, instructions); break;
        case 2: setupPixelRacerGame(canvas, ctx, instructions); break;
        case 3: setupNinjaRunnerGame(canvas, ctx, instructions); break;
        case 4: setupPinballGame(canvas, ctx, instructions); break;
    }
}

/* ══════════════════════════════════════════
   GAME 1: BUBBLE POP — Professional
   Bubble size = different points
   3 difficulties
══════════════════════════════════════════ */
function setupBubblePopGame(canvas, ctx, instructions) {
    var cfg = getDiffConfig();
    instructions.innerHTML = '🎈 Pop bubbles! <b>Tiny=30pts · Mid=20pts · Big=10pts</b> | ' + (currentDifficulty==='hard'?'50 seconds!':'60 seconds!');
    var bubbles=[], score=0, timer=cfg.timer, gameRunning=false, animFrame, bubbleInterval, timerInterval;
    var particles=[], combo=0, comboTimer=null;
    var bgStars=[];
    for(var i=0;i<40;i++) bgStars.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*1.5+.3,a:Math.random()});

    var BUBBLE_TYPES = [
        { minR:12, maxR:20, pts:30, label:'30', colors:['#ff6b9d','#ff4757','#ff3860'] },
        { minR:22, maxR:32, pts:20, label:'20', colors:['#ffd32a','#ffa502','#ff6348'] },
        { minR:34, maxR:48, pts:10, label:'10', colors:['#2ed573','#1e90ff','#7bed9f','#70a1ff'] }
    ];

    function createBubble() {
        var typeIdx = currentDifficulty==='hard' ? Math.floor(Math.random()*3) : (Math.random()<0.35?0:Math.random()<0.5?1:2);
        var t = BUBBLE_TYPES[typeIdx];
        var r = t.minR + Math.random()*(t.maxR-t.minR);
        return {
            x: r + Math.random()*(canvas.width-2*r),
            y: canvas.height + r + 10,
            r: r, pts: t.pts, label: t.label,
            color: t.colors[Math.floor(Math.random()*t.colors.length)],
            speed: cfg.bubbleSpeed * (0.7 + Math.random()*0.8) * (50/r*0.4+0.6),
            wobble: Math.random()*Math.PI*2, wobbleSpeed: 0.02+Math.random()*0.03,
            shimmer: Math.random()*Math.PI*2, opacity:1
        };
    }

    function updateScore(ns){
        score=ns;
        document.getElementById('currentScore').textContent=score;
        if(score>appState.gameScores[1]){
            appState.gameScores[1]=score;appState.highScore=Math.max(appState.highScore,score);
            document.getElementById('bestScore').textContent=score;updateStats();saveAppData();playSound('highscore');
        }
    }

    function popBubble(b, i, scoreAdd) {
        bubbles.splice(i,1);
        combo++;
        clearTimeout(comboTimer);
        comboTimer = setTimeout(function(){combo=0;},800);
        var bonus = combo>=3 ? scoreAdd * (1 + Math.floor(combo/3)*0.5) : scoreAdd;
        bonus = Math.round(bonus);
        updateScore(score+bonus);
        playSound('pop');
        // particles
        for(var p=0;p<8;p++) {
            particles.push({x:b.x,y:b.y,vx:(Math.random()-0.5)*8,vy:(Math.random()-0.5)*8,color:b.color,life:1,r:3+Math.random()*4});
        }
        // floating score text
        particles.push({type:'text',x:b.x,y:b.y,text:'+'+(combo>=3?'🔥':'')+bonus,life:1,vy:-2.5,color:combo>=3?'#ffd700':'#fff'});
    }

    function drawBg() {
        // Deep space / underwater gradient
        var bgG = ctx.createLinearGradient(0,0,0,canvas.height);
        bgG.addColorStop(0,'#050014');bgG.addColorStop(0.5,'#0a0028');bgG.addColorStop(1,'#0d1b2a');
        ctx.fillStyle=bgG;ctx.fillRect(0,0,canvas.width,canvas.height);
        // stars
        bgStars.forEach(function(s){
            s.a += 0.015;
            var alpha = 0.3+Math.abs(Math.sin(s.a))*0.7;
            ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
            ctx.fillStyle='rgba(255,255,255,'+alpha+')';ctx.fill();
        });
        // difficulty badge
        var dc={'easy':'#00e676','medium':'#ffd700','hard':'#ff416c'}[currentDifficulty];
        ctx.fillStyle='rgba(0,0,0,.6)';ctx.beginPath();ctx.roundRect&&ctx.roundRect(8,8,canvas.width-16,70,10)||ctx.fillRect(8,8,canvas.width-16,70);ctx.fill();
        ctx.fillStyle='#fff';ctx.font='bold 22px Arial';ctx.textAlign='left';ctx.fillText('SCORE: '+score,20,40);
        ctx.fillStyle=timer<=10?'#ff4757':'#4ecdc4';ctx.font='bold 22px Arial';ctx.fillText('⏱ '+timer+'s',20,66);
        ctx.fillStyle=dc;ctx.font='bold 14px Arial';ctx.textAlign='right';
        ctx.fillText(currentDifficulty.toUpperCase(),canvas.width-16,30);
        if(combo>=3){ctx.fillStyle='#ffd700';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText('🔥 COMBO x'+combo+'!',canvas.width/2,28);}
    }

    function drawBubbles() {
        bubbles.forEach(function(b){
            b.y -= b.speed;
            b.wobble += b.wobbleSpeed;
            b.shimmer += 0.04;
            var bx = b.x + Math.sin(b.wobble)*3;
            // outer glow
            ctx.shadowBlur=15;ctx.shadowColor=b.color;
            // bubble body
            var g=ctx.createRadialGradient(bx-b.r*0.35,b.y-b.r*0.35,0,bx,b.y,b.r);
            g.addColorStop(0,'rgba(255,255,255,0.92)');
            g.addColorStop(0.3,b.color+'cc');
            g.addColorStop(0.7,b.color+'88');
            g.addColorStop(1,'rgba(0,0,50,0.4)');
            ctx.beginPath();ctx.arc(bx,b.y,b.r,0,Math.PI*2);
            ctx.fillStyle=g;ctx.fill();
            ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=2;ctx.stroke();
            ctx.shadowBlur=0;
            // shine
            ctx.beginPath();ctx.arc(bx-b.r*0.3,b.y-b.r*0.3,b.r*0.22,0,Math.PI*2);
            ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fill();
            // label
            ctx.fillStyle='rgba(255,255,255,0.9)';
            ctx.font='bold '+(b.r>30?'13':'11')+'px Arial';ctx.textAlign='center';
            ctx.fillText('+'+b.label,bx,b.y+b.r*0.35);
            b.x=bx;
        });
    }

    function drawParticles() {
        for(var i=particles.length-1;i>=0;i--) {
            var p=particles[i];
            if(p.type==='text'){
                p.y+=p.vy;p.life-=0.025;
                ctx.globalAlpha=p.life;ctx.font='bold 16px Arial';ctx.textAlign='center';
                ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y);ctx.globalAlpha=1;
            } else {
                p.x+=p.vx;p.y+=p.vy;p.life-=0.05;p.r*=0.93;
                ctx.globalAlpha=p.life;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
                ctx.fillStyle=p.color;ctx.fill();ctx.globalAlpha=1;
            }
            if(p.life<=0)particles.splice(i,1);
        }
    }

    function gameFrame() {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        drawBg();
        // remove off-screen
        for(var i=bubbles.length-1;i>=0;i--){if(bubbles[i].y<-60)bubbles.splice(i,1);}
        drawBubbles();
        drawParticles();
        if(gameRunning&&timer>0) animFrame=requestAnimationFrame(gameFrame);
    }

    function handleClick(x,y){
        if(!gameRunning||timer<=0)return;
        for(var i=bubbles.length-1;i>=0;i--){
            var b=bubbles[i];
            if(Math.sqrt((x-b.x)**2+(y-b.y)**2)<b.r){popBubble(b,i,b.pts);return;}
        }
    }

    canvas.onclick=function(e){var r=canvas.getBoundingClientRect();handleClick(e.clientX-r.left,e.clientY-r.top);};
    canvas.ontouchstart=function(e){e.preventDefault();var r=canvas.getBoundingClientRect(),t=e.touches[0];handleClick(t.clientX-r.left,t.clientY-r.top);};

    document.getElementById('startBtn').onclick=function(){
        cfg=getDiffConfig();
        gameRunning=true;updateScore(0);timer=cfg.timer;bubbles=[];particles=[];combo=0;
        playSound('start');
        bubbleInterval=setInterval(function(){
            if(gameRunning&&bubbles.length<cfg.bubbleCount&&timer>0) bubbles.push(createBubble());
        },currentDifficulty==='easy'?900:currentDifficulty==='medium'?650:400);
        timerInterval=setInterval(function(){
            if(gameRunning&&timer>0){timer--;if(timer===0){gameRunning=false;clearInterval(bubbleInterval);clearInterval(timerInterval);setTimeout(function(){drawGameOverScreen(canvas,ctx,score,'TIME UP!');playSound('gameover');},300);}}
        },1000);
        gameFrame();
    };
    document.getElementById('pauseBtn').onclick=function(){if(timer>0){gameRunning=!gameRunning;if(gameRunning)gameFrame();}};
    document.getElementById('resetBtn').onclick=function(){
        gameRunning=false;timer=cfg.timer;bubbles=[];particles=[];
        if(animFrame)cancelAnimationFrame(animFrame);
        if(bubbleInterval)clearInterval(bubbleInterval);
        if(timerInterval)clearInterval(timerInterval);
        updateScore(0);drawStartScreen(canvas,ctx,'BUBBLE POP','Tiny = 30pts  •  Mid = 20pts  •  Big = 10pts');
    };
}

/* ══════════════════════════════════════════
   GAME 2: PIXEL RACER — Professional
   Real car sprite, road environment
   3 difficulties
══════════════════════════════════════════ */
function setupPixelRacerGame(canvas, ctx, instructions) {
    var cfg = getDiffConfig();
    instructions.innerHTML = '🏎️ Arrow Keys / WASD / Touch! Dodge traffic, collect coins!';
    var W=canvas.width, H=canvas.height;
    var player={x:W/2-20,y:H-120,w:38,h:62,speed:6,tilt:0};
    var obstacles=[],coins=[],score=0,gameRunning=false,keys={},animFrame,spawnInterval,gameOver=false;
    var roadOffset=0, particles=[], distance=0, bgCars=[];
    var shakeTimer=0, shakeAmt=0;

    // generate some background scenery cars
    for(var i=0;i<3;i++) bgCars.push({x:Math.random()*W,y:Math.random()*H,c:'#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0'),speed:0.5+Math.random()*1.5});

    function updateScore(ns){
        score=ns;document.getElementById('currentScore').textContent=score;
        if(score>appState.gameScores[2]){appState.gameScores[2]=score;appState.highScore=Math.max(appState.highScore,score);document.getElementById('bestScore').textContent=score;updateStats();saveAppData();playSound('highscore');}
    }

    window.addEventListener('keydown',function(e){keys[e.key]=true;e.preventDefault();});
    window.addEventListener('keyup',function(e){keys[e.key]=false;});
    document.querySelectorAll('.touch-btn').forEach(function(btn){
        btn.ontouchstart=function(e){e.preventDefault();keys['Arrow'+btn.dataset.key.charAt(0).toUpperCase()+btn.dataset.key.slice(1)]=true;};
        btn.ontouchend=function(e){e.preventDefault();keys['Arrow'+btn.dataset.key.charAt(0).toUpperCase()+btn.dataset.key.slice(1)]=false;};
    });

    function drawCar(x,y,w,h,color,shadow,tilt,isPlayer) {
        ctx.save();
        ctx.translate(x+w/2, y+h/2);
        if(tilt) ctx.rotate(tilt*0.04);
        var cx=-w/2, cy=-h/2;
        // shadow
        ctx.fillStyle='rgba(0,0,0,0.35)';
        ctx.beginPath();ctx.ellipse(2,h/2+4,w/2*0.9,6,0,0,Math.PI*2);ctx.fill();
        // body
        ctx.fillStyle=color;
        ctx.beginPath();
        ctx.roundRect?ctx.roundRect(cx,cy+h*0.15,w,h*0.7,6):ctx.fillRect(cx,cy+h*0.15,w,h*0.7);
        ctx.fill();
        // roof
        ctx.fillStyle=isPlayer?'#1a3a5c':'rgba(0,0,0,0.5)';
        ctx.beginPath();
        ctx.roundRect?ctx.roundRect(cx+w*0.1,cy+h*0.05,w*0.8,h*0.42,8):ctx.fillRect(cx+w*0.1,cy+h*0.05,w*0.8,h*0.42);
        ctx.fill();
        // windshield
        ctx.fillStyle=isPlayer?'rgba(100,200,255,0.7)':'rgba(200,200,200,0.35)';
        ctx.beginPath();
        ctx.roundRect?ctx.roundRect(cx+w*0.15,cy+h*0.08,w*0.7,h*0.28,4):ctx.fillRect(cx+w*0.15,cy+h*0.08,w*0.7,h*0.28);
        ctx.fill();
        // rear window
        ctx.fillStyle=isPlayer?'rgba(100,200,255,0.5)':'rgba(200,200,200,0.25)';
        ctx.fillRect(cx+w*0.18,cy+h*0.5,w*0.64,h*0.17);
        // wheels
        var wc='#222',wh='#555',ww=w*0.28,wh2=h*0.14;
        [[cx-ww*0.3,cy+h*0.12],[cx+w-ww*0.7,cy+h*0.12],[cx-ww*0.3,cy+h*0.7],[cx+w-ww*0.7,cy+h*0.7]].forEach(function(wp){
            ctx.fillStyle=wc;ctx.beginPath();ctx.roundRect?ctx.roundRect(wp[0],wp[1],ww,wh2,4):ctx.fillRect(wp[0],wp[1],ww,wh2);ctx.fill();
            ctx.fillStyle=wh;ctx.beginPath();ctx.arc(wp[0]+ww/2,wp[1]+wh2/2,ww*0.28,0,Math.PI*2);ctx.fill();
        });
        // headlights / taillights
        if(isPlayer){
            ctx.fillStyle='rgba(255,220,100,0.9)';
            ctx.beginPath();ctx.ellipse(cx+w*0.2,cy+h*0.18,5,4,0,0,Math.PI*2);ctx.fill();
            ctx.beginPath();ctx.ellipse(cx+w*0.8,cy+h*0.18,5,4,0,0,Math.PI*2);ctx.fill();
        } else {
            ctx.fillStyle='rgba(255,80,80,0.85)';
            ctx.beginPath();ctx.ellipse(cx+w*0.2,cy+h*0.85,5,4,0,0,Math.PI*2);ctx.fill();
            ctx.beginPath();ctx.ellipse(cx+w*0.8,cy+h*0.85,5,4,0,0,Math.PI*2);ctx.fill();
        }
        // racing stripe for player
        if(isPlayer){
            ctx.fillStyle='rgba(255,255,255,0.15)';
            ctx.fillRect(cx+w/2-3,cy+h*0.18,6,h*0.6);
        }
        ctx.restore();
    }

    function drawRoad() {
        roadOffset=(roadOffset+cfg.obstacleSpeed*0.5)%80;
        // sky bg
        var sky=ctx.createLinearGradient(0,0,0,H*0.25);
        sky.addColorStop(0,'#050010');sky.addColorStop(1,'#0d0525');
        ctx.fillStyle=sky;ctx.fillRect(0,0,W,H*0.25);
        // road
        var road=ctx.createLinearGradient(0,H*0.25,0,H);
        road.addColorStop(0,'#1a1a2e');road.addColorStop(0.5,'#16213e');road.addColorStop(1,'#0f3460');
        ctx.fillStyle=road;ctx.fillRect(0,H*0.25,W,H*0.75);
        // side curbs
        ctx.fillStyle='#cc2200';ctx.fillRect(0,H*0.25,14,H);
        ctx.fillStyle='#ffffff';ctx.fillRect(14,H*0.25,4,H);
        ctx.fillStyle='#cc2200';ctx.fillRect(W-18,H*0.25,14,H);
        ctx.fillStyle='#ffffff';ctx.fillRect(W-22,H*0.25,4,H);
        // lane dashes
        ctx.strokeStyle='rgba(255,255,255,0.4)';ctx.lineWidth=3;ctx.setLineDash([50,30]);
        ctx.lineDashOffset=-roadOffset;
        for(var i=1;i<3;i++){
            ctx.beginPath();ctx.moveTo(W/3*i,H*0.25);ctx.lineTo(W/3*i,H);ctx.stroke();
        }
        ctx.setLineDash([]);
        // horizon line
        ctx.strokeStyle='rgba(78,205,196,0.3)';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(0,H*0.25);ctx.lineTo(W,H*0.25);ctx.stroke();
        // speed lines for hard mode
        if(currentDifficulty==='hard'){
            ctx.strokeStyle='rgba(255,255,255,0.04)';ctx.lineWidth=1;
            for(var s=0;s<8;s++){
                var sx=Math.random()*W;
                ctx.beginPath();ctx.moveTo(sx,H*0.25);ctx.lineTo(sx,H);ctx.stroke();
            }
        }
    }

    function drawHUD() {
        ctx.fillStyle='rgba(0,0,0,0.7)';ctx.beginPath();
        ctx.roundRect?ctx.roundRect(10,10,200,55,10):ctx.fillRect(10,10,200,55);ctx.fill();
        ctx.fillStyle='#feca57';ctx.font='bold 24px Arial';ctx.textAlign='left';ctx.fillText('💰 '+score,20,42);
        var dc={'easy':'#00e676','medium':'#ffd700','hard':'#ff416c'}[currentDifficulty];
        ctx.fillStyle=dc;ctx.font='bold 12px Arial';ctx.fillText(currentDifficulty.toUpperCase(),20,62);
        ctx.fillStyle='rgba(255,255,255,0.4)';ctx.fillText('DIST: '+Math.floor(distance)+'m',80,62);
    }

    function spawnParticle(x,y,color){
        for(var i=0;i<6;i++) particles.push({x:x,y:y,vx:(Math.random()-0.5)*10,vy:(Math.random()-0.5)*10,color:color,life:1});
    }

    function gameLoop(){
        if(!gameRunning||gameOver)return;
        var sx=0,sy=0;
        if(shakeTimer>0){sx=(Math.random()-0.5)*shakeAmt;sy=(Math.random()-0.5)*shakeAmt;shakeTimer--;shakeAmt*=0.85;}
        ctx.save();if(sx||sy)ctx.translate(sx,sy);
        ctx.clearRect(-20,-20,W+40,H+40);
        drawRoad();
        distance+=cfg.obstacleSpeed*0.02;

        // player movement
        var spd=currentDifficulty==='hard'?8:currentDifficulty==='medium'?6:5;
        var moved=0;
        if((keys['ArrowLeft']||keys['a'])&&player.x>18){player.x-=spd;moved=-1;}
        if((keys['ArrowRight']||keys['d'])&&player.x<W-player.w-18){player.x+=spd;moved=1;}
        if((keys['ArrowUp']||keys['w'])&&player.y>H*0.25){player.y-=spd;}
        if((keys['ArrowDown']||keys['s'])&&player.y<H-player.h){player.y+=spd;}
        player.tilt+=(moved-player.tilt)*0.2;

        // obstacles
        var obstSpd=cfg.obstacleSpeed+(distance*0.003);
        obstacles.forEach(function(o,i){
            o.y+=obstSpd;
            var colors=['#c0392b','#8e44ad','#e67e22','#16a085'];
            drawCar(o.x,o.y,o.w,o.h,colors[o.ci%4],'',0,false);
            if(player.x<o.x+o.w-5&&player.x+player.w>o.x+5&&player.y<o.y+o.h-5&&player.y+player.h>o.y+5){
                gameRunning=false;gameOver=true;spawnParticle(player.x+player.w/2,player.y+player.h/2,'#ff4757');
                playSound('crash');setTimeout(function(){ctx.restore();drawGameOverScreen(canvas,ctx,score,'CRASH!');playSound('gameover');},120);
            }
            if(o.y>H+80)obstacles.splice(i,1);
        });

        // coins
        coins.forEach(function(c,i){
            c.y+=obstSpd*0.75;c.spin=(c.spin||0)+0.1;
            var cs=Math.cos(c.spin)*10;
            ctx.save();ctx.translate(c.x,c.y);ctx.scale(Math.max(0.1,Math.abs(cs)/10)||0.01,1);
            var cg=ctx.createRadialGradient(0,0,0,0,0,14);cg.addColorStop(0,'#fff7aa');cg.addColorStop(0.5,'#ffd700');cg.addColorStop(1,'#b8860b');
            ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fillStyle=cg;ctx.fill();
            ctx.strokeStyle='#ffd700';ctx.lineWidth=2;ctx.stroke();
            ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillStyle='#8B6914';ctx.fillText('$',0,4);
            ctx.restore();
            c.y+=obstSpd*0.75;
            if(Math.sqrt((player.x+player.w/2-c.x)**2+(player.y+player.h/2-c.y)**2)<28){
                coins.splice(i,1);updateScore(score+50);spawnParticle(c.x,c.y,'#ffd700');playSound('coin');
            }
            if(c.y>H+20)coins.splice(i,1);
        });

        // player exhaust
        for(var ei=0;ei<2;ei++) particles.push({x:player.x+player.w/2+(Math.random()-0.5)*8,y:player.y+player.h,vx:(Math.random()-0.5)*1.5,vy:obstSpd*0.6+Math.random(),color:'rgba(100,100,200,0.4)',life:0.5});
        drawCar(player.x,player.y,player.w,player.h,'#e74c3c','',player.tilt,true);

        // particles
        for(var pi=particles.length-1;pi>=0;pi--){
            var p=particles[pi];p.x+=p.vx;p.y+=p.vy;p.life-=0.06;
            ctx.globalAlpha=p.life;ctx.beginPath();ctx.arc(p.x,p.y,3+p.life*3,0,Math.PI*2);
            ctx.fillStyle=p.color;ctx.fill();ctx.globalAlpha=1;
            if(p.life<=0)particles.splice(pi,1);
        }
        drawHUD();
        ctx.restore();
        animFrame=requestAnimationFrame(gameLoop);
    }

    document.getElementById('startBtn').onclick=function(){
        cfg=getDiffConfig();
        gameRunning=true;gameOver=false;updateScore(0);obstacles=[];coins=[];particles=[];distance=0;
        player.x=W/2-20;player.y=H-120;
        playSound('start');
        var ci=0;
        spawnInterval=setInterval(function(){
            if(gameRunning&&!gameOver){
                var lane=Math.floor(Math.random()*3),lw=(W-36)/3,lx=18+lane*lw+lw/2-19;
                if(Math.random()>0.3)obstacles.push({x:lx,y:-70,w:38,h:65,ci:ci++});
                if(Math.random()>0.55)coins.push({x:18+Math.random()*(W-52),y:-20,spin:0});
            }
        },cfg.spawnRate);
        gameLoop();
    };
    document.getElementById('pauseBtn').onclick=function(){if(!gameOver){gameRunning=!gameRunning;if(gameRunning)gameLoop();}};
    document.getElementById('resetBtn').onclick=function(){
        gameRunning=false;gameOver=false;
        if(animFrame)cancelAnimationFrame(animFrame);if(spawnInterval)clearInterval(spawnInterval);
        updateScore(0);obstacles=[];coins=[];particles=[];
        player.x=W/2-20;player.y=H-120;
        drawStartScreen(canvas,ctx,'PIXEL RACER','Arrow Keys / WASD to steer • Collect coins');
    };
}

/* ══════════════════════════════════════════
   GAME 3: NINJA RUNNER — Professional
   Real ninja sprite, day sky, grass ground
   3 difficulties
══════════════════════════════════════════ */
function setupNinjaRunnerGame(canvas, ctx, instructions) {
    var cfg = getDiffConfig();
    instructions.innerHTML = '🥷 SPACE / UP / TAP to jump! Collect coins, dodge obstacles!';
    var W=canvas.width, H=canvas.height;
    var groundY = H-60;
    var player={x:65,y:groundY-52,w:34,h:52,vy:0,jumping:false,frame:0,frameTimer:0,ducking:false,doubleJump:true};
    var obstacles=[], coins=[], score=0, gameRunning=false, animFrame, spawnInterval, coinInterval, gameOver=false;
    var particles=[], bgMountains=[], bgClouds=[], bgTrees=[], stars=[];
    var roadOffset=0;

    // build background elements
    for(var i=0;i<5;i++) bgMountains.push({x:i*(W/4),h:H*0.25+Math.random()*H*0.18,w:W/3+Math.random()*W/4,color:i%2?'#1a2a3a':'#243040'});
    for(var i=0;i<4;i++) bgClouds.push({x:i*(W/3)+Math.random()*100,y:H*0.05+Math.random()*H*0.12,w:90+Math.random()*70,h:30+Math.random()*20,speed:0.3+Math.random()*0.3});
    for(var i=0;i<8;i++) bgTrees.push({x:i*(W/6)+Math.random()*30,y:groundY,speed:1.5+Math.random()*1,h:40+Math.random()*30});
    for(var i=0;i<30;i++) stars.push({x:Math.random()*W,y:Math.random()*H*0.45,r:Math.random()*1.5+0.3,twinkle:Math.random()*Math.PI*2});

    var gravity=cfg.gravity;
    var jumpStr=cfg.jumpStr;

    function updateScore(ns){
        score=ns;document.getElementById('currentScore').textContent=score;
        if(score>appState.gameScores[3]){appState.gameScores[3]=score;appState.highScore=Math.max(appState.highScore,score);document.getElementById('bestScore').textContent=score;updateStats();saveAppData();playSound('highscore');}
    }

    function jump(){
        if(!gameRunning||gameOver)return;
        if(!player.jumping){player.vy=jumpStr;player.jumping=true;player.doubleJump=true;playSound('jump');}
        else if(player.doubleJump&&currentDifficulty!=='hard'){player.vy=jumpStr*0.85;player.doubleJump=false;playSound('jump');}
    }
    window.addEventListener('keydown',function(e){
        if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();jump();}
        if(e.key==='ArrowDown'||e.key==='s'){e.preventDefault();player.ducking=true;}
    });
    window.addEventListener('keyup',function(e){if(e.key==='ArrowDown'||e.key==='s')player.ducking=false;});
    canvas.onclick=jump;canvas.ontouchstart=function(e){e.preventDefault();jump();};

    function drawNinja(x,y,frame,ducking){
        var w=player.w,h=ducking?player.h*0.6:player.h;
        var dy=ducking?(player.h*0.4):0;
        ctx.save();ctx.translate(x+w/2,y+dy);
        // shadow
        ctx.fillStyle='rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(0,h-2,w*0.4,5,0,0,Math.PI*2);ctx.fill();
        // legs (animated)
        ctx.fillStyle='#1a1a2e';
        if(!ducking){
            var legSwing=Math.sin(frame*0.5)*0.35;
            ctx.save();ctx.translate(-w*0.18,h*0.35);ctx.rotate(legSwing);ctx.fillRect(-5,0,10,h*0.38);ctx.restore();
            ctx.save();ctx.translate(w*0.18,h*0.35);ctx.rotate(-legSwing);ctx.fillRect(-5,0,10,h*0.38);ctx.restore();
            // boots
            ctx.fillStyle='#111';
            ctx.fillRect(-w*0.18-5+Math.cos(legSwing)*5,h*0.73,14,8);
            ctx.fillRect(w*0.18-5-Math.cos(legSwing)*5,h*0.73,14,8);
        }
        // body
        var bodyH=ducking?h*0.5:h*0.45;
        ctx.fillStyle='#1a1a2e';
        ctx.beginPath();ctx.roundRect?ctx.roundRect(-w*0.38,h*0.2,w*0.76,bodyH,4):ctx.fillRect(-w*0.38,h*0.2,w*0.76,bodyH);ctx.fill();
        // belt
        ctx.fillStyle='#c0392b';ctx.fillRect(-w*0.38,h*0.42,w*0.76,5);
        // arms
        if(!ducking){
            var armSwing=Math.sin(frame*0.5+Math.PI)*0.4;
            ctx.strokeStyle='#1a1a2e';ctx.lineWidth=9;ctx.lineCap='round';
            ctx.save();ctx.translate(-w*0.35,h*0.25);ctx.rotate(-armSwing-0.3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,h*0.3);ctx.stroke();ctx.restore();
            ctx.save();ctx.translate(w*0.35,h*0.25);ctx.rotate(armSwing+0.3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,h*0.3);ctx.stroke();ctx.restore();
        }
        // head
        ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(0,h*0.12,w*0.32,0,Math.PI*2);ctx.fill();
        // headband
        ctx.strokeStyle='#e74c3c';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,h*0.12,w*0.32,-0.4,Math.PI+0.4);ctx.stroke();
        // headband knot/tails
        ctx.strokeStyle='#e74c3c';ctx.lineWidth=3;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(w*0.3,h*0.05);ctx.bezierCurveTo(w*0.5,h*0.0,w*0.55,-h*0.05,w*0.45,h*0.02);ctx.stroke();
        // eyes
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-w*0.1,h*0.1,3.5,0,Math.PI*2);ctx.arc(w*0.1,h*0.1,3.5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#2c3e50';ctx.beginPath();ctx.arc(-w*0.1,h*0.11,2,0,Math.PI*2);ctx.arc(w*0.1,h*0.11,2,0,Math.PI*2);ctx.fill();
        ctx.restore();
    }

    function drawBackground(){
        // sky gradient - daytime
        var sky=ctx.createLinearGradient(0,0,0,groundY);
        sky.addColorStop(0,'#0d1b2a');sky.addColorStop(0.5,'#1b4060');sky.addColorStop(1,'#2a6090');
        ctx.fillStyle=sky;ctx.fillRect(0,0,W,groundY);
        // stars (twinkle)
        stars.forEach(function(s){
            s.twinkle+=0.02;var a=0.2+Math.abs(Math.sin(s.twinkle))*0.7;
            ctx.fillStyle='rgba(255,255,255,'+a+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
        });
        // moon
        ctx.fillStyle='rgba(255,255,220,0.85)';ctx.beginPath();ctx.arc(W-80,40,22,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#1b4060';ctx.beginPath();ctx.arc(W-72,36,17,0,Math.PI*2);ctx.fill();
        // mountains
        bgMountains.forEach(function(m){
            ctx.fillStyle=m.color;ctx.beginPath();ctx.moveTo(m.x,groundY);ctx.lineTo(m.x+m.w/2,groundY-m.h);ctx.lineTo(m.x+m.w,groundY);ctx.fill();
        });
        // clouds
        bgClouds.forEach(function(c){
            c.x-=c.speed;if(c.x<-c.w)c.x=W+c.w;
            ctx.fillStyle='rgba(200,220,255,0.12)';
            ctx.beginPath();ctx.ellipse(c.x,c.y,c.w/2,c.h/2,0,0,Math.PI*2);ctx.fill();
            ctx.beginPath();ctx.ellipse(c.x-c.w*0.25,c.y+5,c.w*0.32,c.h*0.4,0,0,Math.PI*2);ctx.fill();
            ctx.beginPath();ctx.ellipse(c.x+c.w*0.25,c.y+3,c.w*0.28,c.h*0.38,0,0,Math.PI*2);ctx.fill();
        });
        // trees (parallax)
        var tspd=cfg.ninjaSpeed*0.6;
        bgTrees.forEach(function(t){
            t.x-=t.speed*(tspd/6);if(t.x<-30)t.x=W+30;
            // trunk
            ctx.fillStyle='#3d2b1f';ctx.fillRect(t.x-4,groundY-t.h,8,t.h);
            // foliage
            ctx.fillStyle='#1a4a1a';ctx.beginPath();ctx.arc(t.x,groundY-t.h-18,18,0,Math.PI*2);ctx.fill();
            ctx.fillStyle='#2d7a2d';ctx.beginPath();ctx.arc(t.x,groundY-t.h-30,13,0,Math.PI*2);ctx.fill();
        });
        // ground
        var ground=ctx.createLinearGradient(0,groundY,0,H);
        ground.addColorStop(0,'#2d6a2d');ground.addColorStop(0.12,'#3a7a3a');ground.addColorStop(0.2,'#1a4a1a');ground.addColorStop(1,'#0d2a0d');
        ctx.fillStyle=ground;ctx.fillRect(0,groundY,W,H-groundY);
        // grass texture line
        ctx.strokeStyle='rgba(100,200,100,0.4)';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(0,groundY);ctx.lineTo(W,groundY);ctx.stroke();
        // ground detail dots
        roadOffset=(roadOffset+cfg.ninjaSpeed)%30;
        ctx.fillStyle='rgba(0,0,0,0.2)';
        for(var gi=0;gi<8;gi++) ctx.fillRect((gi*W/7+roadOffset)%W,groundY+6,20,4);
    }

    function drawObstacle(o){
        // Spiked log / bamboo
        ctx.fillStyle='#5d3a1a';
        ctx.beginPath();ctx.roundRect?ctx.roundRect(o.x,o.y,o.w,o.h,3):ctx.fillRect(o.x,o.y,o.w,o.h);ctx.fill();
        ctx.fillStyle='#8B4513';ctx.fillRect(o.x+4,o.y+4,o.w-8,o.h-8);
        // spikes
        ctx.fillStyle='#c0392b';
        for(var si=0;si<3;si++){
            var sx=o.x+o.w/4*(si+0.5);
            ctx.beginPath();ctx.moveTo(sx-5,o.y);ctx.lineTo(sx,o.y-10);ctx.lineTo(sx+5,o.y);ctx.fill();
        }
        // rings
        ctx.strokeStyle='#3d2b1f';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(o.x,o.y+o.h*0.35);ctx.lineTo(o.x+o.w,o.y+o.h*0.35);ctx.stroke();
        ctx.beginPath();ctx.moveTo(o.x,o.y+o.h*0.65);ctx.lineTo(o.x+o.w,o.y+o.h*0.65);ctx.stroke();
    }

    function drawCoin(c){
        c.spin=(c.spin||0)+0.12;
        var sc=Math.max(0.1,Math.abs(Math.cos(c.spin)));
        ctx.save();ctx.translate(c.x,c.y);ctx.scale(sc,1);
        var cg=ctx.createRadialGradient(0,0,0,0,0,13);
        cg.addColorStop(0,'#fff7aa');cg.addColorStop(0.5,'#ffd700');cg.addColorStop(1,'#b8860b');
        ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle=cg;ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,0.6)';ctx.lineWidth=2;ctx.stroke();
        ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle='#8B6914';ctx.fillText('¥',0,4);
        ctx.restore();
    }

    function gameLoop(){
        if(!gameRunning||gameOver)return;
        ctx.clearRect(0,0,W,H);
        drawBackground();
        var runSpd=cfg.ninjaSpeed;
        // update player
        player.vy+=gravity;player.y+=player.vy;
        var effH=player.ducking?player.h*0.6:player.h;
        var effY=player.ducking?groundY-effH:groundY-player.h;
        if(player.y>=effY){player.y=effY;player.jumping=false;player.vy=0;player.doubleJump=true;}
        // animate frame
        if(!player.jumping){player.frameTimer++;if(player.frameTimer>=4){player.frameTimer=0;player.frame=(player.frame+1)%8;}}
        else player.frame=4;
        // obstacles
        obstacles.forEach(function(o,i){
            o.x-=runSpd+(distance||0)*0.002;
            drawObstacle(o);
            var eh=player.ducking?player.h*0.55:player.h-4;
            var ey=player.y+(player.h-eh);
            if(player.x+4<o.x+o.w&&player.x+player.w-4>o.x&&ey+2<o.y+o.h&&ey+eh>o.y+6){
                gameRunning=false;gameOver=true;playSound('crash');
                for(var pp=0;pp<12;pp++) particles.push({x:player.x+player.w/2,y:player.y+player.h/2,vx:(Math.random()-0.5)*12,vy:(Math.random()-0.5)*12,color:'#e74c3c',life:1});
                setTimeout(function(){drawGameOverScreen(canvas,ctx,score,'NINJA DOWN!');playSound('gameover');},200);
            }
            if(!o.scored&&o.x+o.w<player.x){o.scored=true;updateScore(score+15);playSound('pop');}
            if(o.x<-60)obstacles.splice(i,1);
        });
        // coins
        coins.forEach(function(c,i){
            c.x-=runSpd;
            drawCoin(c);
            if(Math.sqrt((player.x+player.w/2-c.x)**2+(player.y+player.h/2-c.y)**2)<26){
                coins.splice(i,1);updateScore(score+40);playSound('coin');
                particles.push({type:'text',x:c.x,y:c.y,text:'+40',vy:-2,life:1,color:'#ffd700'});
            }
            if(c.x<-20)coins.splice(i,1);
        });
        drawNinja(player.x,player.y,player.frame,player.ducking);
        // particles
        for(var pi=particles.length-1;pi>=0;pi--){
            var p=particles[pi];
            if(p.type==='text'){p.y+=p.vy;p.life-=0.025;ctx.globalAlpha=p.life;ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y);ctx.globalAlpha=1;}
            else{p.x+=p.vx;p.y+=p.vy;p.vy+=0.3;p.life-=0.04;ctx.globalAlpha=p.life;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();ctx.globalAlpha=1;}
            if(p.life<=0)particles.splice(pi,1);
        }
        // HUD
        ctx.fillStyle='rgba(0,0,0,0.7)';ctx.beginPath();ctx.roundRect?ctx.roundRect(10,10,195,55,10):ctx.fillRect(10,10,195,55);ctx.fill();
        ctx.fillStyle='#ffd700';ctx.font='bold 22px Arial';ctx.textAlign='left';ctx.fillText('💰 '+score,20,40);
        var dc={'easy':'#00e676','medium':'#ffd700','hard':'#ff416c'}[currentDifficulty];
        ctx.fillStyle=dc;ctx.font='bold 12px Arial';ctx.fillText(currentDifficulty.toUpperCase(),20,60);
        if(currentDifficulty!=='hard'){ctx.fillStyle='rgba(255,255,255,0.4)';ctx.fillText('DBL JUMP ✓',75,60);}
        animFrame=requestAnimationFrame(gameLoop);
    }

    var distance=0;
    document.getElementById('startBtn').onclick=function(){
        cfg=getDiffConfig();gravity=cfg.gravity;jumpStr=cfg.jumpStr;
        gameRunning=true;gameOver=false;updateScore(0);obstacles=[];coins=[];particles=[];distance=0;
        player.y=groundY-player.h;player.vy=0;player.jumping=false;
        playSound('start');
        spawnInterval=setInterval(function(){
            if(gameRunning&&!gameOver){
                var numO=currentDifficulty==='hard'&&Math.random()<0.3?2:1;
                for(var ni=0;ni<numO;ni++) obstacles.push({x:W+60*ni,y:groundY-36,w:36,h:36,scored:false});
            }
        },cfg.spawnRate);
        coinInterval=setInterval(function(){
            if(gameRunning&&!gameOver) coins.push({x:W,y:groundY-60-Math.random()*80,spin:0});
        },currentDifficulty==='hard'?1800:2200);
        gameLoop();
    };
    document.getElementById('pauseBtn').onclick=function(){if(!gameOver){gameRunning=!gameRunning;if(gameRunning)gameLoop();}};
    document.getElementById('resetBtn').onclick=function(){
        gameRunning=false;gameOver=false;if(animFrame)cancelAnimationFrame(animFrame);
        if(spawnInterval)clearInterval(spawnInterval);if(coinInterval)clearInterval(coinInterval);
        updateScore(0);obstacles=[];coins=[];particles=[];
        player.y=groundY-player.h;player.vy=0;player.jumping=false;
        drawStartScreen(canvas,ctx,'NINJA RUNNER','SPACE / UP / Tap to jump • Duck with DOWN');
    };
}

/* ══════════════════════════════════════════
   GAME 4: PINBALL MASTER — Professional
   Enhanced physics, difficulty levels
══════════════════════════════════════════ */
function setupPinballGame(canvas, ctx, instructions) {
    var cfg=getDiffConfig();
    instructions.innerHTML = '🎯 <b>PULL plunger DOWN</b> then release! Z/← Left flipper | X/→ Right flipper | 3 balls!';
    var W=canvas.width,H=canvas.height,LANE_W=62;
    var PA={left:14,right:W-LANE_W,top:14,bottom:H-10};
    var LANE_CX=PA.right+LANE_W/2,BALL_BASE_Y=H-155;
    var FL_Y=H-90,FL_LEN=Math.min(90,Math.max(55,(PA.right-PA.left)*0.28)),FL_H=13;
    var CX=(PA.left+PA.right)/2,GAP=28,L_PX=CX-GAP/2,R_PX=CX+GAP/2,GUIDE_H=108;
    var leftGuide={x1:PA.left,y1:FL_Y-GUIDE_H,x2:L_PX,y2:FL_Y};
    var rightGuide={x1:PA.right,y1:FL_Y-GUIDE_H,x2:R_PX,y2:FL_Y};
    var gravity=cfg.pinballGravity,bounce=0.72,maxSpd=18;
    var ball={x:LANE_CX,y:BALL_BASE_Y,vx:0,vy:0,r:9,inPlay:false,trail:[]};
    var plunger={pulled:0,maxPull:88,dragging:false};
    var lFl={pivotX:L_PX,pivotY:FL_Y,len:FL_LEN,h:FL_H,restA:0.40,activeA:-0.38,angle:0.40,target:0.40};
    var rFl={pivotX:R_PX,pivotY:FL_Y,len:FL_LEN,h:FL_H,restA:-0.40,activeA:0.38,angle:-0.40,target:-0.40};
    var bumpers=[],score=0,balls=currentDifficulty==='easy'?5:3,gameRunning=false,animFrame,gameOver=false;
    var particles=[], multiplier=1, multTimer=null;

    function createBumpers(){
        var pw=PA.right-PA.left,colors=['#e74c3c','#e91e63','#4ecdc4','#ffd700','#9b59b6'];
        var pts=currentDifficulty==='easy'?[100,150,100,120,120]:currentDifficulty==='medium'?[150,250,150,200,200]:[200,350,200,300,300];
        bumpers=[
            {x:PA.left+pw*0.20,y:PA.top+58,r:26,color:colors[0],pts:pts[0],pulse:0},
            {x:PA.left+pw*0.50,y:PA.top+26,r:32,color:colors[1],pts:pts[1],pulse:0},
            {x:PA.left+pw*0.80,y:PA.top+58,r:26,color:colors[2],pts:pts[2],pulse:0},
            {x:PA.left+pw*0.33,y:PA.top+148,r:24,color:colors[3],pts:pts[3],pulse:0},
            {x:PA.left+pw*0.67,y:PA.top+148,r:24,color:colors[4],pts:pts[4],pulse:0}
        ];
        // add extra bumpers for easy
        if(currentDifficulty==='easy'){
            bumpers.push({x:PA.left+pw*0.20,y:PA.top+220,r:20,color:'#00e676',pts:80,pulse:0});
            bumpers.push({x:PA.left+pw*0.80,y:PA.top+220,r:20,color:'#00e676',pts:80,pulse:0});
        }
    }
    function getLTip(){return{x:lFl.pivotX+lFl.len*Math.cos(lFl.angle),y:lFl.pivotY+lFl.len*Math.sin(lFl.angle)};}
    function getRTip(){return{x:rFl.pivotX-rFl.len*Math.cos(rFl.angle),y:rFl.pivotY-rFl.len*Math.sin(rFl.angle)};}
    function circSeg(bx,by,br,x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,lsq=dx*dx+dy*dy;if(lsq===0)return null;var t=Math.max(0,Math.min(1,((bx-x1)*dx+(by-y1)*dy)/lsq));var cx2=x1+t*dx,cy2=y1+t*dy,ex=bx-cx2,ey=by-cy2,d=Math.sqrt(ex*ex+ey*ey);if(d<br&&d>0.001)return{nx:ex/d,ny:ey/d,ov:br-d};return null;}
    function resolveHit(h,extra){ball.x+=h.nx*h.ov;ball.y+=h.ny*h.ov;var dot=ball.vx*h.nx+ball.vy*h.ny;if(dot<0){ball.vx=(ball.vx-2*dot*h.nx)*bounce;ball.vy=(ball.vy-2*dot*h.ny)*bounce;}if(extra>0){ball.vx+=h.nx*extra;ball.vy+=h.ny*extra;}}
    function updateScore(ns){score=ns;document.getElementById('currentScore').textContent=score;if(score>appState.gameScores[4]){appState.gameScores[4]=score;appState.highScore=Math.max(appState.highScore,score);document.getElementById('bestScore').textContent=score;updateStats();saveAppData();playSound('highscore');}}
    function resetBall(){ball.x=LANE_CX;ball.y=BALL_BASE_Y;ball.vx=0;ball.vy=0;ball.inPlay=false;ball.trail=[];plunger.pulled=0;plunger.dragging=false;}
    function loseBall(){balls--;playSound('loselife');if(balls<=0){gameRunning=false;gameOver=true;setTimeout(function(){playSound('gameover');drawGameOverScreen(canvas,ctx,score,'GAME OVER!');},500);}else resetBall();}

    function keydown(e){
        if(e.key==='ArrowLeft'||e.key==='z'||e.key==='Z'){e.preventDefault();if(lFl.target!==lFl.activeA){lFl.target=lFl.activeA;playSound('flipper');}}
        if(e.key==='ArrowRight'||e.key==='x'||e.key==='X'){e.preventDefault();if(rFl.target!==rFl.activeA){rFl.target=rFl.activeA;playSound('flipper');}}
        if(e.key===' '&&!ball.inPlay&&gameRunning){e.preventDefault();launchBall(plunger.pulled||50);}
    }
    function keyup(e){if(e.key==='ArrowLeft'||e.key==='z'||e.key==='Z')lFl.target=lFl.restA;if(e.key==='ArrowRight'||e.key==='x'||e.key==='X')rFl.target=rFl.restA;}
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
    function isInLane(mx,my){return mx>PA.right&&my>PA.top;}
    canvas.onmousedown=function(e){if(!gameRunning||ball.inPlay)return;var r=canvas.getBoundingClientRect();if(isInLane(e.clientX-r.left,e.clientY-r.top))plunger.dragging=true;};
    canvas.onmousemove=function(e){if(!plunger.dragging)return;var r=canvas.getBoundingClientRect(),my=e.clientY-r.top;plunger.pulled=Math.max(0,Math.min(plunger.maxPull,my-BALL_BASE_Y));};
    canvas.onmouseup=function(e){if(plunger.dragging){plunger.dragging=false;if(plunger.pulled>5)launchBall(plunger.pulled);}};
    canvas.ontouchstart=function(e){if(!gameRunning||ball.inPlay)return;var r=canvas.getBoundingClientRect(),t=e.touches[0];if(isInLane(t.clientX-r.left,t.clientY-r.top)){e.preventDefault();plunger.dragging=true;}};
    canvas.ontouchmove=function(e){if(!plunger.dragging)return;e.preventDefault();var r=canvas.getBoundingClientRect(),t=e.touches[0],my=t.clientY-r.top;plunger.pulled=Math.max(0,Math.min(plunger.maxPull,my-BALL_BASE_Y));};
    canvas.ontouchend=function(e){if(plunger.dragging){e.preventDefault();plunger.dragging=false;if(plunger.pulled>5)launchBall(plunger.pulled);}};
    document.querySelectorAll('.touch-btn').forEach(function(btn){
        btn.ontouchstart=function(e){e.preventDefault();var k=btn.dataset.key;if(k==='left'){lFl.target=lFl.activeA;playSound('flipper');}if(k==='right'){rFl.target=rFl.activeA;playSound('flipper');}};
        btn.ontouchend=function(e){e.preventDefault();var k=btn.dataset.key;if(k==='left')lFl.target=lFl.restA;if(k==='right')rFl.target=rFl.restA;};
    });
    function launchBall(pull){var power=(pull/plunger.maxPull)*16+4;ball.vy=-power;ball.vx=-1.5;ball.inPlay=true;plunger.pulled=0;playSound('launch');}

    function drawTable(){
        var bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#050010');bg.addColorStop(1,'#0d1530');
        ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
        // field glow
        ctx.strokeStyle='rgba(78,205,196,0.2)';ctx.lineWidth=1;
        for(var gi=0;gi<5;gi++){ctx.globalAlpha=0.1-gi*0.018;ctx.strokeRect(PA.left-gi*3,PA.top-gi*3,(PA.right-PA.left)+gi*6,(PA.bottom-PA.top)+gi*6);} ctx.globalAlpha=1;
        // borders
        ctx.strokeStyle='#4ecdc4';ctx.lineWidth=4;ctx.strokeRect(PA.left,PA.top,PA.right-PA.left,PA.bottom-PA.top);
        // lane separator
        ctx.strokeStyle='rgba(245,87,108,0.5)';ctx.lineWidth=2;ctx.setLineDash([7,5]);
        ctx.beginPath();ctx.moveTo(PA.right,PA.top+140);ctx.lineTo(PA.right,PA.bottom);ctx.stroke();ctx.setLineDash([]);
        // corner arch
        ctx.strokeStyle='rgba(245,87,108,0.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(PA.right,PA.top+140,12,0,Math.PI/2);ctx.stroke();
        // guide rails
        ctx.strokeStyle='#4ecdc4';ctx.lineWidth=5;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(leftGuide.x1,leftGuide.y1);ctx.lineTo(leftGuide.x2,leftGuide.y2);ctx.stroke();
        ctx.beginPath();ctx.moveTo(rightGuide.x1,rightGuide.y1);ctx.lineTo(rightGuide.x2,rightGuide.y2);ctx.stroke();
        ctx.lineCap='butt';
        // HUD
        ctx.fillStyle='rgba(0,0,0,.75)';ctx.beginPath();ctx.roundRect?ctx.roundRect(PA.left+5,PA.top+5,225,90,8):ctx.fillRect(PA.left+5,PA.top+5,225,90);ctx.fill();
        ctx.fillStyle='#feca57';ctx.font='bold 22px Arial';ctx.textAlign='left';ctx.fillText('💰 '+score,PA.left+14,PA.top+32);
        ctx.fillStyle='#ff6b6b';ctx.font='bold 18px Arial';ctx.fillText('⚾ x'+balls,PA.left+14,PA.top+58);
        for(var bi=0;bi<(currentDifficulty==='easy'?5:3);bi++){ctx.beginPath();ctx.arc(PA.left+165+bi*18,PA.top+52,6,0,Math.PI*2);ctx.fillStyle=bi<balls?'#ff6b6b':'rgba(255,255,255,0.15)';ctx.fill();}
        if(multiplier>1){ctx.fillStyle='#ffd700';ctx.font='bold 14px Arial';ctx.fillText('×'+multiplier+' MULTI!',PA.left+14,PA.top+80);}
        var dc={'easy':'#00e676','medium':'#ffd700','hard':'#ff416c'}[currentDifficulty];
        ctx.fillStyle=dc;ctx.font='bold 11px Arial';ctx.fillText(currentDifficulty.toUpperCase(),PA.left+160,PA.top+20);
    }

    function drawPlunger(){
        ball.y=BALL_BASE_Y+plunger.pulled;
        var ballBottom=ball.y+ball.r,laneBottom=H-16,springH=laneBottom-ballBottom,coils=10;
        ctx.strokeStyle=plunger.pulled>5?'hsl('+(20+plunger.pulled*1.5)+',100%,55%)':'#4ecdc4';
        ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(LANE_CX,ballBottom+2);
        for(var i=0;i<coils;i++){var yy=ballBottom+(springH*(i+0.5)/coils),xx=LANE_CX+(i%2===0?14:-14)*(0.5+plunger.pulled/plunger.maxPull*0.7);ctx.lineTo(xx,yy);}
        ctx.lineTo(LANE_CX,laneBottom);ctx.stroke();ctx.lineCap='butt';
        var hw=26,hh=10;ctx.fillStyle='#cc2200';
        ctx.beginPath();ctx.roundRect?ctx.roundRect(LANE_CX-hw/2,laneBottom,hw,hh,4):ctx.fillRect(LANE_CX-hw/2,laneBottom,hw,hh);ctx.fill();
        ctx.strokeStyle='#ff8866';ctx.lineWidth=2;ctx.strokeRect(LANE_CX-hw/2,laneBottom,hw,hh);
        var pct=plunger.pulled/plunger.maxPull,bw=44,bh=5,bx=LANE_CX-bw/2,by=laneBottom+14;
        ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(bx,by,bw,bh);
        ctx.fillStyle=pct<0.4?'#4ecdc4':pct<0.7?'#feca57':'#ff4444';ctx.fillRect(bx,by,bw*pct,bh);
        ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1;ctx.strokeRect(bx,by,bw,bh);
        ctx.fillStyle=plunger.pulled<8?'#4ecdc4':'#feca57';ctx.font='bold 11px Arial';ctx.textAlign='center';
        ctx.fillText(plunger.pulled<8?'▼ PULL':'RELEASE!',LANE_CX,ballBottom-16);
    }

    function drawBall(){
        // trail
        ball.trail.push({x:ball.x,y:ball.y});if(ball.trail.length>10)ball.trail.shift();
        ball.trail.forEach(function(t,i){
            var a=i/ball.trail.length*0.4;ctx.globalAlpha=a;ctx.beginPath();ctx.arc(t.x,t.y,ball.r*(i/ball.trail.length),0,Math.PI*2);
            ctx.fillStyle='rgba(254,202,87,0.6)';ctx.fill();
        });ctx.globalAlpha=1;
        var g=ctx.createRadialGradient(ball.x-3,ball.y-3,0,ball.x,ball.y,ball.r);
        g.addColorStop(0,'#fff');g.addColorStop(0.4,'#feca57');g.addColorStop(1,'#f5576c');
        ctx.shadowBlur=18;ctx.shadowColor='rgba(254,202,87,0.9)';
        ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,0.8)';ctx.lineWidth=1.5;ctx.stroke();
    }

    function drawBumpers(){
        bumpers.forEach(function(b){
            b.pulse*=0.88;
            var pr=b.r+b.pulse*8;
            if(b.pulse>0.1){ctx.globalAlpha=b.pulse*0.4;ctx.beginPath();ctx.arc(b.x,b.y,pr+5,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();ctx.globalAlpha=1;}
            var g=ctx.createRadialGradient(b.x-b.r*0.4,b.y-b.r*0.4,0,b.x,b.y,b.r);
            g.addColorStop(0,'#fff');g.addColorStop(0.3,b.color);g.addColorStop(1,'#050010');
            ctx.shadowBlur=b.pulse>0.1?22:12;ctx.shadowColor=b.color;
            ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
            ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=2;ctx.stroke();
            ctx.fillStyle='#fff';ctx.font='bold '+(b.r>26?'12':'11')+'px Arial';ctx.textAlign='center';ctx.fillText('+'+b.pts,b.x,b.y+5);
        });
    }

    function drawFlippers(){
        lFl.angle+=(lFl.target-lFl.angle)*0.4;rFl.angle+=(rFl.target-rFl.angle)*0.4;
        // left
        ctx.save();ctx.translate(lFl.pivotX,lFl.pivotY);ctx.rotate(lFl.angle);
        var lg=ctx.createLinearGradient(0,-lFl.h/2,lFl.len,lFl.h/2);lg.addColorStop(0,'#4ecdc4');lg.addColorStop(1,'rgba(78,205,196,0.2)');
        ctx.fillStyle=lg;ctx.shadowBlur=8;ctx.shadowColor='#4ecdc4';
        ctx.beginPath();ctx.roundRect?ctx.roundRect(0,-lFl.h/2,lFl.len,lFl.h,4):ctx.fillRect(0,-lFl.h/2,lFl.len,lFl.h);ctx.fill();ctx.shadowBlur=0;
        ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=1.5;ctx.stroke();
        ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
        // right
        ctx.save();ctx.translate(rFl.pivotX,rFl.pivotY);ctx.rotate(rFl.angle);
        var rg=ctx.createLinearGradient(0,-rFl.h/2,-rFl.len,rFl.h/2);rg.addColorStop(0,'#4ecdc4');rg.addColorStop(1,'rgba(78,205,196,0.2)');
        ctx.fillStyle=rg;ctx.shadowBlur=8;ctx.shadowColor='#4ecdc4';
        ctx.beginPath();ctx.roundRect?ctx.roundRect(-rFl.len,-rFl.h/2,rFl.len,rFl.h,4):ctx.fillRect(-rFl.len,-rFl.h/2,rFl.len,rFl.h);ctx.fill();ctx.shadowBlur=0;
        ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=1.5;ctx.stroke();
        ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
    }

    function updatePhysics(){
        if(!ball.inPlay)return;
        ball.vy+=gravity;
        var spd=Math.sqrt(ball.vx*ball.vx+ball.vy*ball.vy);
        if(spd>maxSpd){ball.vx*=maxSpd/spd;ball.vy*=maxSpd/spd;}
        ball.x+=ball.vx;ball.y+=ball.vy;
        if(ball.x-ball.r<PA.left){ball.x=PA.left+ball.r;ball.vx=Math.abs(ball.vx)*bounce;playSound('pop');}
        if(ball.x+ball.r>PA.right){ball.x=PA.right-ball.r;ball.vx=-Math.abs(ball.vx)*bounce;playSound('pop');}
        if(ball.y-ball.r<PA.top){ball.y=PA.top+ball.r;ball.vy=Math.abs(ball.vy)*bounce;playSound('pop');}
        if(ball.x+ball.r>PA.right&&ball.y>PA.top+140){ball.x=PA.right-ball.r;ball.vx=-Math.abs(ball.vx)*bounce;playSound('pop');}
        var lg=circSeg(ball.x,ball.y,ball.r,leftGuide.x1,leftGuide.y1,leftGuide.x2,leftGuide.y2);
        var rg=circSeg(ball.x,ball.y,ball.r,rightGuide.x1,rightGuide.y1,rightGuide.x2,rightGuide.y2);
        if(lg){resolveHit(lg,0);playSound('pop');}if(rg){resolveHit(rg,0);playSound('pop');}
        var lt=getLTip(),rt=getRTip();
        var lfh=circSeg(ball.x,ball.y,ball.r,lFl.pivotX,lFl.pivotY,lt.x,lt.y);
        var rfh=circSeg(ball.x,ball.y,ball.r,rFl.pivotX,rFl.pivotY,rt.x,rt.y);
        if(lfh){var la=lFl.angle<lFl.restA-0.08;resolveHit(lfh,la?cfg.bumperBoost:0);if(la){ball.vx+=3;ball.vy=-Math.abs(ball.vy)*1.2;playSound('flipper');}}
        if(rfh){var ra=rFl.angle>rFl.restA+0.08;resolveHit(rfh,ra?cfg.bumperBoost:0);if(ra){ball.vx-=3;ball.vy=-Math.abs(ball.vy)*1.2;playSound('flipper');}}
        bumpers.forEach(function(b){
            var dx=ball.x-b.x,dy=ball.y-b.y,d=Math.sqrt(dx*dx+dy*dy);
            if(d<ball.r+b.r){
                var a=Math.atan2(dy,dx),s=Math.sqrt(ball.vx*ball.vx+ball.vy*ball.vy);
                ball.vx=Math.cos(a)*(s+cfg.bumperBoost);ball.vy=Math.sin(a)*(s+cfg.bumperBoost);
                var ov=ball.r+b.r-d;ball.x+=Math.cos(a)*ov;ball.y+=Math.sin(a)*ov;
                b.pulse=1;multiplier=Math.min(5,multiplier+0.5);clearTimeout(multTimer);multTimer=setTimeout(function(){multiplier=1;},3000);
                var pts=Math.round(b.pts*multiplier);updateScore(score+pts);
                particles.push({type:'text',x:b.x,y:b.y-b.r-10,text:'+'+pts+(multiplier>1?'(×'+Math.floor(multiplier)+')':''),vy:-2,life:1,color:b.color});
                playSound('bumper');
            }
        });
        // particles
        for(var pi=particles.length-1;pi>=0;pi--){
            var p=particles[pi];if(p.type==='text'){p.y+=p.vy;p.life-=0.025;ctx.globalAlpha=p.life;ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y);ctx.globalAlpha=1;}else{p.x+=p.vx;p.y+=p.vy;p.life-=0.04;ctx.globalAlpha=p.life;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();ctx.globalAlpha=1;}
            if(p.life<=0)particles.splice(pi,1);
        }
        if(ball.y-ball.r>PA.bottom)loseBall();
    }

    function gameLoop(){
        if(!gameRunning||gameOver)return;
        drawTable();drawBumpers();drawFlippers();
        if(!ball.inPlay)drawPlunger();drawBall();updatePhysics();
        animFrame=requestAnimationFrame(gameLoop);
    }
    document.getElementById('startBtn').onclick=function(){
        cfg=getDiffConfig();gravity=cfg.pinballGravity;
        gameRunning=true;gameOver=false;updateScore(0);balls=currentDifficulty==='easy'?5:3;resetBall();createBumpers();multiplier=1;
        playSound('start');gameLoop();
    };
    document.getElementById('pauseBtn').onclick=function(){if(!gameOver){gameRunning=!gameRunning;if(gameRunning)gameLoop();}};
    document.getElementById('resetBtn').onclick=function(){
        gameRunning=false;gameOver=false;if(animFrame)cancelAnimationFrame(animFrame);
        updateScore(0);balls=currentDifficulty==='easy'?5:3;resetBall();multiplier=1;particles=[];
        window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
        drawStartScreen(canvas,ctx,'PINBALL MASTER','Drag plunger DOWN then release • Z/X = Flippers');
    };
    document.getElementById('closeModal').onclick=function(){
        gameRunning=false;if(animFrame)cancelAnimationFrame(animFrame);
        window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
        document.getElementById('gameModal').classList.remove('active');
        document.getElementById('scoreDisplay').classList.remove('active');
        document.getElementById('touchControls').classList.remove('active');
    };
}


/* ══════════════════════════════════════════
   DOM EVENTS & PWA
══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('soundToggle').addEventListener('click', function() {
        appState.soundEnabled = !appState.soundEnabled;
        updateSoundIcon(); saveAppData();
    });
    document.getElementById('closeModal').addEventListener('click', function() {
        document.getElementById('gameModal').classList.remove('active');
        document.getElementById('scoreDisplay').classList.remove('active');
        document.getElementById('touchControls').classList.remove('active');
        // MP cleanup
        if (window.MP && window.MP.state.active) window.MP.unhookScore();
    });
    document.getElementById('fullscreenBtn').addEventListener('click', function() {
        const c = document.getElementById('gameCanvas');
        (c.requestFullscreen||c.webkitRequestFullscreen||function(){}).call(c);
    });
    document.getElementById('installBtn').addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            document.getElementById('installBanner').classList.remove('show');
        }
    });
    document.getElementById('dismissBtn').addEventListener('click', () => {
        document.getElementById('installBanner').classList.remove('show');
    });
});

let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferredPrompt = e;
    document.getElementById('installBanner').classList.add('show');
});
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
}

/* ══════════════════════════════════════════
   INIT
══════════════════════════════════════════ */
window.addEventListener('load', function() {
    setTimeout(() => document.getElementById('loadingScreen').classList.add('hidden'), 1500);
});

document.addEventListener('DOMContentLoaded', function() {
    loadAppData();
    applyTheme(appState.currentTheme);
    buildThemePanel();
    buildBgPanel();
    buildFxPanel();
    startBackground(appState.currentBg);
    applyAllFx();
    renderGames();
    updateStats();
    updateSoundIcon();
});
