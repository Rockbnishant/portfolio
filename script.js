const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const toggle = document.querySelector('#toggle');
const canvas = document.querySelector('canvas');

function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  theme.innerHTML = dark ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4M18 18l2 2M4 20l2-2M18 6l2-2"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/></svg>';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;

}
let dark = true;
try { dark = localStorage.getItem('theme') !== 'light'; } catch {}
setTheme(dark);
theme.onclick = () => {
  dark = !dark;
  setTheme(dark);
  render();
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

// Generative artwork. Each point follows a strand around a parametric curve.
const ctx = canvas.getContext('2d');
const {sin,cos,PI} = Math;
const tau = PI*2;
const modes = document.querySelectorAll('.modes button');
const play = document.querySelector('#play');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches, visible = false, frame = 0, last = 0, time = 0;
let shape = 0, yaw = 0, pitch = 0;
const stars = Array.from({length:460},()=>[Math.random()*600,Math.random()*500,Math.random()]);
const palettes = [
  ['#60fff7','#38ccff','#649cff','#9073ff','#c684ff','#f5b6ff'],
  ['#00868f','#0080bb','#2849e0','#5438cb','#8422c2','#be3296']
];

function render() {
  if (!ctx || !canvas.width) return;
  const ratio = canvas.width/600;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,600,500);
  const colors = palettes[dark ? 0 : 1];
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
  for (const [x,y,a] of stars) {
    ctx.fillStyle = colors[Math.floor(a*6)];
    ctx.globalAlpha = .14 + a*.32;
    ctx.fillRect(x,y,a*1.7,a*1.7);
  }
  const turn = yaw + .22*sin(time*.3), tilt = pitch+.21*cos(time*.39);
  const ca=cos(turn), sa=sin(turn), cb=cos(tilt), sb=sin(tilt);
  const density = canvas.clientWidth < 440 ? 160 : 240;
  for (let i=0;i<density;i++) {
    const u=tau*(i/density+time*.019);
    const v=3*u+time*.55, w=2*u-.55;
    const rad=144+54*cos(v);
    let x=rad*cos(w), y=rad*sin(w), z=80*sin(v);
    if (shape===1) {
      x=169*cos(u); y=169*sin(u); z=0;
    } else if (shape===2) {
      x=480*(i/density-.5); y=94*sin(u*2+time); z=50*cos(u);
    }
    for(let j=0;j<54;j++) {
      const phase=tau*j/54;
      const q=phase+4*u+time*.5;
      const r=31+12*sin(phase*3+v);
      let a=x+r*cos(q)*cos(w), b=y+r*cos(q)*sin(w), c=z+r*sin(q);
      if(shape===1) {
        const ring=phase*2+time*.25;
        a=x*cos(ring)-y*.34*sin(ring);
        b=x*sin(ring)+y*.34*cos(ring);
        c=y*.94;
      } else if(shape===2) {
        a=x+36*sin(phase); b=90*sin(2*u+time+phase*.75)+52*cos(phase); c=125*sin(phase);
      }
      const depth=(c*ca-a*sa)*cb+b*sb;
      const px=300+(a*ca+c*sa)*1.08, py=245+b*cb-(c*ca-a*sa)*sb;
      const light=(depth+210)/420;
      const hue=Math.max(0,Math.min(5,Math.floor(3+(px-300)/89+sin(q)*.65)));
      ctx.fillStyle=colors[hue];
      ctx.globalAlpha=.21+light*.75;
      const size=(.68+light*1.85)*(j%13===0 ? 1.55 : 1);
      ctx.fillRect(px,py,size,size);
      if(j%13===0 && dark) {
        ctx.globalAlpha=.082;
        ctx.fillRect(px-2,py-2,size+4,size+4);
      }
    }
  }
}
function tick(now) {
  if(now-last>=32) {
    time+=Math.min(.055,(now-last)/1000);
    render();
    last=now;
  }
  frame=requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  play.innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4 20 12 7 20Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 4v16M16 4v16" stroke-width="3"/></svg>';
  play.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(visible && !paused && !document.hidden && !lab.open) frame=requestAnimationFrame(tick);
}
const lab=document.querySelector('#lab');
play.onclick=()=>{paused=!paused;sync()};
motion.onchange=()=>{paused=motion.matches;sync()};
modes.forEach((button,index)=>button.onclick=()=>{
  shape=index;
  modes.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  render();
});
canvas.onpointermove=e=>{
  if(motion.matches || paused) return;
  yaw=(e.offsetX/canvas.clientWidth-.5)*1.45;
  pitch=(e.offsetY/canvas.clientHeight-.5)*1.2;
};
new ResizeObserver(()=>{
  canvas.width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
  canvas.height=Math.round(canvas.width*5/6);
  render();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
document.addEventListener('visibilitychange',sync);

// Exact Bloch-vector rotations for single-qubit Clifford gates.
let state=[0,0,1];
const gates={
  H: ([x,y,z])=>[z,-y,x],
  X: ([x,y,z])=>[x,-y,-z],
  Z: ([x,y,z])=>[-x,-y,z],
  S: ([x,y,z])=>[-y,x,z]
};
const hints={H:'H swaps the X and Z axes and reverses Y.',X:'X swaps the probabilities of 0 and 1.',Z:'Z shifts the phase of |1⟩ by 180°.',S:'S shifts the phase of |1⟩ by 90°.'};
function updateLab(message) {
  const [x,y,z]=state, p=(1+z)*50;
  document.querySelector('#zero').textContent='|0⟩  '+p+'%';
  document.querySelector('#one').textContent='|1⟩  '+(100-p)+'%';
  document.querySelector('.bar div').style.width=p+'%';
  lab.querySelector('output').textContent=message+'  P(0) = '+p+'%. State (x, y, z) = ('+state.join(', ')+').';
  const pen=document.querySelector('#sphere').getContext('2d');
  pen.setTransform(2,0,0,2,300,220);
  pen.clearRect(-150,-110,300,220);
  pen.strokeStyle='#8995ba';pen.fillStyle=getComputedStyle(document.body).color;
  pen.font='13px monospace';pen.textAlign='center';
  pen.globalAlpha=.65;
  for(const [rx,ry] of [[80,80],[80,32],[40,80]]) {
    pen.beginPath();pen.ellipse(0,0,rx,ry,0,0,tau);pen.stroke();
  }
  function line(a,b) {pen.beginPath();pen.moveTo(-a,-b);pen.lineTo(a,b);pen.stroke()}
  line(0,80);line(-40,28);line(69,16);
  pen.globalAlpha=1;
  pen.fillText('|0⟩',0,-92);pen.fillText('|1⟩',0,102);
  pen.fillText('+X',-57,44);pen.fillText('+Y',93,23);
  const a=-40*x+69*y,b=28*x+16*y-73*z;
  pen.save();
  pen.strokeStyle=pen.fillStyle=getComputedStyle(document.body).getPropertyValue('--accent');
  pen.lineWidth=3;pen.beginPath();pen.moveTo(0,0);pen.lineTo(a,b);pen.stroke();
  pen.shadowBlur=18;pen.shadowColor=pen.fillStyle;
  pen.beginPath();pen.arc(a,b,6,0,tau);pen.fill();pen.restore();
}
document.querySelector('#launch').onclick=()=>{lab.showModal();sync();updateLab('Current qubit.')};
document.querySelector('#close').onclick=()=>lab.close();
lab.onclose=sync;
lab.querySelectorAll('[data-gate]').forEach(btn=>btn.onclick=()=>{
  const key=btn.dataset.gate;state=gates[key](state);updateLab(hints[key]);
});
document.querySelector('#measure').onclick=()=>{
  const bit=Math.random()<(1+state[2])/2?0:1;
  state=[0,0,1-2*bit];updateLab('Measured '+bit+'.');
};
document.querySelector('#reset').onclick=()=>{state=[0,0,1];updateLab('Reset to |0⟩.')};
