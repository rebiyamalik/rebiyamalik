/* Opening animation is intentionally replayed for every document load, even deep links. */
(() => {
  const template = document.getElementById('ri-opening-template');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!template) return;
  const dialog = template.content.firstElementChild.cloneNode(true);
  const skip = dialog.querySelector('.ri-skip');
  const keyboard = dialog.querySelector('.ri-keyboard');
  for (let i = 0; i < 66; i++) keyboard.appendChild(document.createElement('span'));
  document.body.appendChild(dialog);
  let closed = false;
  let timer;
  function finish() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    dialog.style.opacity = '0';
    const delay = reduced.matches ? 0 : 400;
    setTimeout(() => {
      if (dialog.open) dialog.close();
      dialog.remove();
      document.dispatchEvent(new Event('ri-intro-finished'));
    }, delay);
  }
  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', event => { event.preventDefault(); finish(); });
  try {
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open','');
  } catch {
    dialog.setAttribute('open','');
  }
  timer = setTimeout(finish, reduced.matches ? 1800 : 5150);
  window.addEventListener('pagehide', () => {
    clearTimeout(timer);
    if (dialog.open && dialog.close) dialog.close();
    dialog.remove();
  }, {once:true});
})();

/* Eyes are precisely registered to the original transparent WebP, not a substitute.
   No image is modified; only the exposed eye areas are redrawn while they move. */
(() => {
  const art = document.querySelector('.ri-art');
  const canvas = art?.querySelector('canvas');
  if (!canvas || !window.Path2D) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const eyes = [
    {x:468.3,y:132.8,r:6.0, left:454.8,right:480.0,lo:137.0,hi:134.7,
     shape:new Path2D('M454.8 137 C460.2 127.1 471.5 125.6 479.8 134.7 C470.8 139.5 461.4 140.7 454.8 137Z'),
     color1:'#f7e6d9',color2:'#b38470',skin:'#e8aa8c',skinShadow:'#c78263'},
    {x:524.2,y:121.5,r:6.45,left:511.4,right:535.8,lo:128,hi:119.7,
     shape:new Path2D('M511.4 128 C516.9 118.1 525.8 114.1 535.8 119.7 C531.4 125.8 520.7 129.9 511.4 128Z'),
     color1:'#f9eadd',color2:'#b78a77',skin:'#efb594',skinShadow:'#d39072'}
  ];
  function circle(x,y,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function drawEye(e,x,y,blink) {
    const px=e.x+x*3.4, py=e.y+y*1.7;
    ctx.save();
    ctx.clip(e.shape);
    const sclera=ctx.createRadialGradient(e.x,e.y+3,3,e.x,e.y+2,15);
    sclera.addColorStop(0,'#fff7ef');sclera.addColorStop(.72,e.color1);sclera.addColorStop(1,e.color2);
    ctx.fillStyle=sclera;ctx.fillRect(e.left-3,e.y-12,35,27);
    const iris=ctx.createRadialGradient(px,py+2,.7,px,py,e.r);
    iris.addColorStop(0,'#190c09');iris.addColorStop(.55,'#563022');
    iris.addColorStop(.8,'#875b45');iris.addColorStop(.96,'#3d2218');iris.addColorStop(1,'#2a160f');
    circle(px,py,e.r,iris);
    for (let i=0;i<28;i++){
      const a=i*2.39996;
      ctx.beginPath();ctx.moveTo(px+3.4*Math.cos(a),py+3.4*Math.sin(a));
      ctx.lineTo(px+(e.r-.7)*Math.cos(a),py+(e.r-.7)*Math.sin(a));
      ctx.strokeStyle='rgba(204,145,104,.18)';ctx.lineWidth=.33;ctx.stroke();
    }
    circle(px,py,3.3,'#160b08');circle(px-1.6,py-2.8,1.12,'#fff9f0');circle(px+2.5,py+1.7,.45,'#fff7dfad');
    const shadow=ctx.createLinearGradient(0,e.y-7,0,e.y+3);
    shadow.addColorStop(0,'#29120bc0');shadow.addColorStop(1,'#2a150900');
    ctx.fillStyle=shadow;ctx.fillRect(e.left-2,e.y-10,30,20);
    if (blink>.01) {
      const top=e.y-11, lidY=top+(e.y+20-top)*blink;
      const lid=new Path2D();
      lid.moveTo(e.left-2,e.lo-1);
      lid.quadraticCurveTo(e.x,lidY,e.right+1,e.hi-.4);
      const skin=new Path2D(lid);
      skin.lineTo(e.right+6,top-7);skin.lineTo(e.left-7,top-7);skin.closePath();
      ctx.save();ctx.clip(skin);
      const g=ctx.createLinearGradient(0,top,0,e.y+9);
      g.addColorStop(0,e.skinShadow);g.addColorStop(.67,e.skin);g.addColorStop(1,e.skinShadow);
      ctx.fillStyle=g;ctx.fillRect(e.left-6,top-8,40,37);ctx.restore();
      ctx.strokeStyle='#311b14';ctx.lineWidth=1.45;ctx.stroke(lid);
    }
    ctx.restore();
  }
  let visible=true, raf=0, x=0,y=0,tx=0,ty=0, last=0, blinkStart=performance.now()+2300;
  const clear=()=>ctx.clearRect(448,109,94,35);
  function eligible(){return visible&&!document.hidden&&!reduce.matches&&!document.querySelector('#ri-intro[open]')}
  function reset(){
    if (raf) cancelAnimationFrame(raf);
    raf=0;clear();
  }
  function sync(){
    if(!eligible()){reset();return;}
    if(!raf){blinkStart=performance.now()+2000;raf=requestAnimationFrame(frame);}
  }
  function frame(t){
    raf=0;
    if(!eligible()){clear();return}
    if (t-last>2400) { tx=0;ty=0; }
    x+=(tx-x)*.17;y+=(ty-y)*.17;
    const phase=(t-blinkStart)/155;
    const blink=phase>=0&&phase<2?Math.sin(phase*Math.PI/2):0;
    if (phase>=2) blinkStart=t+2500+Math.random()*2200;
    clear();
    if(Math.abs(x)>.025||Math.abs(y)>.025||blink>.005){
      eyes.forEach(e=>drawEye(e,x,y,blink));
    }
    raf=requestAnimationFrame(frame);
  }
  function follow(e){
    if(!eligible())return;
    const r=art.getBoundingClientRect();
    const cx=r.left+r.width*496/1024, cy=r.top+r.height*128/1536;
    tx=Math.tanh((e.clientX-cx)/Math.max(120,r.width*.23));
    ty=Math.tanh((e.clientY-cy)/Math.max(90,r.height*.13));
    last=performance.now();
    sync();
  }
  window.addEventListener('pointermove',follow,{passive:true});
  window.addEventListener('pointerdown',follow,{passive:true});
  document.addEventListener('pointerleave',()=>{tx=0;ty=0;});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('ri-intro-finished',sync);
  reduce.addEventListener?.('change',sync);
  if(window.IntersectionObserver) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art.parentElement);
  sync();
})();
