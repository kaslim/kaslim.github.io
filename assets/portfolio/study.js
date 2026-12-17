/* Silent parametric drawings. The forms are illustrations, not measured signals. */
(() => {
  const canvas = document.querySelector('#sound-study');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const panel = canvas.parentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const caption = document.getElementById('study-name');
  const counter = document.getElementById('study-count');
  const toggle = document.getElementById('study-motion');
  const titles = [['Voiceprint', '声纹'], ['Interference', '干涉'], ['Resonance', '共振']];
  const tau = 2 * Math.PI;
  const {cos, sin} = Math;
  let mode = 0, running = !motion.matches, visible = false;
  let last = 0, phase = 0, frame;
  function resize() {
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    ctx.setTransform(canvas.width / 620, 0, 0, canvas.height / 430, 0, 0);
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, 620, 430);
    ctx.save();
    ctx.translate(310, 215);
    ctx.lineWidth = .7;
    ctx.strokeStyle = '#9eb4a9';
    ctx.setLineDash([2, 5]);
    ctx.beginPath();ctx.moveTo(-294,0);ctx.lineTo(294,0);ctx.stroke();
    ctx.setLineDash([]);
    for (let x of [-284,284]) for (let y of [-176,176]) {
      ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);
      ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.stroke();
    }
    if (mode === 0) {
      ctx.rotate(-.31);
      const lines = 148, steps = 280;
      const p = 1.5*sin(phase*.7);
      const base = new Array(steps+1);
      for (let j=0; j<=steps; j++) {
        const t=j/steps*tau;
        base[j] = {
          x: 1.16*cos(t), y: .69*sin(t), twist: t*2-.65+.36*sin(p), t,
          radius: 141+14*cos(3*t+p)+10*sin(5*t-.6*p),
          width: 58+17*sin(3*t+.6*p), offset: 31*cos(2*t+p*.4)-5
        };
      }
      ctx.translate(-16,1);
      for (let i = 0; i < lines; i++) {
        const u = i / (lines-1);
        const a = tau*u;
        ctx.beginPath();
        for (let j=0; j<=steps; j++) {
          const b=base[j];
          const r=b.radius+b.width*cos(a+b.twist);
          const x=b.x*r+17*sin(a+2*b.t)+8*cos(b.t*6+a+p);
          const y=b.y*r+61*sin(a+b.twist)+b.offset;
          if(!j) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.strokeStyle=i>103 && i<114 ? 'rgba(207,94,41,.62)' : 'rgba(0,85,75,'+(.29+.32*(.5+.5*cos(a)))+')';
        ctx.lineWidth= i===109 ? 1.45 : .88;
        ctx.stroke();
      }
    } else if (mode === 1) {
      for(let i=0;i<115;i++){
        const u=i/114;
        ctx.beginPath();
        for(let j=0;j<=360;j++){
          const x=j/360, angle=x*tau;
          const height=136*Math.pow(sin(Math.PI*x),1.6);
          const y=height*(.7*sin(2.2*angle+u*4+phase)+.56*sin(3*angle-u*3.9+.35*phase))+(u-.5)*33;
          ctx.lineTo(556*(x-.5),y);
        }
        ctx.strokeStyle=i>36 && i<45?'#cb562fbd':'#006a5d8a';ctx.lineWidth=1;ctx.stroke();
      }
    } else {
      for(let i=0;i<96;i++){
        const u=i/95;
        ctx.beginPath();
        for(let j=0;j<=390;j++){
          const t=tau*j/390;
          const r=(.42+u*.58)*143*(1+.25*cos(6*t+phase+u*4)) + 12*sin(3*t-u+phase);
          ctx.lineTo(1.22*r*cos(t),r*sin(t));
        }
        ctx.closePath();ctx.strokeStyle=i>12 && i<20?'#c5522aab':'#00675d99';ctx.lineWidth=.95;ctx.stroke();
      }
    }
    ctx.restore();
  }
  function tick(now) {
    if (!last) last=now;
    if (now-last>=48) {
      phase+=Math.min(100,now-last)*.00025;
      last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);last=0;
    if (running && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function update() {
    const cn=document.documentElement.lang.startsWith('zh');
    caption.textContent=titles[mode][cn?1:0];
    counter.textContent='0'+(mode+1)+' / 03';
    toggle.setAttribute('aria-label', cn ? (running?'暂停图形动画':'播放图形动画') : (running?'Pause animation':'Play animation'));
    toggle.classList.toggle('paused',!running);
  }
  for (const btn of panel.querySelectorAll('[data-step]')) {
    btn.addEventListener('click',()=>{
      mode=(mode+Number(btn.dataset.step)+titles.length)%titles.length;
      phase=0;draw();update();
    });
  }
  toggle.addEventListener('click',()=>{running=!running;update();schedule();});
  motion.addEventListener('change',()=>{running=!motion.matches;update();schedule();});
  document.addEventListener('home:languagechange',update);
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();update();
})();
