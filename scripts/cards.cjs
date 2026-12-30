/*
 * Render the project headers at 3x with the banner's typeface.
 * npm install --no-save --package-lock=false @napi-rs/canvas@1.2.1 wawoff2@2.0.1 @fontsource/instrument-sans@6.0.0
 * node scripts/cards.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const out = path.join(__dirname, '../assets/projects');
const black = '#0b0b0b', paper = '#141414', white = '#f7f7f7', silver = '#bcbcbc', mid = '#808080', dark = '#4e4e4e';
const projects = [
  ['securelayer', 'SecureLayer', 'Safety checks for AI-generated PDFs', sheets],
  ['matchview', 'Old Trafford Matchview', 'A 3D view from your seat', stadium],
  ['credforge', 'CredForge', 'Sign-in security for a mock bank', dial]
];

// All three illustrations use one orthographic projection.
function drawing(ctx, small) {
  const point = ([x,y,z=0]) => [(x-y)*0.866, (x+y)*0.43-z];
  function line(points, color=mid, width=1, fill=null) {
    ctx.beginPath();
    points.map(point).forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (fill) {
      ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
    }
    ctx.strokeStyle=color; ctx.lineWidth=width*(small?1.55:1); ctx.stroke();
  }
  function ring(r,z,color,width,fill=null) {
    line(Array.from({length:97},(_,i) => polar(r,i/96,z)),color,width,fill);
  }
  return {line, ring};
}
const polar = (r,t,z) => [r*Math.cos(t*2*Math.PI), r*Math.sin(t*2*Math.PI), z];

function sheets({line}) {
  for (const z of [-21,-9,3,15]) {
    const front = z===15;
    line([[-34,-44,z],[15,-44,z],[34,-25,z],[34,44,z],[-34,44,z]],
         front ? white : mid,1.25,front ? paper : black);
  }
  line([[15,-44,15],[15,-25,15],[34,-25,15]],silver,1.1,'#333333');
  line([[-22,-26,15],[0,-26,15]],white,2.6);
  for (let i=0;i<5;i++) {
    const y=-8+i*8;
    line([[-22,y,15],[i===4 ? 6 : 21,y,15]],silver,1.15);
  }
}

function stadium({line,ring}) {
  const bowl = (w,h,z,d) => [[-w+d,-h,z],[w-d,-h,z],[w,-h+d,z],[w,h-d,z],
    [w-d,h,z],[-w+d,h,z],[-w,h-d,z],[-w,-h+d,z]];
  const top = bowl(55,38,11,10);
  for (let z=-7;z<=10;z+=3) line(bowl(55,38,z,10),z===-7?mid:dark,0.9,black);
  for (const [x,y] of top) line([[x,y,11],[x,y,-7]],mid,1);
  line(top,silver,1.3,paper);
  for (let i=1;i<=4;i++) line(bowl(55-i*3,38-i*3,11-i*0.8,10-i),i===4?silver:dark,0.95,black);
  const inner=bowl(43,26,7.8,6);
  top.forEach(([x,y,z],i)=>line([[x,y,z],inner[i]],mid,1));
  const z=6;
  line([[-35,-20,z],[35,-20,z],[35,20,z],[-35,20,z]],white,1.15,paper);
  line([[0,-20,z],[0,20,z]],silver,1);
  ring(6.8,z,silver,1);
  for (const sign of [1,-1]) line([[35*sign,-11,z],[25*sign,-11,z],[25*sign,11,z],[35*sign,11,z]],silver,1);
}

function dial({line,ring}) {
  for(const z of [-18,-14,-10,-6]) ring(52,z,z===-18?silver:dark,1,black);
  ring(52,-4,silver,1.25,paper);
  for (let i=0;i<60;i++) {
    const major=i%5===0;
    line([polar(48,i/60,-4),polar(major?39:44,i/60,-4)],major?white:mid,major?1.6:1);
  }
  ring(32,-4,mid,1,black);
  for (let z=-2;z<20;z++) ring(26,z,dark,0.7,paper);
  for (let i=0;i<22;i++) line([polar(26,i/44-0.125,-2),polar(26,i/44-0.125,20)],mid,0.8);
  ring(26,20,white,1.25,'#202020');
  ring(21,20,dark,0.95);
  line([polar(10,0.67,20),polar(24,0.67,20)],white,2.3);
}

function render([id,title,description,illustrate],small) {
  const [w,h,pad] = small ? [390,104,18] : [880,128,34];
  const c=createCanvas(w*3,h*3), ctx=c.getContext('2d');
  ctx.scale(3,3);
  ctx.beginPath(); ctx.roundRect(0.6,0.6,w-1.2,h-1.2,small?10:13);
  ctx.fillStyle=black;ctx.fill();ctx.strokeStyle='#373737';ctx.lineWidth=1.2;ctx.stroke();
  ctx.textAlign='left';
  function text(s,size,spacing,y,ink) {
    ctx.font=size+'px Instrument';
    ctx.letterSpacing=spacing*size+'px';
    ctx.fillStyle=ink;
    const width=ctx.measureText(s).width;
    if (width+pad>w-(small?98:205)) throw Error('Text overflows: '+s+' '+width);
    ctx.fillText(s,pad,y);
  }
  text(title,small?24:38,-0.042,small?46:60,white);
  text(description,small?15:20,-0.015,small?73:94,silver);
  ctx.translate(w-(small?52:110),h/2+(small?0:-1));
  const scale=small?0.54:0.92;
  ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  illustrate(drawing(ctx,small));
  fs.writeFileSync(path.join(out,id+(small?'-mobile':'')+'.png'),c.toBuffer('image/png'));
}

(async()=>{
  const font = require.resolve('@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2');
  GlobalFonts.register(Buffer.from(await require('wawoff2').decompress(fs.readFileSync(font))),'Instrument');
  fs.mkdirSync(out,{recursive:true});
  for(const project of projects) for(const small of [false,true]) render(project,small);
})();
