/* ════════════════════════════════════════════════════════
   CURSOR  —  oscilloscope / signal-probe crosshair
   ════════════════════════════════════════════════════════ */
const curSvg   = document.getElementById('cur-svg');
const curTrail = document.getElementById('cur-trail');
const trailCtx = curTrail.getContext('2d');

let mx = -200, my = -200;          // current position
let lx = -200, ly = -200;          // lagged  position (for trail)
const particles = [];

// Resize trail canvas
function resizeTrail() {
  curTrail.width  = window.innerWidth;
  curTrail.height = window.innerHeight;
}
resizeTrail();
window.addEventListener('resize', resizeTrail);

// Track mouse
document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
});

// Scale cursor on hoverable elements
document.querySelectorAll('a, button, .project-card, .skill-item, .ach-item').forEach(el => {
  el.addEventListener('mouseenter', () => curSvg.style.transform = 'translate(-50%,-50%) scale(1.7)');
  el.addEventListener('mouseleave', () => curSvg.style.transform = 'translate(-50%,-50%) scale(1)');
});

// Particle class — tiny signal sparks
class Spark {
  constructor(x, y, vx, vy) {
    this.x  = x; this.y  = y;
    this.vx = vx + (Math.random() - .5) * .6;
    this.vy = vy + (Math.random() - .5) * .6;
    this.life = 1;
    this.decay = .05 + Math.random() * .06;
    this.size  = 1.5 + Math.random() * 2;
    this.hue   = Math.random() > .5 ? '00ff88' : '00cfff';
  }
  update() {
    this.x   += this.vx;
    this.y   += this.vy;
    this.vx  *= .92;
    this.vy  *= .92;
    this.life -= this.decay;
    this.size *= .94;
  }
  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle   = '#' + this.hue;
    ctx.shadowColor = '#' + this.hue;
    ctx.shadowBlur  = 6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Animate cursor + trail
function animCursor() {
  // Smooth lag
  lx += (mx - lx) * .18;
  ly += (my - ly) * .18;

  // Move SVG cursor to exact mouse position
  curSvg.style.left = mx + 'px';
  curSvg.style.top  = my + 'px';

  // Spawn sparks along the lag path
  const dx = mx - lx, dy = my - ly;
  const speed = Math.sqrt(dx * dx + dy * dy);
  if (speed > 1.5) {
    const count = Math.min(Math.floor(speed / 6), 3);
    for (let i = 0; i < count; i++) {
      particles.push(new Spark(
        lx + dx * (i / count),
        ly + dy * (i / count),
        dx * .08, dy * .08
      ));
    }
  }

  // Draw trail
  trailCtx.clearRect(0, 0, curTrail.width, curTrail.height);
  trailCtx.shadowBlur = 0;
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw(trailCtx);
    if (particles[i].life <= 0) particles.splice(i, 1);
  }
  trailCtx.globalAlpha = 1;

  requestAnimationFrame(animCursor);
}
animCursor();


/* ════════════════════════════════════════════════════════
   BOOT SEQUENCE
   ════════════════════════════════════════════════════════ */
const bootLines = [
  "BIOS v2.0.4 // MAADHAV_THARUN_J",
  "Initializing EIE_CORE...",
  "Loading embedded modules... OK",
  "Calibrating AIoT sensors...... OK",
  "Mounting project filesystem... OK",
  "Starting portfolio runtime......",
  "> SYSTEM READY"
];
const bootLog = document.getElementById('boot-log');
const bootBar = document.getElementById('boot-bar');
let lineIndex = 0;

function showNextLine() {
  if (lineIndex >= bootLines.length) {
    setTimeout(() => document.getElementById('boot-screen').classList.add('done'), 600);
    return;
  }
  const div = document.createElement('div');
  div.className = 'boot-line';
  div.textContent = bootLines[lineIndex];
  if (lineIndex === bootLines.length - 1) div.style.color = '#00cfff';
  bootLog.appendChild(div);
  requestAnimationFrame(() => requestAnimationFrame(() => div.classList.add('show')));
  bootBar.style.width = ((lineIndex + 1) / bootLines.length * 100) + '%';
  lineIndex++;
  setTimeout(showNextLine, lineIndex < 3 ? 300 : lineIndex < 6 ? 400 : 800);
}
setTimeout(showNextLine, 1200);


/* ════════════════════════════════════════════════════════
   PCB CANVAS BACKGROUND
   ════════════════════════════════════════════════════════ */
const pcbCanvas = document.getElementById('pcb-canvas');
const pcbCtx    = pcbCanvas.getContext('2d');

function resizePCB() {
  pcbCanvas.width  = window.innerWidth;
  pcbCanvas.height = window.innerHeight;
}
resizePCB();
window.addEventListener('resize', resizePCB);

function drawPCB() {
  pcbCtx.clearRect(0, 0, pcbCanvas.width, pcbCanvas.height);
  pcbCtx.strokeStyle = '#00ff8820';
  pcbCtx.lineWidth   = 1;
  const step = 40;
  for (let x = 0; x < pcbCanvas.width; x += step) {
    for (let y = 0; y < pcbCanvas.height; y += step) {
      if (Math.random() > .7) {
        pcbCtx.beginPath();
        const r = Math.random();
        if (r < .33) {
          pcbCtx.moveTo(x, y); pcbCtx.lineTo(x + step, y);
        } else if (r < .66) {
          pcbCtx.moveTo(x, y); pcbCtx.lineTo(x, y + step);
        } else {
          pcbCtx.moveTo(x, y); pcbCtx.lineTo(x + step, y);
          pcbCtx.moveTo(x + step, y); pcbCtx.lineTo(x + step, y + step);
        }
        pcbCtx.stroke();
      }
      if (Math.random() > .88) {
        pcbCtx.fillStyle = '#00ff8840';
        pcbCtx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
  }
}
drawPCB();


/* ════════════════════════════════════════════════════════
   TYPING EFFECT
   ════════════════════════════════════════════════════════ */
const roles = [
  "Embedded Systems Developer",
  "AIoT Engineer",
  "Hardware Innovator",
  "Electronics Student"
];
let roleIndex = 0, charIndex = 0, deleting = false;
const roleEl = document.getElementById('typing-role');

function typeRole() {
  const current = roles[roleIndex];
  if (!deleting) {
    roleEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeRole, 2000);
      return;
    }
  } else {
    roleEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeRole, deleting ? 40 : 80);
}
setTimeout(typeRole, 2000);


/* ════════════════════════════════════════════════════════
   SCROLL REVEAL
   ════════════════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: .1 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ════════════════════════════════════════════════════════
   COUNT-UP ANIMATION
   ════════════════════════════════════════════════════════ */
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el     = e.target;
    const target = parseInt(el.dataset.count);
    let current  = 0;
    const step   = Math.ceil(target / 30);
    const t = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(t);
    }, 50);
    countObserver.unobserve(el);
  });
}, { threshold: .5 });
document.querySelectorAll('.stat-num[data-count]').forEach(el => countObserver.observe(el));