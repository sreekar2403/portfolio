const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 768;

// Loader
window.addEventListener('load', () => setTimeout(() => document.getElementById('loader').classList.add('done'), 900));
setTimeout(() => document.getElementById('loader')?.classList.add('done'), 3000); // fallback

// Progress bar + parallax (rAF-throttled)
let ticking = false;
addEventListener('scroll', () => {
  if (!ticking) requestAnimationFrame(() => {
    const h = document.documentElement;
    document.getElementById('progressBar').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    if (!reduced) document.querySelectorAll('[data-parallax]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) el.style.transform = `translateY(${(r.top - innerHeight/2) * -0.15}px)`;
    });
    ticking = false;
  }), ticking = true;
}, { passive: true });

// Reveal: text, cards, team photo
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visible');
  if (e.target.classList.contains('team-photo')) e.target.style.transform = 'scale(1)';
  io.unobserve(e.target);
}), { threshold: 0.3 });
document.querySelectorAll('.reveal-text, .service-card').forEach(el => io.observe(el));
const photo = document.querySelector('.team-photo');
if (photo) { photo.style.transform = 'scale(.8)'; io.observe(photo); }

// Stagger service cards
document.querySelectorAll('.service-card').forEach((c, i) => c.style.transitionDelay = `${i * 0.2}s`);

// Work cards: active when centered
const workIO = new IntersectionObserver(entries => entries.forEach(e => {
  e.target.classList.toggle('active', e.isIntersecting);
}), { root: document.getElementById('gallery'), threshold: 0.55 });
document.querySelectorAll('.project-card').forEach(c => workIO.observe(c));

// Counters (ease-out, 2s)
const counterIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return; counterIO.unobserve(e.target);
  const el = e.target, target = +el.dataset.target, suffix = el.dataset.suffix || '', start = performance.now();
  if (reduced) { el.textContent = target + suffix; return; }
  (function tick(now) {
    const p = Math.min((now - start) / 2000, 1), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
    else el.closest('.stat')?.querySelector('.stat-icon').classList.add('pulse');
  })(start);
}), { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(el => counterIO.observe(el));

// Typewriter
const phrase = 'We craft digital experiences';
const tw = document.getElementById('typewriter');
if (reduced) tw.textContent = phrase;
else (function type(i = 0) { tw.textContent = phrase.slice(0, ++i); if (i < phrase.length) setTimeout(() => type(i), 55); })();
