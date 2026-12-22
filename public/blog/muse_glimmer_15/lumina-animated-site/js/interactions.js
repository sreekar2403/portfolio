const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth-scroll fallback (Safari)
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = document.querySelector(a.getAttribute('href'));
  if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
}));

// Custom cursor (lerp 0.15)
const cursor = document.getElementById('cursor');
if (cursor && matchMedia('(hover:hover)').matches && innerWidth >= 768) {
  let mx = innerWidth/2, my = innerHeight/2, cx = mx, cy = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    cx += (mx - cx) * 0.15; cy += (my - cy) * 0.15;
    cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('a,button,.service-card').forEach(el =>
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered')));
  document.querySelectorAll('[data-cursor="view"]').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('view'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('view'));
  });
}

// 3D tilt (desktop only)
if (!reduced && innerWidth >= 768) document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => card.style.transform = '');
});

// Particle constellation
const canvas = document.getElementById('particles'), ctx = canvas.getContext('2d');
let W, H, pts = [], mouse = { x: -999, y: -999 };
function resize() {
  W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight;
  const count = Math.min(90, Math.floor(W * H / 16000)) * (innerWidth < 768 ? 0.5 : 1);
  pts = Array.from({ length: Math.floor(count) }, () => ({
    x: Math.random()*W, y: Math.random()*H,
    vx: (Math.random()-.5)*.6, vy: (Math.random()-.5)*.6, r: Math.random()*2+1
  }));
}
resize(); addEventListener('resize', resize);
canvas.parentElement.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
});
canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });
(function draw() {
  ctx.clearRect(0, 0, W, H);
  if (!reduced) pts.forEach(p => {
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 150 && d > 0) { p.x += dx/d * 1.2; p.y += dy/d * 1.2; }
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
  });
  for (let i = 0; i < pts.length; i++) for (let j = i+1; j < pts.length; j++) {
    const d = Math.hypot(pts[i].x-pts[j].x, pts[i].y-pts[j].y);
    if (d < 100) { ctx.strokeStyle = `rgba(34,211,238,${(1-d/100)*.5})`; ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke(); }
  }
  pts.forEach(p => { ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
  requestAnimationFrame(draw);
})();

// Contact form: ripple + loading → check → reset
const form = document.getElementById('contactForm'), btn = document.getElementById('submitBtn');
btn.addEventListener('click', e => {
  const r = btn.getBoundingClientRect(), rip = btn.querySelector('.ripple');
  rip.style.cssText = `left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;width:40px;height:40px;margin:-20px`;
  rip.style.animation = 'none'; void rip.offsetWidth; rip.style.animation = '';
});
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  btn.classList.add('loading'); btn.disabled = true;
  setTimeout(() => {
    btn.classList.remove('loading'); btn.classList.add('done');
    document.getElementById('successMsg').classList.add('show');
    setTimeout(() => { btn.classList.remove('done'); btn.disabled = false; form.reset(); }, 2200);
  }, 1400);
});
