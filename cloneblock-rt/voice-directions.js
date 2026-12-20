/* Experiment 1B, geometry.json. Each value is the median of 12 native
   waveform-gradient angles in degrees, direct 48 to 24 kHz path. */
(() => {
  'use strict';
  const angles = [[0.0,89.78673267890872,48.67054601891573,72.6709736865766,89.04536490797844,89.71519141600335,90.10549914166711,89.90216774448479,90.24105310480059],[89.78673267890872,0.0,89.99765346398638,89.93531990413942,89.16305369100309,88.2273474716844,83.63207860746918,89.83807619740188,89.88871483127829],[48.67054601891573,89.99765346398638,0.0,68.63375099588298,90.72810055506248,90.44573387609094,90.3622112855696,89.89267533139181,90.2721198973913],[72.6709736865766,89.93531990413942,68.63375099588298,0.0,90.16554104515438,90.37307217111186,90.36535467726719,89.46007492831828,89.99692521599911],[89.04536490797844,89.16305369100309,90.72810055506248,90.16554104515438,0.0,72.03189960892036,88.37447941011166,90.01711156804518,90.83091322396788],[89.71519141600335,88.2273474716844,90.44573387609094,90.37307217111186,72.03189960892036,0.0,87.37081643466986,90.05478448248257,89.87215202677082],[90.10549914166711,83.63207860746918,90.3622112855696,90.36535467726719,88.37447941011166,87.37081643466986,0.0,89.98507234250555,88.52586548532283],[89.90216774448479,89.83807619740188,89.89267533139181,89.46007492831828,90.01711156804518,90.05478448248257,89.98507234250555,0.0,89.89457549769799],[90.24105310480059,89.88871483127829,90.2721198973913,89.99692521599911,90.83091322396788,89.87215202677082,88.52586548532283,89.89457549769799,0.0]];
  const byId = id => document.getElementById(id);
  const svg = byId('direction-sphere');
  if (!svg) return;
  const rows = [...document.querySelectorAll('#angle-readings button')];
  const names = rows.map(row => row.firstElementChild.textContent);
  const short = ['Seed-VC','Qwen3','CosyVoice','Chatterbox','F5-TTS','VoxCPM2','Fish S2','FreeVC','OpenVoice'];
  const zh = () => document.documentElement.lang === 'zh-CN';
  const {cos,sin,PI} = Math;
  const rad = PI / 180;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spin = byId('spin');
  let running = !reduced.matches, visible = false, request = 0, last = 0;
  let w, h, r, ox, oy, narrow, drag, hover = -1, peer = -1;
  let anchor = 0, yaw = .1, tilt = .65, roll = .29;
  let vectors, nearest, moved = false;
  function attrs(el, props) {
    for (const key in props) el.setAttribute(key,props[key]);
    return el;
  }
  function make(parent, type, props = {}) {
    const n = document.createElementNS('http://www.w3.org/2000/svg',type);
    parent.appendChild(n);
    return attrs(n,props);
  }
  const grid = byId('sphere-grid');
  const circles = [];
  for(let i = -2; i <= 2; i++) {
    const t = i * PI / 6;
    circles.push({line:make(grid,'polyline'), at:a => [cos(t)*cos(a),sin(t),cos(t)*sin(a)]});
  }
  for(let i = 0; i < 7; i++){
    const t = i * PI / 7;
    circles.push({line:make(grid,'polyline'), at:a => [cos(t)*cos(a),sin(a),sin(t)*cos(a)]});
  }
  const sector = make(byId('sphere-axis'),'path',{class:'angle-slice'});
  const arcLabel = make(byId('sphere-axis'),'text',{'text-anchor':'middle',class:'arc-value'});
  const marks = rows.map((row, i) => {
    const group = make(byId('sphere-arrows'),'g',{'data-vector':i});
    const line = make(group,'line',{'stroke-linecap':'round'});
    const tip = make(group,'polygon');
    const hit = make(group,'line',{stroke:'transparent','stroke-width':16});
    const tag = make(byId('sphere-tags'),'g',{'data-vector':i});
    const guide = make(tag,'path',{fill:'none','pointer-events':'none'});
    const box = make(tag,'rect',{height:23,rx:4});
    const label = make(tag,'text',{'text-anchor':'middle','dominant-baseline':'central'});
    row.addEventListener('click', () => select(i));
    for(const kind of ['pointerenter','focus']) row.addEventListener(kind,e => {
      if(e.pointerType === 'touch') return;
      peer = i;
      refresh();
    });
    for(const kind of ['pointerleave','blur']) row.addEventListener(kind,()=>{peer=-1;refresh();});
    return {group,line,tip,hit,tag,guide,box,label,i};
  });
  make(byId('sphere-arrows'),'circle',{r:4,fill:'#132c42',class:'origin'});
  // A projection cannot preserve every pair in 3D. Keep all eight
  // polar angles exact. Space longitudes to make the rays legible.
  function arrange() {
    const rest = rows.map((_,i)=>i).filter(i=>i!==anchor);
    nearest = rest.reduce((a,b)=>angles[anchor][a] < angles[anchor][b] ? a : b);
    const order = [nearest,...rest.filter(i=>i!==nearest)];
    const phi = rows.map((_,i)=>order.indexOf(i)*PI/4);
    // Also keep the Seed/Cosy pair exact away from either pole.
    if(anchor !== 0 && anchor !== 2) {
      const a=angles[anchor][0]*rad,b=angles[anchor][2]*rad;
      const d=Math.acos((cos(angles[0][2]*rad)-cos(a)*cos(b))/(sin(a)*sin(b)));
      const first = nearest === 2 ? 2 : 0, second = 2 - first;
      const neighbor = order[(order.indexOf(first)+1)%8];
      phi[neighbor] = phi[second];
      phi[second] = phi[first]+d;
    }
    vectors = angles[anchor].map((value,i)=>{
      const t = value*rad;
      return [sin(t)*cos(phi[i]),cos(t),sin(t)*sin(phi[i])];
    });
  }
  function project([x,y,z]) {
    const u = x*cos(yaw)-z*sin(yaw), v = x*sin(yaw)+z*cos(yaw);
    const b = y*cos(tilt)-v*sin(tilt);
    return [ox+r*(u*cos(roll)-b*sin(roll)),oy-r*(u*sin(roll)+b*cos(roll)),v*cos(tilt)+y*sin(tilt)];
  }
  function face() {
    const active = hover < 0 ? anchor : hover;
    const other = peer >= 0 && peer !== anchor ? peer : hover >= 0 && hover !== anchor ? hover : nearest;
    return {active,other};
  }
  function refresh() {
    const {active,other} = face();
    const ref = zh() ? '基准' : 'Reference';
    rows.forEach((row,i) => {
      const val = angles[active][i];
      const txt = i===active ? ref : val.toFixed(2)+'°';
      row.lastElementChild.textContent=txt;
      row.style.setProperty('--angle',Math.min(100,val/120*100)+'%');
      row.classList.toggle('reading',i===active);
      row.classList.toggle('near',i!==active && val<60);
      row.classList.toggle('comparing',active===anchor && i===other);
      attrs(row,{'aria-pressed':i===anchor,'aria-label':names[i]+' · '+txt});
    });
    spin.textContent = running ? (zh()?'暂停':'Pause') : (zh()?'旋转':'Rotate');
    svg.dataset.reference = names[anchor];
    draw();
    schedule();
  }
  function draw() {
    if(!r) return;
    const {other} = face();
    for(const g of circles) {
      const pts = [];
      for(let k=0;k<=56;k++){
        const [x,y]=project(g.at(k*PI/28));
        pts.push(x.toFixed(1)+','+y.toFixed(1));
      }
      g.line.setAttribute('points',pts.join(' '));
    }
    const theta = angles[anchor][other]*rad;
    const at = t => vectors[other].map((v,i)=> (vectors[anchor][i]*sin(theta-t)+v*sin(t))/sin(theta));
    const arc = Array.from({length:27},(_,i)=>project(at(theta*i/26).map(v=>v*.5)));
    sector.setAttribute('d','M'+ox+','+oy+arc.map(([x,y])=>'L'+x.toFixed(1)+','+y.toFixed(1)).join('')+'Z');
    const [tx,ty] = project(at(theta/2).map(v=>v*.67));
    attrs(arcLabel,{x:tx,y:ty+4,visibility:Math.hypot(tx-ox,ty-oy)<r*.3?'hidden':'visible'});
    arcLabel.textContent=angles[anchor][other].toFixed(2)+'°';
    attrs(svg.querySelector('.origin'),{cx:ox,cy:oy});
    const sides=[[],[]];
    marks.forEach(m=>{
      const i=m.i, [x,y,z]=project(vectors[i]);
      const emphasis = i===anchor || i===other;
      const color = i===anchor ? '#087c82' : i===other ? '#b94d38' : '#314e61';
      const size = emphasis ? 12 : 9;
      const a = Math.atan2(y-oy,x-ox);
      const d = Math.max(0,Math.hypot(x-ox,y-oy)-size*.85);
      const lx=ox+cos(a)*d, ly=oy+sin(a)*d;
      attrs(m.line,{x1:ox,y1:oy,x2:lx,y2:ly,stroke:color,'stroke-width':emphasis?3.2:1.7,
        'stroke-dasharray':z<0?'4 3':'none',opacity:emphasis?1:z<0?.56:.86});
      attrs(m.hit,{x1:ox+(x-ox)*.25,y1:oy+(y-oy)*.25,x2:x,y2:y});
      attrs(m.tip,{fill:color,points:'0,0 '+(-size)+','+(-size*.44)+' '+(-size)+','+(size*.44),transform:'translate('+x+' '+y+') rotate('+(a/rad)+')'});
      const s = x<ox ? -1 : 1;
      m.x=x;m.y=y;m.s=s;m.color=color;m.emphasis=emphasis;
      sides[s<0?0:1].push(m);
    });
    // Place labels in two non-overlapping lanes while the globe turns.
    for(const side of sides) {
      side.sort((a,b)=>a.y-b.y);
      let start=16;
      side.forEach((m,i)=>{
        const j=m.i, ww=m.width;
        const yy=Math.min(h-16-(side.length-i-1)*30,Math.max(start,oy+(m.y-oy)*1.095));
        const xx=ox+m.s*(ox-ww/2-5);
        start=yy+30;
        const end=xx-m.s*(ww/2+3);
        attrs(m.guide,{d:'M'+m.x+' '+m.y+' L'+end+' '+yy,stroke:m.emphasis?m.color:'#93aaaf','stroke-dasharray':'2 3'});
        attrs(m.box,{x:xx-ww/2,y:yy-11.5,width:ww,fill:m.emphasis?m.color:'#fff','stroke':m.emphasis?m.color:'#d5e1e0'});
        attrs(m.label,{x:xx,y:yy,fill:m.emphasis?'#fff':'#17344a'});
      });
    }
  }
  function resize() {
    w=Math.max(240,svg.getBoundingClientRect().width);
    narrow=w<510;
    h=narrow?Math.max(278,w*.78):435;
    ox=w/2;oy=h/2;
    r=Math.min(h*.435,w*(narrow?.292:.302));
    attrs(svg,{viewBox:'0 0 '+w+' '+h});
    svg.style.height=h+'px';
    attrs(byId('sphere-rim'),{cx:ox,cy:oy,r});
    marks.forEach(m=>{
      m.label.textContent=narrow?short[m.i]:names[m.i];
      m.label.style.fontSize=(w<355?11:narrow?12:13)+'px';
      m.width=Math.ceil(m.label.getComputedTextLength())+(narrow?9:16);
    });
    refresh();
  }
  function select(i) {
    anchor=i; peer=hover=-1; running=false;
    yaw=.1;tilt=.65;roll=.29;
    arrange();refresh();
  }
  function schedule() {
    if(visible && running && !document.hidden && !drag && hover<0 && peer<0 && !request)
      request=requestAnimationFrame(tick);
  }
  function tick(t) {
    request=0;
    if(!visible || !running || document.hidden || drag || hover>=0 || peer>=0) return;
    if(t-last>=32) {
      yaw+=Math.min(60,t-last)*.00012;
      last=t;draw();
    }
    schedule();
  }
  function where(e) {
    const g=e.target.closest('[data-vector]');
    return g?Number(g.dataset.vector):-1;
  }
  svg.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0) return;
    drag={x:e.clientX,y:e.clientY,yaw,tilt,idx:where(e),id:e.pointerId};
    moved=false;
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove',e=>{
    if(!drag) {
      const idx=e.pointerType==='touch'?-1:where(e);
      if(idx!==hover){hover=idx; refresh();}
      return;
    }
    if(e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved&&Math.hypot(dx,dy)<4)return;
    moved=true;running=false;hover=-1;
    yaw=drag.yaw+dx*.011;
    tilt=Math.max(-1.42,Math.min(1.42,drag.tilt-dy*.009));
    refresh();
  });
  svg.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const pick=drag.idx;
    drag=null;
    if(!moved&&pick>=0)select(pick);
    else refresh();
  });
  svg.addEventListener('pointercancel',()=>{drag=null;refresh();});
  svg.addEventListener('pointerleave',()=>{hover=-1;refresh();});
  spin.addEventListener('click',()=>{running=!running;refresh();});
  byId('reset-orbit').addEventListener('click',()=>{select(0);running=!reduced.matches;refresh();});
  document.addEventListener('cloneblock:languagechange',refresh);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{if(reduced.matches)running=false;refresh();});
  // A link in the original listening examples leads into this disclosure.
  function revealComparison() {
    if(location.hash !== '#beat-04' && location.hash !== '#perception') return;
    const target = byId(location.hash.slice(1));
    const drawer = target.closest('details');
    if(!drawer.open) {
      drawer.open = true;
      target.scrollIntoView({behavior:'instant'});
    }
  }
  window.addEventListener('hashchange',revealComparison);
  document.querySelector('a[href="#beat-04"]').addEventListener('click',()=>{
    byId('beat-04').closest('details').open=true;
  });
  revealComparison();
  arrange();resize();
  new ResizeObserver(resize).observe(svg.parentElement);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(svg);
})();
