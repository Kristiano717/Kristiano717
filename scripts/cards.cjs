/*
 * Rebuild from the repo root with node scripts/cards.cjs
 * npm install --no-save --package-lock=false @napi-rs/canvas@1.2.1 wawoff2@2.0.1 @fontsource/instrument-sans@6.0.0
 */
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas, GlobalFonts, SvgExportFlag } = require('@napi-rs/canvas');
const out = path.join(__dirname, '../assets/projects');
const black='#0b0b0c', white='#fafafa', light='#c9cbd0', grey='#84878e', dim='#46474c';
const many = (n, make) => Array.from({length:n}, (_,i) => make(i)).join('');
const round = v => +v.toFixed(2);
const point = (x,y) => `${round(x)},${round(y)}`;
const stroke = (d, color=dim, width=1, attr='') =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" ${attr}/>`;
const dot = (x,y,r,fill=white,attr='') =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${fill}" ${attr}/>`;
const group = (transform,content) => `<g transform="${transform}">${content}</g>`;
const anim = (name,content) => `<g class="${name}">${content}</g>`;

// Motion lives entirely inside the image. With CSS disabled or reduced motion
// requested, the geometry shows one complete state of each illustration.
function layers() {
  const page = (y,index) => group(`translate(12 ${y}) skewX(52)`,
    `<rect width="142" height="35" rx="2" fill="#121315" fill-opacity=".8" stroke="${index===0?grey:dim}"/>`+
    stroke('M12 8H52',light,1.5)+
    many(4,i=>stroke(`M12 ${14+i*4}h${[75,85,69,78][i]}`,'#5b5d63',.9))+
    (index===1 ? anim('attachment',`<rect x="105" y="9" width="23" height="18" stroke="${white}" fill="#35363a"/>`+
      stroke('M110 15H123M110 20H118',light,.9)) :
      stroke('M103 8H130M103 13H123',grey,.9)));
  const bridge=stroke('M12 13V78M57 48V113M199 48V113M154 13V78',dim,.8,'stroke-dasharray="2 4"');
  const beam=group('translate(86 0)',anim('scan',
    stroke('M0 13L45 48V113L0 78Z','#9fa3ad',.8,'fill="#d5d7df" fill-opacity=".12"')+
    many(3,i=>stroke(`M0 ${13+i*32.5}l45 35`,white,1.45)+dot(45,48+i*32.5,1.9))));
  const verified=group('translate(239 65)',
    dot(0,0,22,'none',`stroke="${dim}" stroke-dasharray="1 4.76"`)+
    dot(0,0,15,black,`stroke="${grey}"`)+
    anim('ready',stroke('M-6 0l4 4 8-9',white,1.8))+
    anim('ping',dot(0,0,15,'none',`stroke="${light}"`)));
  return {
    art:bridge+page(78,2)+page(45.5,1)+page(13,0)+beam+
      stroke('M199 65H224',grey,.9,'stroke-dasharray="2 3"')+
      anim('packet',dot(224,65,2.2))+verified,
    css:`
    @keyframes scan {
      0%,5%{transform:translateX(-72px);opacity:0}
      10%{opacity:1}
      56%{transform:translateX(68px);opacity:1}
      62%,100%{transform:translateX(68px);opacity:0}
    }
    @keyframes attachment {0%,41%{opacity:1}47%,92%{opacity:0}100%{opacity:1}}
    @keyframes packet {
      0%,55%{transform:translateX(-25px);opacity:0}
      57%{opacity:1}69%{transform:translateX(0);opacity:1}71%,100%{opacity:0}
    }
    @keyframes ready {0%,67%{opacity:0}72%,93%{opacity:1}100%{opacity:0}}
    @keyframes ping {
      0%,68%{opacity:0;transform:scale(1)}
      70%{opacity:.8}89%,100%{opacity:0;transform:scale(1.75)}
    }
    .scan{animation:scan 6s linear infinite}
    .attachment{animation:attachment 6s linear infinite}
    .packet{animation:packet 6s linear infinite}
    .ready{animation:ready 6s ease infinite}
    .ping{animation:ping 6s ease-out infinite}`
  };
}

function stadium() {
  // Axonometric seating tiers around a 105 x 68 pitch.
  const project=(x,y,z=0)=>point(134+1.16*x-.82*y,65+.224*x+.54*y-z);
  function bowl(w,h,z) {
    const d=11;
    return [[-w+d,-h],[w-d,-h],[w,-h+d],[w,h-d],[w-d,h],[-w+d,h],[-w,h-d],[-w,-h+d]]
      .map(([x,y])=>project(x,y,z));
  }
  const outline=(w,h,z)=>'M'+bowl(w,h,z).join('L')+'Z';
  const rim=bowl(78,55,9),inner=bowl(60,40,0);
  const stands=stroke(outline(78,55,-7),grey,.9,'fill="#101012"')+
    many(5,i=>stroke(outline(78,55,-4+3*i),dim,.65))+
    rim.map((p,i)=>stroke(`M${p}L${bowl(78,55,-7)[i]}`,grey,.85)).join('')+
    stroke(outline(78,55,9),light,1,'fill="#141518"')+
    many(6,i=>stroke(outline(75-i*3,52.5-i*2.5,7.5-i*1.5),dim,.8))+
    rim.map((p,i)=>stroke(`M${p}L${inner[i]}`,grey,.8)).join('')+
    stroke(outline(60,40,0),grey,1,'fill="#0c0d0f"');
  const pitch=group('matrix(1.16 .224 -.82 .54 134 65)',
    `<rect x="-52.5" y="-34" width="105" height="68" stroke="${light}" stroke-width="1.2"/>`+
    stroke('M0 -34V34M-52.5 -20H-36V20H-52.5M52.5 -20H36V20H52.5M-52.5 -9H-47V9H-52.5M52.5 -9H47V9H52.5',light,1.1)+
    dot(0,0,9.15,'none',`stroke="${light}"`)+dot(0,0,1.6));
  const spots=[[-71,0],[0,50],[71,-15]];
  const seats=spots.map(([x,y],i)=>{
    const origin=project(x,y,6);
    const sides=i===1? [[-52,-34],[52,-34]]:[[x<0?52:-52,-34],[x<0?52:-52,34]];
    const rays=sides.map(([a,b])=>project(a,b));
    const cone=`<path d="M${origin}L${rays[0]}L${rays[1]}Z" fill="#e6ecfa" opacity=".21"/>`+
      stroke(`M${rays[0]}L${origin}L${rays[1]}`,light,.85)+
      group(`translate(${origin})`,dot(0,0,3.3,white)+dot(0,0,8,'none',`stroke="${white}"`)+
        anim('ripple',dot(0,0,8,'none',`stroke="${light}"`)));
    return group(`translate(${origin})`,dot(0,0,2,light))+anim(`seat${i}`,cone);
  }).join('');
  return { art:stands+pitch+seats,css:`
    .seat1,.seat2{opacity:0}
    @keyframes view {0%,26%{opacity:1}33%,93%{opacity:0}100%{opacity:1}}
    @keyframes ripple {0%{opacity:.85;transform:scale(1)}85%,100%{opacity:0;transform:scale(2.2)}}
    .seat0,.seat1,.seat2{animation:view 9s ease-in-out infinite}
    .seat1{animation-delay:-6s}.seat2{animation-delay:-3s}
    .ripple{animation:ripple 1.5s ease-out infinite}`};
}

function vault() {
  const polar=(r,t)=>point(r*Math.cos(t*2*Math.PI),r*Math.sin(t*2*Math.PI));
  const ticks=many(72,i=>stroke(`M${polar(42,i/72)}L${polar(i%6?38:34,i/72)}`,i%6?grey:white,i%6 ? .8 : 1.4));
  const signals=many(9,i=>{
    const y=(i-4)*12,dy=(i-4)*6;
    return stroke(`M-130 ${y}C-86 ${y} -88 ${dy} -50 ${dy}`,dim,.85)+
      stroke(`M50 ${dy}C88 ${dy} 86 ${y} 130 ${y}`,dim,.85);
  });
  const pulses=many(9,i=>{
    const y=(i-4)*12,dy=(i-4)*6;
    const route=`M-130 ${y}C-86 ${y} -88 ${dy} -50 ${dy}M50 ${dy}C88 ${dy} 86 ${y} 130 ${y}`;
    return stroke(route,light,1.5,`class="wave" stroke-dasharray="9 95" style="animation-delay:-${(i*1.17).toFixed(2)}s"`);
  });
  const lock=stroke('M-7 -2v-6a7 7 0 0 1 14 0v6',white,2)+
    `<rect x="-11" y="-3" width="22" height="17" rx="3" fill="${white}"/>`+
    dot(0,4,2.3,black)+stroke('M0 4v5',black,2.2);
  const halo=dot(0,0,49,black,`stroke="${grey}"`)+
    anim('sweep',dot(0,0,49,'none',`stroke="${white}" stroke-width="1.7" stroke-dasharray="22 132"`))+
    anim('wheel',ticks+dot(0,-30,2.1,white))+
    dot(0,0,26,'url(#metal)',`stroke="${grey}"`);
  return {
    art:`<defs><radialGradient id="metal" cx=".27" cy=".1" r=".93"><stop stop-color="#555961"/><stop offset="1" stop-color="#101114"/></radialGradient></defs>`+
      group('translate(134 64)',signals+pulses+halo+anim('lock',lock)+
        anim('confirm',stroke('M-10 0l7 7 14-15',white,2.5))),
    css:`
    .confirm{opacity:0}
    @keyframes wave{from{stroke-dashoffset:9}to{stroke-dashoffset:-95}}
    @keyframes sweep{to{transform:rotate(360deg)}}
    @keyframes wheel{
      0%,5%{transform:rotate(0deg)}26%,31%{transform:rotate(105deg)}
      51%,56%{transform:rotate(-60deg)}70%,100%{transform:rotate(0deg)}
    }
    @keyframes lock{0%,64%,96%,100%{opacity:1}70%,90%{opacity:0}}
    @keyframes confirm{0%,68%,94%,100%{opacity:0}74%,88%{opacity:1}}
    .wave{animation:wave 3s linear infinite}
    .sweep{animation:sweep 10s linear infinite}
    .wheel{animation:wheel 7.5s ease-in-out infinite}
    .lock{animation:lock 7.5s ease infinite}
    .confirm{animation:confirm 7.5s ease infinite}`
  };
}

const projects = [
  ['securelayer', 'SecureLayer', 'Safety checks for AI-generated PDFs', 'A scanner checks three PDF layers.', layers],
  ['matchview', 'Old Trafford Matchview', 'A 3D view from your seat', 'Sightlines from three stadium seats.', stadium],
  ['credforge', 'CredForge', 'Sign-in security for a mock bank', 'A vault dial verifies a sign-in.', vault]
];

// Path outlines preserve Instrument Sans even when the image cannot load web fonts.
function lettering(w,h,small,title,caption) {
  const canvas=createCanvas(w,h,SvgExportFlag.ConvertTextToPaths);
  const ctx=canvas.getContext('2d');
  function text(value,size,tracking,y,ink) {
    ctx.font=size+'px Instrument';
    ctx.letterSpacing=tracking*size+'px';
    ctx.fillStyle=ink;
    const pad=small?16:34;
    if (ctx.measureText(value).width+pad>(small?258:542)) throw Error('Text overflows: '+value);
    ctx.fillText(value,pad,y);
  }
  text(title,small?23:38,-.042,small?45:60,'#f7f7f7');
  text(caption,small?14:20,-.015,small?71:94,'#bcbcbc');
  return canvas.getContent().toString().split(/<svg[^>]*>/)[1].split('</svg>')[0]
    .replace(/-?\d+\.\d+/g, n=>String(round(Number(n))));
}

function render([id,title,caption,description,illustrate],small) {
  const [w,h]=small?[390,104]:[880,128];
  let {art,css}=illustrate();
  // The small drawing is less than half the size. Strengthen its hairlines.
  if (small) art=art.replace(/stroke-width="([0-9.]+)"/g,
    (_,n) => 'stroke-width="'+round(Number(n)*1.48)+'"').replaceAll(dim,'#63646a');
  const placement=small?'translate(258 22) scale(.46)':'translate(574 0)';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${title} — ${caption}</title>
<desc>${description}</desc>
<style>${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<rect x=".6" y=".6" width="${w-1.2}" height="${h-1.2}" rx="${small?10:13}" fill="${black}" stroke="#373737" stroke-width="1.2"/>
${lettering(w,h,small,title,caption)}
<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="${placement}">${art}</g>
</svg>\n`;
  fs.writeFileSync(path.join(out,id+(small?'-mobile':'')+'.svg'),svg);
}

(async()=>{
  const font=require.resolve('@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2');
  GlobalFonts.register(Buffer.from(await require('wawoff2').decompress(fs.readFileSync(font))),'Instrument');
  fs.mkdirSync(out,{recursive:true});
  for (const project of projects) for (const small of [false,true]) render(project,small);
})();
