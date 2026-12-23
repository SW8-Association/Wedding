// Run node scripts/render-dove.mjs to regenerate the transparent 8 × 6 flight atlas.
// Render the rig offline so every guest sees the same feather detail without running a canvas.
import sharp from 'sharp';

const { sin, cos, PI, atan2, hypot } = Math;
const frames = 48;
const colors = {
  primary: ['b3a599', 'eee7e0', 'fffcf2', 'd3c8bb'],
  covert: ['d6cbc0', 'fffef9', 'fffcf6', 'dfd4c7'],
  far: ['9e8e81', 'ccc2b7', 'eee7df', 'b3a89f'],
  breast: ['fffefa', 'fffdf7', 'f9f6ee', 'e1d9cf', 'ae9b8d'],
  cheek: ['fff', 'fffefa', 'faf8f2', 'eae3d9'],
  bill: ['ffdbac', 'eb9574', '914b35'],
};
const defs = Object.entries(colors).map(([key, stops]) => {
  const radial = key === 'breast' || key === 'cheek';
  const tag = radial ? 'radialGradient' : 'linearGradient';
  const angle = radial ? 'cx="60%" cy="26%" r="78%"' : 'x2="0" y2="1"';
  return '<'+tag+' id="'+key+'" '+angle+'>'+stops.map((c,i) =>
    '<stop offset="'+i/(stops.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
}).join('');

// Curved vanes overlap from the trailing edge toward the leading edge.
function plume(x, y, X, Y, width, tone, bend) {
  const length = hypot(X-x,Y-y);
  const turn = atan2(Y-y,X-x)*180/PI;
  const a = bend-.55;
  return '<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+length/100+' '+width/10+')">'+
    '<path fill="url(#'+tone+')" d="M-7 0 Q0 -9 40 '+(a-8)+' C64 '+(a-8)+' 93 '+(a-7)+' 100 0 C98 6 87 '+(a+8)+' 55 '+(a+10)+' Q-3 14 -7 0"/>'+
    '<path fill="#fff" opacity=".65" d="M0 0 Q57 '+(a*1.7-2)+' 99 0 Q57 '+(a*1.7)+' 0 1"/>'+
    '</g>';
}

function wing(phase, far) {
  const side = far ? 1 : -1;
  const recovery = Math.max(0,-sin(phase));
  // Shoulder leads the wrist, which leads the tips. The wing folds on recovery.
  const lift = cos(phase+.32);
  const flex = cos(phase-.14);
  const reach = 1-.38*recovery;
  const sweep = side*(.87+.20*(1-lift*lift));
  const sx = far ? 154 : 146;
  const sy = far ? 113 : 124;
  const elbowX = sx + 19*sweep - 13;
  const elbowY = sy - 26*lift;
  const wristX = elbowX + (27*sweep+(far?-10:14))*reach;
  const wristY = elbowY - 24*flex - recovery*7;
  const wrist = [wristX, wristY];
  const shoulder = [sx, sy];
  const elbow = [elbowX, elbowY];
  const row = [shoulder,elbow,wrist].join(' ');
  let out = '<polyline points="'+row+'" stroke="'+(far?'#dbd3c9':'#fffef7')+'" stroke-width="27" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  for (const layer of [1,.66,.39]) {
    for (let i=0;i<=19;i++) {
      const u = i/19;
      const hand = Math.max(0,(u-.51)/.49);
      const forearm = Math.min(1,u/.51);
      const x = sx+(elbowX-sx)*Math.min(1,forearm*2)+(wristX-elbowX)*Math.max(0,forearm*2-1);
      const y = sy+(elbowY-sy)*Math.min(1,forearm*2)+(wristY-elbowY)*Math.max(0,forearm*2-1);
      const tip = cos(phase-.27-.2*hand);
      const fan = sin(hand*PI*.56);
      const spread = .94+.06*tip;
      const sweepBack = (-52+hand*hand*68-14*sin(PI*hand))*spread;
      const twist = far ? -13*(1-lift) : 13*(1-tip)*hand;
      const dx = sweepBack + side*(7+34*fan)*reach + twist;
      const dy = (1-u)*23 - tip*(10*forearm+42*fan+8*hand*hand+4*(1-tip)*hand) - hand*3;
      const size = (layer===1 ? 9.6 : 8.4)*(1-.29*hand);
      out += plume(x,y,x+dx*layer,y+dy*layer,size,far?'far':layer===1?'primary':'covert',side*tip*5);
    }
  }
  return out;
}

function dove(i) {
  const time = 2*PI*i/frames;
  const phase = time - .16*sin(time) + .08*(1-cos(time));
  let tail = '';
  for(let j=0;j<12;j++){
    const theta = .57+(j-5.5)*(.079+.009*cos(phase));
    tail += plume(111,143,111-(97+3*sin(j*1.3))*cos(theta),143+(86+3*sin(j*1.3))*sin(theta),9,'primary',-4);
  }
  const body = `
    <path d="M117 153q-5 9-14 11l-8 4 5-6-11 1 10-5 4-6" fill="url(#bill)"/>
    <path d="M67 161C107 134 111 111 155 104C182 100 182 80 202 80C216 80 226 92 221 104C218 112 211 114 209 122C199 155 174 165 139 162Q102 157 79 174L94 160Z" fill="url(#breast)"/>
    <path d="M174 103C186 98 185 80 202 80C216 80 226 92 221 104C210 123 178 128 166 120Z" fill="url(#cheek)"/>
    <path d="M216 96Q235 98 241 109L216 104Z" fill="url(#bill)"/>
    <path d="M215 102Q228 103 239 108" fill="none" stroke="#8b5043" stroke-width="1.4"/>
    <ellipse cx="219" cy="98" rx="5" ry="3" fill="#fff4e9"/>
    <circle cx="207" cy="95" r="5" fill="#dbb499"/>
    <circle cx="207" cy="95" r="3.9" fill="#25181a"/>
    <circle cx="208" cy="93.7" r="1.45" fill="white"/>`;
  const pose = 'translate(0 '+(4*cos(phase-.7))+') rotate('+(-6 + 2*sin(phase))+' 149 124)';
  return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512"><defs>'+defs+'</defs><g transform="'+pose+'">'+wing(phase,true)+tail+body+wing(phase,false)+'</g></svg>');
}

const tiles = [];
for(let i=0;i<frames;i++){
  const input = await sharp(dove(i)).resize(256).png().toBuffer();
  tiles.push({input, left:i%8*256, top:Math.floor(i/8)*256});
}
await sharp({create:{width:2048,height:1536,channels:4,background:'#0000'}})
  .composite(tiles).webp({quality:87,alphaQuality:93}).toFile('public/ornaments/dove.webp');
