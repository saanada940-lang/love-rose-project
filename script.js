const canvas = document.getElementById('roseCanvas');
const ctx = canvas.getContext('2d', { alpha: false });
const message = document.getElementById('message');
let W = 0, H = 0, DPR = 1, start = performance.now();

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener('resize', resize); resize();

// Short expressions of love in several writing systems. They are repeated
// across the surface to create the dense, word-built look of the reference.
const loveWords = [
 'I love you','Je t’aime','Te amo','Ich liebe dich','Ti amo','愛してる','사랑해','我爱你','我愛你','Я тебя люблю',
 'أنا أحبك','मैं तुमसे प्यार करता हूँ','मैं तुमसे प्यार करती हूँ','Eu te amo','Ik hou van jou','Kocham cię','Seni seviyorum',
 'Σ’ αγαπώ','אני אוהב אותך','אני אוהבת אותך','ฉันรักคุณ','Mahal kita','Nakupenda','Ngiyakuthanda','Aishiteru',
 'Volim te','Jeg elsker dig','Jeg elsker deg','Rakastan sinua','Szeretlek','Te iubesc','愛してるよ','ผมรักคุณ','ฉรักคุณ',
 'Minä rakastan sinua','T’estimo','Quérote','Amo-te','Ljubim te','Miluji tě','Ik hâld fan dy','Kocham Ciebie',
 'Тебя люблю','Ես քեզ սիրում եմ','მიყვარხარ','Seni seviyorum','دوستت دارم','હું તને પ્રેમ કરું છું','நான் உன்னை காதலிக்கிறேன்',
 'நான் உன்னை நேசிக்கிறேன்','ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ','මම ඔයාට ආදරෙයි','ฉันรักเธอ','Anh yêu em','Em yêu anh',
 'Saya cinta kamu','Aku cinta kamu','Mwen renmen ou','Aroha ahau ki a koe','Ke a go rata','Mo nifẹ rẹ','Ndagukunda',
 'Mi amas vin','Të dua','Te iubesc mult','Ljubim te','Volim te puno','Ik hou van je','I love you so much'
];

const rand = (a,b) => a + Math.random()*(b-a);
const pick = a => a[(Math.random()*a.length)|0];
const particles = [];
const petals = [
  { count: 6, length: 1.03, width: .48, radius: .02, z: .05, tilt: -.12 },
  { count: 8, length: .91, width: .43, radius: .22, z: -.02, tilt: -.04 },
  { count: 10, length: .77, width: .37, radius: .40, z: -.10, tilt: .05 },
  { count: 12, length: .61, width: .31, radius: .54, z: -.18, tilt: .12 },
  { count: 9, length: .42, width: .25, radius: .62, z: -.23, tilt: .18 }
];

// Build thousands of tiny word-points over curved petal surfaces.
for (let layer=0; layer<petals.length; layer++) {
  const p = petals[layer];
  for (let petal=0; petal<p.count; petal++) {
    const angle = petal/p.count*Math.PI*2 + layer*.29;
    for (let i=0; i<210; i++) {
      const u = Math.pow(Math.random(), .78);
      const v = rand(-1,1);
      const edge = Math.sin(Math.PI*u);
      const radial = p.radius + u*p.length;
      const side = v*p.width*edge;
      const x = Math.cos(angle)*radial - Math.sin(angle)*side;
      const y = Math.sin(angle)*radial + Math.cos(angle)*side;
      const z = p.z + .22*edge + .13*(1-v*v)*edge + p.tilt*u;
      particles.push({ x, y, z, word: pick(loveWords), size: rand(5.2,8.3), hue: rand(-8,12), layer, delay: rand(0,.8) });
    }
  }
}
// Inner curled petals make the centre feel denser and more rose-like.
for (let i=0;i<900;i++) {
  const a = i*2.39996, r = .04 + .42*Math.sqrt(i/900);
  particles.push({x:Math.cos(a)*r,y:Math.sin(a)*r,z:.18+Math.sin(a*1.7)*.09,word:pick(loveWords),size:rand(5,8),hue:rand(-8,10),layer:5,delay:rand(0,.7)});
}

// Stem, leaves and a few word particles running down them.
const greenParts = [];
for(let i=0;i<900;i++) {
  const t=Math.random();
  greenParts.push({kind:'stem',t,x:rand(-.035,.035),y:-.28-t*1.55,z:rand(-.035,.035),word:pick(['love','amor','amour','любовь','حب','愛','LOVE','te amo']),size:rand(5,7)});
}
for(const side of [-1,1]) for(let i=0;i<300;i++) {
  const u=Math.random(), v=rand(-1,1), length=.63;
  greenParts.push({kind:'leaf',x:side*(.04+u*length),y:-1.03-u*.25+Math.sin(u*Math.PI)*v*.22,z:v*.16,word:pick(loveWords),size:rand(5,7)});
}

function rotate(point, ry, rx) {
  const cy=Math.cos(ry), sy=Math.sin(ry), cx=Math.cos(rx), sx=Math.sin(rx);
  const x=point.x*cy-point.z*sy, z=point.x*sy+point.z*cy;
  return {x, y:point.y*cx-z*sx, z:point.y*sx+z*cx};
}
function project(p, scale, cx, cy) {
  const camera=4.6, k=camera/(camera-p.z);
  return {x:cx+p.x*scale*k,y:cy-p.y*scale*k,depth:p.z,k};
}
function drawBackground() {
  ctx.fillStyle='#020103'; ctx.fillRect(0,0,W,H);
  // Fine distant specks, like the faint code/noise in the reference.
  for(let i=0;i<90;i++) {
    const x=(i*173.31)%W, y=(i*97.17)%H;
    ctx.fillStyle=`rgba(190,105,157,${.04+((i%5)/100)})`;
    ctx.fillRect(x,y,1,1);
  }
}
function drawGlitch(time) {
  const amount=Math.max(0,1-time/3.1);
  if(amount<=0) return;
  ctx.save(); ctx.globalAlpha=amount*.85;
  for(let i=0;i<85;i++) {
    const y=rand(H*.22,H*.76), x=rand(W*.13,W*.87);
    ctx.fillStyle=pick(['#ed6db5','#b34b9b','#4ad9a0','#e8a5cf']);
    ctx.font=`${rand(7,12)}px monospace`;
    ctx.fillText(pick(loveWords),x+rand(-60,60),y+rand(-2,2));
  }
  ctx.restore();
}
function render(now) {
  const elapsed=(now-start)/1000;
  drawBackground(); drawGlitch(elapsed);
  const reveal=Math.min(1,Math.max(0,(elapsed-1.1)/3.8));
  const spin=elapsed*.22;
  const scale=Math.min(W*.31,H*.31,300);
  const cx=W*.5, cy=H*.49;
  const rx=-.12+Math.sin(elapsed*.34)*.09;
  const projected=[];
  for(const p of particles) {
    const appear=Math.max(0,Math.min(1,(reveal-p.delay*.15)*1.5));
    if(appear<=0) continue;
    const q=rotate({x:p.x*appear,y:p.y*appear,z:p.z*appear},spin,rx);
    projected.push({...project(q,scale,cx,cy),word:p.word,size:p.size,hue:p.hue,alpha:appear,layer:p.layer});
  }
  projected.sort((a,b)=>a.depth-b.depth);
  for(const p of projected) {
    const depthAlpha=Math.max(.38,Math.min(1,.72+p.depth*.12));
    ctx.globalAlpha=p.alpha*depthAlpha;
    const light=Math.max(0,Math.min(1,(p.depth+1.2)/2.5));
    const hue=326+p.hue;
    ctx.fillStyle=`hsl(${hue},${55+light*22}%,${48+light*23}%)`;
    ctx.shadowColor=`hsla(${hue},90%,65%,.45)`; ctx.shadowBlur=2.2;
    ctx.font=`${Math.max(4,p.size*p.k*(scale/300))}px Georgia,serif`;
    ctx.fillText(p.word,p.x,p.y);
  }
  ctx.shadowBlur=0;
  // Green stem and leaves, drawn as fine glowing word strands.
  for(const p of greenParts) {
    const q=rotate(p,spin,rx), s=project(q,scale,cx,cy);
    ctx.globalAlpha=reveal*.9;
    ctx.fillStyle=p.kind==='stem'?'#56d79b':'#3cb985';
    ctx.shadowColor='#28c987'; ctx.shadowBlur=3;
    ctx.font=`${Math.max(4,p.size*s.k*(scale/300))}px Georgia,serif`;
    ctx.fillText(p.word,s.x,s.y);
  }
  ctx.shadowBlur=0; ctx.globalAlpha=1;
  if(elapsed>7.5) message.classList.add('show');
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
