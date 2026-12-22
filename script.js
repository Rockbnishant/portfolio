const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const toggle = document.querySelector('#toggle');
const canvas = document.querySelector('canvas');

function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  theme.innerHTML = dark ? '☀' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/></svg>';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  drawWaves();
}
let dark = false;
try { dark = localStorage.getItem('theme') === 'dark'; } catch {}
setTheme(dark);
theme.onclick = () => {
  dark = !dark;
  setTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
};

function showMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '×' : '☰';
  if (open) menu.querySelector("a").focus();
}
toggle.onclick = () => showMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && e.target !== toggle) showMenu(false);
});
const links = [...menu.querySelectorAll('a')];
function highlight() {
  const current = [...document.querySelectorAll('main section')].reverse()
    .find(section => section.getBoundingClientRect().top <= 140);
  links.forEach(link => {
    if (link.hash === '#' + current?.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', highlight, {passive:true});
highlight();

// Draw the sum of two radial waves on a projected square grid.
function drawWaves() {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = canvas.clientWidth * Math.min(devicePixelRatio, 3) / 600;
  canvas.width = Math.round(600 * scale);
  canvas.height = Math.round(500 * scale);
  ctx.scale(scale, scale);
  const color = getComputedStyle(document.body).getPropertyValue('--accent');
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.globalAlpha = .23;
  for (let x=20; x<600; x+=20)
    for (let y=30; y<480; y+=20) ctx.fillRect(x,y,1.5,1.5);
  const wave = r => Math.cos(r*6) * Math.exp(-r*r*2.4);
  const point = (u,v) => {
    const h = wave(Math.hypot(u+.32,v-.08)) + .85*wave(Math.hypot(u-.36,v+.12));
    return [300+170*u-118*v, 256+83*u+114*v-144*h];
  };
  for (let axis=0; axis<2; axis++) {
    ctx.lineWidth = axis ? .72 : 1.18;
    ctx.globalAlpha = axis ? .38 : .88;
    for (let i=-42;i<=42;i++) {
      ctx.beginPath();
      for (let j=-100;j<=100;j++)
        ctx.lineTo(...(axis ? point(i/42,j/100) : point(j/100,i/42)));
      ctx.stroke();
    }
  }
}
new ResizeObserver(drawWaves).observe(canvas);
