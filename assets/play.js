/* Play: scroll walks a camera down the stairs of Shuqi Road, Jiufen.
   The street is drawn live on a canvas in one-point perspective; each
   landing hangs a design over the steps. Click a design to open it. */
(function(){
  var sec = document.querySelector('.descent'); if (!sec) return;
  var stage = sec.querySelector('.dc-stage'), cv = sec.querySelector('.dc-canvas'), cx = cv.getContext('2d');
  // the street is drawn into a buffer only when the camera moves; videos and slideshows just redraw the sign over it
  var mainCx = cx, bg = document.createElement('canvas'), bgCx = bg.getContext('2d'), sceneOk = false, lastBox = null, lastRect = null;
  var copy = sec.querySelector('.dc-copy'), hint = sec.querySelector('.dc-hint');
  var cap = sec.querySelector('.dc-cap'), capN = cap.querySelector('.dc-n'), capT = cap.querySelector('.dc-t'), capK = cap.querySelector('.dc-k'), capBtn = cap.querySelector('.dc-open');
  var prog = sec.querySelector('.dc-prog');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = [].slice.call(document.querySelectorAll('template[data-k]')).map(function(t){
    return { k:t.dataset.k, ch:t.dataset.char, title:t.dataset.title, kind:t.dataset.kind, img:t.dataset.img, imgs:(t.dataset.imgs || '').split(',').filter(Boolean), vid:t.dataset.vid, ar:parseFloat(t.dataset.ar) || 1.6, tpl:t };
  });
  var N = items.length; sec.style.setProperty('--n', N);

  // ---------- palettes ----------
  var DAY = { skyT:'#D9DEE2', skyB:'#F2EFEA', glow:null, hill2:'#CDD1D3', hill:'#B7BDC1', sea:'#C7D1D6', seaL:'rgba(255,255,255,.6)', far:'#9AA6AD', farWin:null, star:null,
    step:'#B5AFA6', riser:'#A39C92', nose:'rgba(255,255,255,.4)', joint:'rgba(90,80,70,.22)', path:'rgba(255,255,255,.10)', rail:'#5F6B70',
    front:'#8E9CA4', wall:'#B6C1C7', plinth:'#8E8880', roof:'#5F7784', eave:'#3E5560', tile:'rgba(40,60,70,.35)', beam:'#7E8E96',
    win:'#DCE2E4', dim:'#9AA8AF', lattice:'rgba(60,80,90,.4)', shop:'#CFC0A8', shelf:'rgba(60,48,40,.3)', counter:'#9C8C78', awn:'#6E8794', lintel:'#5F7784',
    sign:'#B3261E', signTx:'#FBF4E6', lan:'#D63A26', lanHi:'#E8553F', cap:'#3A2620', tas:'#E9A23B', str:'rgba(28,20,17,.5)', plant:'#6F8C5A', pot:'#8C5E48',
    ppl:'#5A666E', ppl2:'#7A6A62', goods:['#B3261E','#D9A441','#5E7F8C','#E6DED2'], lit:false, frame:'#3A2620', panelGlow:'rgba(28,20,17,.25)',
    wood:'#9A6A48', woodL:'rgba(60,35,20,.35)', stone:'#C9CCCB', stoneL:'rgba(90,95,100,.35)', streak:'rgba(70,80,85,.12)', curb:'#9C968D', gutter:'#8A847B', moss:'#7C9466', stain:'rgba(70,64,58,.16)', grate:'#6E6A64',
    pipe:'#7D8A90', ac:'#D9DDDE', acL:'rgba(60,70,75,.45)', vine:'#5F8050', vine2:'#7FA068', lamp:null, plaque:'#6A4FA3', plaqueTx:'#F4EEFA', banner:'#C8372A', bannerTx:'#FBF4E6', corr:'rgba(60,80,90,.35)',
    mats:{ wood:['#9A6A48','#B07E55','#8A5A3C','#A87450','#7E553A'], plaster:['#B6C1C7','#D9CDB8','#E8E2D6','#9FB8B5','#C9B7A0'], stone:['#C9CCCB','#B8B4AA','#D2CCC0','#A9AFB2','#C4BEB2'],
      brick:['#A8503E','#B5624A','#94473A','#A35A48','#8C4234'], tile:['#E9E7E1','#DDE2E2','#F0ECE2','#D6DCDC','#E4DED2'] },
    matL:{ wood:'rgba(60,35,20,.35)', plaster:'rgba(70,80,85,.12)', stone:'rgba(90,95,100,.35)', brick:'rgba(240,225,210,.45)', tile:'rgba(120,125,125,.35)' },
    stripes:[['#E2701F','#2F5D3A'],['#C8372A','#F1E6D2'],['#2E6E8E','#F1E6D2']], shutter:'#A7ACAE', shutterL:'rgba(60,65,70,.35)',
    posters:[['#7A3B1C','#E8B36A'],['#1F3E6B','#E2C35A'],['#5B2A6E','#F0A3C0'],['#25553F','#E9D27A']], neonBg:'#141210', neonTx:'#F3D046', fluo:null,
    moped:['#ECE8E0','#9CC9BE','#C8372A','#3B4A55'], bike:'#2E3A40', bench:'#C9924E', benchL:'#8A5A30', crate:'#B57A44', fruit:'#E88A2A', menu:'#F2D04A', menuL:'rgba(60,40,10,.5)', ext:'#C8261E', tyre:'#1E2224', chrome:'#B9C0C4', umbrella:'#C8372A' };
  var NIGHT = { skyT:'#0D1226', skyB:'#3B3456', glow:'rgba(242,150,90,.22)', hill2:'#262D48', hill:'#1C2238', sea:'#2A3658', seaL:'rgba(242,178,74,.35)', far:'#2A2740', farWin:'#F2B24A', star:'#F4EAD8',
    step:'#3E2C24', riser:'#33241D', nose:'rgba(255,190,120,.32)', joint:'rgba(0,0,0,.25)', path:'rgba(255,170,90,.10)', rail:'#120C0A',
    front:'#24170F', wall:'#33221A', plinth:'#2A1C16', roof:'#150E0C', eave:'#0A0605', tile:'rgba(0,0,0,.4)', beam:'#1A100C',
    win:'#F2A94A', dim:'#5A3B26', lattice:'rgba(60,30,10,.55)', shop:'#E8964A', shelf:'rgba(90,40,15,.45)', counter:'#5A321C', awn:'#1E1410', lintel:'#150E0C',
    sign:'#C2331F', signTx:'#FFE1A0', lan:'#F29A4A', lanHi:'#FFE1B0', cap:'#6E1A13', tas:'#F2B24A', str:'rgba(244,234,216,.4)', plant:'#2F3A22', pot:'#3A2218',
    ppl:'#120C10', ppl2:'#1E1418', goods:['#C2331F','#FFE1A0','#7A4A2A','#F7D9A8'], lit:true, frame:'#6E1A13', panelGlow:'rgba(255,160,80,.45)',
    wood:'#3E2618', woodL:'rgba(0,0,0,.35)', stone:'#3A3230', stoneL:'rgba(0,0,0,.35)', streak:'rgba(0,0,0,.18)', curb:'#4A362C', gutter:'#2A1E18', moss:'#2E3A24', stain:'rgba(0,0,0,.18)', grate:'#1E1612',
    pipe:'#1E1410', ac:'#4A3C34', acL:'rgba(0,0,0,.4)', vine:'#25301C', vine2:'#34422A', lamp:'#FFD79A', plaque:'#4E3A86', plaqueTx:'#F2E6FF', banner:'#B02A1E', bannerTx:'#FFE1A0', corr:'rgba(0,0,0,.35)',
    mats:{ wood:['#3E2618','#4A2E1C','#352014','#452A1A','#30201A'], plaster:['#33221A','#3A2C24','#2E2A2C','#283234','#3A2E26'], stone:['#3A3230','#353030','#403634','#2E2E30','#3C3430'],
      brick:['#4A2018','#55281C','#421C16','#4E2A20','#3E1A14'], tile:['#4A4440','#3E4040','#504840','#3A3E3E','#48423C'] },
    matL:{ wood:'rgba(0,0,0,.35)', plaster:'rgba(0,0,0,.18)', stone:'rgba(0,0,0,.35)', brick:'rgba(0,0,0,.4)', tile:'rgba(0,0,0,.35)' },
    stripes:[['#B8561A','#1E3A26'],['#9E2A20','#6A5A48'],['#1E4A60','#6A5A48']], shutter:'#4A4C4E', shutterL:'rgba(0,0,0,.4)',
    posters:[['#5A2A12','#F2B860'],['#16304F','#F0D060'],['#4A2060','#F4A8C8'],['#1A4030','#F0DA80']], neonBg:'#0E0C0A', neonTx:'#FFE04A', fluo:'#FFF6D8',
    moped:['#BDB8B0','#6E968E','#A02A20','#2A343C'], bike:'#0E1214', bench:'#8A5A2E', benchL:'#4A2E16', crate:'#6E4626', fruit:'#F29A3A', menu:'#E8C040', menuL:'rgba(40,20,0,.55)', ext:'#B0201A', tyre:'#0A0C0E', chrome:'#7C8488', umbrella:'#A02A20' };
  var C = DAY;
  function theme(){ C = document.documentElement.getAttribute('data-theme') === 'night' ? NIGHT : DAY; dirty = true; if (typeof wake === 'function') wake(); }

  // ---------- the world ----------
  var seed = 7; function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var SLOPE = .3, STEP = .34, EYE = 1.55, HALF = 1.5, D = 4.2, Z0 = 5;
  // the stairs drop one step at a time, except on flat landings just past each design
  var gTab = [0];
  function landing(z){ if (z < Z0) return false; var r = (z - Z0) % D; return r > .9 && r < 2.3; }
  function G(z){ var k = Math.max(0, Math.floor(z / STEP)); while (gTab.length <= k + 1){ var n = gTab.length - 1; gTab.push(gTab[n] + (landing(n * STEP) ? 0 : SLOPE * STEP)); } return gTab[k]; }
  function Gs(z){ var k = Math.max(0, Math.floor(z / STEP)), f = z / STEP - k; G(z + STEP); return gTab[k] + (gTab[k + 1] - gTab[k]) * f; }
  var LEN = Z0 + N * D + 24;
  var objs = [];                                                          // {z, draw(ctx)} drawn far to near
  var SIGNS = ['九份','茶','芋圓','老街','茶樓','酥','阿妹','豆花'];
  // steps
  for (var z = 0; z < LEN; z += STEP){
    var st = { t:'step', z:z, z1:z + STEP, flat:landing(z), joints:[], stains:[], grate:rnd() < .06, mossL:rnd() < .5, mossR:rnd() < .5, fern:rnd() < .12 ? (rnd() < .5 ? -1 : 1) : 0 };
    var off = rnd() * .5; for (var jx = -HALF + .35 + off; jx < HALF - .2; jx += .5 + rnd() * .35) st.joints.push(jx);
    for (var si = 0; si < 2; si++) if (rnd() < .5) st.stains.push([(rnd() - .5) * 2.4, rnd() * .6, .15 + rnd() * .3]);
    objs.push(st);
  }
  // buildings, both sides
  [-1, 1].forEach(function(sg){
    var z = 0;
    while (z < LEN){
      var L = .9 + rnd() * .6, b = { t:'bld', s:sg, z:z, z1:z + L, roof:-(2.6 + rnd() * 1.8), sign:rnd() < .5 ? SIGNS[(rnd() * SIGNS.length) | 0] : null,
        wins:[], goods:[], plants:[], lans:[], pot:rnd() < .5 };
      var n = Math.max(1, Math.round(L / .5));
      for (var j = 0; j < n; j++) b.wins.push(rnd() < .75);
      var bays = Math.max(2, Math.round(L / .36));
      for (var bi = 0; bi < bays; bi++) for (var sh = 0; sh < 3; sh++) for (var g = 0; g < 3; g++) b.goods.push(rnd() < .8 ? 1 + ((rnd() * 4) | 0) : 0);
      b.bays = bays;
      for (var q = z + .15; q < z + L - .1; q += .3) b.plants.push(rnd() < .6 ? q : null);
      var mr = rnd(); b.mat = ['wood','plaster','stone','brick','tile','wood','brick'][(mr * 7) | 0];
      b.tint = (rnd() * 5) | 0;                                   // which wall colour from the material's set
      var sr = rnd(); b.shop = sr < .34 ? 'shelves' : sr < .52 ? 'shutter' : sr < .68 ? 'poster' : sr < .86 ? 'stall' : 'cafe';
      b.awn = rnd() < .35 ? 'stripe' : rnd() < .5 ? 'corr' : 'plain';
      b.stripeA = (rnd() * 3) | 0;
      b.neon = rnd() < .22 ? ['鬼怪傳說','九份老街','茶館','芋圓'][(rnd() * 4) | 0] : null;
      b.posterHue = (rnd() * 4) | 0;
      b.strip = rnd() < .6;
      b.pipe = rnd() < .45 ? z + .08 + rnd() * (L - .16) : null;
      b.ac = rnd() < .35 ? z + .2 + rnd() * (L - .5) : null;
      b.vine = rnd() < .55; b.vineSeed = rnd() * 9;
      b.lamp = rnd() < .5 ? z + L * .5 : null;
      b.plaque = !b.sign && rnd() < .35 ? ['香草舖子','九份茶坊','芋圓','古早味','茶館'][(rnd() * 5) | 0] : null;
      b.banner = rnd() < .3 ? ['阿妹茶樓','九份老街','手工芋圓'][(rnd() * 3) | 0] : null;
      b.corr = rnd() < .4;
      objs.push(b);
      for (var c = z + .25; c < z + L - .1; c += .55) objs.push({ t:'lan', z:c, X:sg * (HALF - .34), Y:-1.62, base:z, r:.13, ch:rnd() < .5 ? '九' : '份', ph:rnd() * 6 });
      if (rnd() < .7) for (var c2 = z + .5; c2 < z + L - .1; c2 += .7) objs.push({ t:'lan', z:c2, X:sg * (HALF - .3), Y:-3.25, base:z, r:.11, ph:rnd() * 6 });
      z += L;
    }
  });
  // wires of lanterns across the stairs, between the designs
  for (var w = 0; w < N + 4; w++){
    var za = Z0 + w * D + D * .55, zb = za + 1.2;
    objs.push({ t:'wire', z:za, z1:zb, h:-3.1 });
    for (var k = 1; k <= 5; k++){ var tt = k / 6; objs.push({ t:'lan', z:za + (zb - za) * tt, X:-HALF + 2 * HALF * tt, Y:-3.1 + .45 * tt * (1 - tt) * 4 * .3, base:za, r:.14, ch:'九', ph:rnd() * 6, wire:true }); }
  }
  // street life on the landings and along the walls: mopeds, bicycles, benches, plants, crates, menu boards
  for (var li = -1; li < N + 3; li++){
    var lz = Z0 + li * D + 1.0;
    [-1, 1].forEach(function(sg){
      var kinds = ['moped','moped','bike','umbrella','plant'], zz = lz + .1;
      for (var q = 0; q < 2; q++){ var kd = kinds[(rnd() * kinds.length) | 0]; objs.push({ t:'prop', k:kd, z:zz, X:sg * (HALF - .42), s:sg, c:(rnd() * 4) | 0 }); zz += .55 + rnd() * .2; }
    });
  }
  for (var pz2 = 2; pz2 < LEN - 2; pz2 += .9 + rnd() * 1.4){
    var sg2 = rnd() < .5 ? -1 : 1, kd2 = ['plant','crate','menu','ext','plant'][(rnd() * 5) | 0];
    if (!landing(pz2)) objs.push({ t:'prop', k:kd2, z:pz2, X:sg2 * (HALF - .3), s:sg2, c:(rnd() * 4) | 0 });
  }
  // the designs, hung over the steps
  var panels = items.map(function(it, i){
    var o = { t:'panel', i:i, z:Z0 + i * D, it:it, w:it.ar >= 2.2 ? 2.2 : 1.9 };
    o.h = o.w / it.ar;
    if (it.vid){ var v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = it.vid; v.poster = it.img; o.vid = v;
      // the sign repaints as soon as the video has a frame to show
      v.addEventListener('loadeddata', function(){ dirty = true; if (typeof wake === 'function') wake(); }); v.addEventListener('seeked', function(){ dirty = true; if (typeof wake === 'function') wake(); }); }
    var im = new Image(); im.decoding = 'async'; im.src = it.img; im.onload = function(){ dirty = true; if (typeof wake === 'function') wake(); }; o.img = im;
    // several screens: the sign cycles through them
    o.slides = it.imgs.map(function(src){ var s = new Image(); s.decoding = 'async'; s.onload = function(){ dirty = true; if (typeof wake === 'function') wake(); }; s.src = src; return s; });
    objs.push(o); return o;
  });
  objs.sort(function(a, b){ return b.z - a.z; });

  // ---------- camera ----------
  var W = 0, H = 0, DPR = 1, F = 0, VX = 0, VY = 0, zc = 0, yc = 0, dv = [];
  function W0(){ return stage.clientWidth; }
  function size(){
    DPR = Math.min(W0() < 760 ? 1.5 : 1.25, devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    F = Math.max(W * .34, H * .44); VX = W / 2; VY = H * .46;
    // viewing distance per design so each fills most of the screen at its landing
    dv = panels.map(function(o){ var tw = Math.min(W < 760 ? W * .8 : W * .5, H * .52 * o.it.ar, 900); /* leaves the shops visible on both sides */ return o.w * F / tw; });
    dirty = true;
  }
  // scroll -> walk: lingers under each design, then moves on to the next
  var pr = 0;
  function walk(p){
    var i = Math.max(0, Math.min(N - 1, Math.floor(p))), t = p - Math.floor(p);
    if (p >= N){ i = N - 1; t = 1 + (p - N); }
    var lin = t - .82 * Math.sin(2 * Math.PI * (t - .55)) / (2 * Math.PI);
    var base = panels[i].z - dv[i] - .55 * D;
    return base + lin * D;
  }
  function P(X, Y, z){ var d = z - zc; return [VX + X * F / d, VY + (Y - yc) * F / d]; }
  function quad(a, b, c, d, col){ if (!col) return; cx.fillStyle = col; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.lineTo(d[0], d[1]); cx.closePath(); cx.fill(); }
  function seg(a, b, col, w){ cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); }

  var lastNear = -1, nearSince = 0, panelIn = 1;
  var NEAR = .25, FAR = 18, sway = 0, swayV = 0, lastP = 0, hit = null, dirty = true;

  function sky(){
    var g = cx.createLinearGradient(0, 0, 0, VY + H * .1); g.addColorStop(0, C.skyT); g.addColorStop(1, C.skyB);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (C.glow){ var gg = cx.createRadialGradient(VX, VY, 0, VX, VY, W * .5); gg.addColorStop(0, C.glow); gg.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gg; cx.fillRect(0, 0, W, H); }
    if (C.star){ cx.fillStyle = C.star; for (var s = 0; s < 60; s++){ var sx = (s * 97.13 % 1) * W, sy = (s * 53.7 % 1) * VY * .9; cx.globalAlpha = .3 + (s * 31 % 7) / 10; cx.fillRect(sx, sy, 1.4, 1.4); } cx.globalAlpha = 1; }
    // hills and sea at the end of the street
    var hy = VY + 24;
    cx.fillStyle = C.hill2; cx.beginPath(); cx.moveTo(VX - W * .5, hy);
    cx.bezierCurveTo(VX - W * .3, hy - 40, VX - W * .12, hy - 60, VX, hy - 46); cx.bezierCurveTo(VX + W * .12, hy - 70, VX + W * .3, hy - 30, VX + W * .5, hy); cx.fill();
    cx.fillStyle = C.hill; cx.beginPath(); cx.moveTo(VX - W * .5, hy + 4);
    cx.bezierCurveTo(VX - W * .25, hy - 20, VX - W * .05, hy - 26, VX + W * .05, hy - 18); cx.bezierCurveTo(VX + W * .2, hy - 28, VX + W * .35, hy - 6, VX + W * .5, hy + 4); cx.fill();
    cx.fillStyle = C.sea; cx.fillRect(0, hy + 2, W, H);
    cx.strokeStyle = C.seaL; cx.lineWidth = 1;
    for (var l = 0; l < 10; l++){ var ly = hy + 10 + l * 12, lx = VX + Math.sin(l * 2.3) * W * .12; cx.beginPath(); cx.moveTo(lx - 40 - l * 6, ly); cx.lineTo(lx + 40 + l * 6, ly); cx.stroke(); }
  }

  function lantern(o, d){
    var r = o.r * F / d, pv = P(o.X, G(o.base) + o.Y, o.z); if (r < .6) return;
    var a = sway * (o.wire ? 1.4 : 1) * Math.sin(o.ph) * .6 + sway * .4;
    var s = r / 14, len = 6 * s, bw = 2 * r, bh = 2.3 * r;
    cx.save(); cx.translate(pv[0], pv[1]); cx.rotate(a);
    if (C.lit){ var gl = cx.createRadialGradient(0, len + bh / 2, 0, 0, len + bh / 2, r * 3.4); gl.addColorStop(0, 'rgba(255,200,120,.5)'); gl.addColorStop(.4, 'rgba(242,154,62,.16)'); gl.addColorStop(1, 'rgba(242,154,62,0)'); cx.fillStyle = gl; cx.fillRect(-r * 3.4, len + bh / 2 - r * 3.4, r * 6.8, r * 6.8); }
    cx.strokeStyle = C.str; cx.lineWidth = Math.max(.5, s * .9); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, len); cx.stroke();
    cx.fillStyle = C.cap; cx.fillRect(-bw * .28, len - 1.6 * s, bw * .56, 2.2 * s);
    if (C.lit){ var lg = cx.createRadialGradient(0, len + bh * .45, 0, 0, len + bh * .45, bw * .62); lg.addColorStop(0, '#FFF1D2'); lg.addColorStop(.45, '#FBAE5E'); lg.addColorStop(1, '#D9402A'); cx.fillStyle = lg; }
    else cx.fillStyle = C.lan;
    cx.beginPath(); cx.ellipse(0, len + bh / 2, bw / 2, bh / 2, 0, 0, 7); cx.fill();
    if (r > 5){ cx.strokeStyle = C.lit ? 'rgba(158,36,24,.35)' : 'rgba(110,20,10,.35)'; cx.lineWidth = Math.max(.4, s * .7);
      cx.beginPath(); cx.ellipse(0, len + bh / 2, bw * .2, bh / 2, 0, 0, 7); cx.stroke(); }
    if (o.ch && r > 13){ cx.fillStyle = C.lit ? 'rgba(120,30,10,.7)' : 'rgba(255,230,200,.8)'; cx.font = (bh * .4).toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(o.ch, 0, len + bh / 2); }
    cx.fillStyle = C.cap; cx.fillRect(-bw * .28, len + bh - .6 * s, bw * .56, 2.2 * s);
    cx.strokeStyle = C.tas; cx.lineWidth = Math.max(.6, s * 1.5); cx.beginPath(); cx.moveTo(0, len + bh + 1.6 * s); cx.lineTo(0, len + bh + 8 * s); cx.stroke();
    cx.restore();
  }
  var TC = getComputedStyle(document.documentElement).getPropertyValue('--tc') || 'serif';

  // big signs fade out as you come alongside them, so they never swamp the view
  function nearA(z){ var d = z - zc; return Math.max(0, Math.min(1, (d - 1.9) / 1.3)); }
  function building(o){
    var z0 = Math.max(o.z, zc + NEAR), z1 = o.z1; if (z1 <= z0) return;
    var X = o.s * HALF, Xo = o.s * 6, base = G(o.z), roof = base + o.roof, d0 = z0 - zc;
    var lw = function(v){ return Math.max(.5, v / d0); };
    // front face (only when the building's near end is in view)
    if (o.z >= zc + NEAR){ quad(P(X, base + 4, o.z), P(Xo, base + 4, o.z), P(Xo, roof, o.z), P(X, roof, o.z), C.front);
      quad(P(X, base + 4, o.z), P(X + o.s * .12, base + 4, o.z), P(X + o.s * .12, roof, o.z), P(X, roof, o.z), 'rgba(0,0,0,.18)'); }
    quad(P(X, G(z0) + .05, z0), P(X, roof, z0), P(X, roof, z1), P(X, G(z1) + .05, z1), C.mats[o.mat][o.tint]);
    var ML = C.matL[o.mat];
    // light falls from above the street: walls darken toward the ground and under the eave
    var wt = P(X, roof, z0), wb = P(X, G(z0), z0);
    if (Math.abs(wb[1] - wt[1]) > 4){
      var wg = cx.createLinearGradient(0, wt[1], 0, wb[1]);
      wg.addColorStop(0, C.lit ? 'rgba(0,0,0,.45)' : 'rgba(20,30,40,.28)'); wg.addColorStop(.18, 'rgba(0,0,0,0)');
      wg.addColorStop(.6, 'rgba(0,0,0,0)'); wg.addColorStop(1, C.lit ? 'rgba(0,0,0,.35)' : 'rgba(20,30,40,.22)');
      cx.fillStyle = wg; cx.beginPath(); var w1 = P(X, G(z0) + .05, z0), w2 = P(X, roof, z1), w3 = P(X, G(z1) + .05, z1);
      cx.moveTo(w1[0], w1[1]); cx.lineTo(wt[0], wt[1]); cx.lineTo(w2[0], w2[1]); cx.lineTo(w3[0], w3[1]); cx.closePath(); cx.fill(); }
    // one side of the street catches more light than the other
    if (o.s < 0 && !C.lit) quad(P(X, G(z0) + .05, z0), P(X, roof, z0), P(X, roof, z1), P(X, G(z1) + .05, z1), 'rgba(30,40,50,.10)');
    if (d0 < 11 && o.mat === 'brick'){       // brick courses
      var rw = 0; for (var yb = base - 2.1; yb > roof + .2; yb -= .12, rw++){ seg(P(X, yb, z0), P(X, yb, z1), ML, Math.max(.3, .8 / d0));
        if (d0 < 6) for (var zb2 = o.z + (rw % 2 ? .12 : 0); zb2 < o.z1; zb2 += .24) if (zb2 > zc + NEAR) seg(P(X, yb, zb2), P(X, yb - .12, zb2), ML, Math.max(.3, .7 / (zb2 - zc))); } }
    else if (d0 < 11 && o.mat === 'tile'){   // small white wall tiles
      for (var yt = base - 2.1; yt > roof + .2; yt -= .1) seg(P(X, yt, z0), P(X, yt, z1), ML, Math.max(.3, .6 / d0));
      if (d0 < 6) for (var zt = Math.max(o.z, zc + NEAR); zt < o.z1; zt += .1) seg(P(X, roof + .2, zt), P(X, base - 2.1, zt), ML, Math.max(.3, .6 / (zt - zc))); }
    if (d0 < 11 && o.mat !== 'brick' && o.mat !== 'tile'){
      if (o.mat === 'wood'){            // clapboard siding
        for (var yy = base - 2.1; yy > roof + .2; yy -= .16) seg(P(X, yy, z0), P(X, yy, z1), ML, Math.max(.4, 1.1 / d0));
      } else if (o.mat === 'stone'){    // laid blocks
        var row = 0;
        for (var ys = base - 2.1; ys > roof + .25; ys -= .28, row++){
          seg(P(X, ys, z0), P(X, ys, z1), C.stoneL, Math.max(.4, 1.1 / d0));
          for (var zs = o.z + (row % 2 ? .2 : .05); zs < o.z1; zs += .4) if (zs > zc + NEAR) seg(P(X, ys, zs), P(X, ys - .28, zs), C.stoneL, Math.max(.4, 1 / (zs - zc)));
        }
      } else {                           // weathered plaster: rain streaks under the eave
        for (var k2 = 0; k2 < 3; k2++){ var sz = o.z + (k2 + .3) * (o.z1 - o.z) / 3; if (sz < zc + NEAR) continue;
          quad(P(X, roof + .35, sz), P(X, base - 2.2, sz), P(X, base - 2.2, sz + .08), P(X, roof + .35, sz + .08), C.streak); }
      }
    }
    // drainpipe and an air conditioner on the wall
    if (o.pipe && o.pipe > zc + NEAR) seg(P(X - o.s * .03, roof + .3, o.pipe), P(X - o.s * .03, G(o.pipe), o.pipe), C.pipe, Math.max(.8, 5 / (o.pipe - zc)));
    if (o.ac && o.ac > zc + NEAR){ var ay = base - 2.9, Xa = X - o.s * .02, Xb = X - o.s * .3;
      quad(P(Xa, ay, o.ac), P(Xb, ay, o.ac), P(Xb, ay + .32, o.ac), P(Xa, ay + .32, o.ac), C.ac);
      quad(P(Xb, ay, o.ac), P(Xb, ay, o.ac + .42), P(Xb, ay + .32, o.ac + .42), P(Xb, ay + .32, o.ac), C.ac);
      for (var al = .08; al < .3; al += .07) seg(P(Xb, ay + al, o.ac + .05), P(Xb, ay + al, o.ac + .37), C.acL, Math.max(.4, 1.2 / (o.ac - zc))); }
    // posts and beam
    [o.z + .05, (o.z + o.z1) / 2, o.z1 - .05].forEach(function(q){ if (q > zc + NEAR) seg(P(X, roof + .3, q), P(X, base - 1.95, q), C.beam, Math.max(.5, 4 / (q - zc))); });
    seg(P(X, base - 1.95, z0), P(X, base - 1.95, z1), C.beam, lw(3));
    // eave
    var Xe = X - o.s * .46, ye = roof + .34;
    quad(P(X, roof, z0), P(Xe, ye, z0), P(Xe, ye, z1), P(X, roof, z1), C.roof);
    for (var t = .3; t < 1; t += .3) seg(P(X + (Xe - X) * t, roof + .34 * t, z0), P(X + (Xe - X) * t, roof + .34 * t, z1), C.tile, lw(1.6));
    if (o.z >= zc + NEAR) quad(P(X, roof, o.z), P(Xo, roof, o.z), P(Xo, ye, o.z), P(Xe, ye, o.z), C.roof);
    seg(P(Xe, ye, z0), P(Xe, ye, z1), C.eave, lw(3));
    // upper windows
    var n = o.wins.length, L = o.z1 - o.z;
    for (var j = 0; j < n; j++){
      var a = o.z + (j + .22) * L / n, b = o.z + (j + .78) * L / n; if (b < zc + NEAR) continue; a = Math.max(a, zc + NEAR);
      quad(P(X, base - 2.6, a), P(X, base - 2.05, a), P(X, base - 2.05, b), P(X, base - 2.6, b), o.wins[j] ? C.win : C.dim);
      var m = (a + b) / 2; seg(P(X, base - 2.6, m), P(X, base - 2.05, m), C.lattice, lw(1.4)); seg(P(X, base - 2.33, a), P(X, base - 2.33, b), C.lattice, lw(1.4));
    }
    seg(P(X, base - 2.0, z0), P(X, base - 2.0, z1), C.rail, lw(4));
    // plants on the balcony
    cx.fillStyle = C.plant;
    o.plants.forEach(function(q){ if (q == null || q < zc + NEAR) return; var c = P(X - o.s * .06, base - 2.07, q), r = .17 * F / (q - zc) / 2; cx.beginPath(); cx.ellipse(c[0], c[1], r * 1.25, r * .85, 0, 0, 7); cx.fill(); });
    // vines spilling over the eave
    if (o.vine){ var vz = Math.max(o.z + .1, zc + NEAR + .05);
      for (var vq = vz; vq < o.z1 - .05; vq += .16){
        var hang = .25 + .45 * Math.abs(Math.sin(vq * 5.3 + o.vineSeed));
        for (var vy = 0; vy < hang; vy += .1){ var vc = P(Xe + o.s * .02, ye + vy, vq), vr = .07 * F / (vq - zc) * (1 - vy / hang * .5);
          cx.fillStyle = (Math.round(vq * 10 + vy * 10) % 2) ? C.vine : C.vine2; cx.beginPath(); cx.arc(vc[0], vc[1], Math.max(.6, vr), 0, 7); cx.fill(); } } }
    // a wall lamp, lit at night
    if (o.lamp && o.lamp > zc + NEAR){ var lp = P(X - o.s * .08, base - 1.92, o.lamp), lr = .05 * F / (o.lamp - zc);
      if (C.lamp){ var lgl = cx.createRadialGradient(lp[0], lp[1], 0, lp[0], lp[1], lr * 8); lgl.addColorStop(0, 'rgba(255,215,154,.55)'); lgl.addColorStop(1, 'rgba(255,215,154,0)'); cx.fillStyle = lgl; cx.fillRect(lp[0] - lr * 8, lp[1] - lr * 8, lr * 16, lr * 16); }
      cx.fillStyle = C.lamp || C.pipe; cx.fillRect(lp[0] - lr, lp[1] - lr, lr * 2, lr * 2.4); }
    // horizontal plaque over the shop
    if (o.plaque){ var pm = (o.z + o.z1) / 2, ga = cx.globalAlpha; cx.globalAlpha = ga * nearA(pm); if (cx.globalAlpha > .01 && pm - .32 > zc + NEAR){
      var Xp = X - o.s * .03, p0 = P(Xp, base - 2.55, pm - .32), p1 = P(Xp, base - 2.0, pm - .32), p2 = P(Xp, base - 2.0, pm + .32), p3 = P(Xp, base - 2.55, pm + .32);
      quad(p0, p1, p2, p3, C.plaque); quad(P(Xp, base - 2.6, pm - .35), P(Xp, base - 2.55, pm - .35), P(Xp, base - 2.55, pm + .35), P(Xp, base - 2.6, pm + .35), C.frame);
      var pfs = Math.min((p1[1] - p0[1]) * .5, Math.abs(p2[0] - p0[0]) / o.plaque.length * 1.1);
      if (pfs > 5){ cx.fillStyle = C.plaqueTx; cx.font = pfs.toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        for (var pc2 = 0; pc2 < o.plaque.length; pc2++){ var tz = pm - .26 + .52 * (pc2 + .5) / o.plaque.length, tp = P(Xp, base - 2.28, tz); cx.fillText(o.plaque[pc2], tp[0], tp[1]); } } } cx.globalAlpha = ga; }
    // a cloth banner hung out over the stairs from a pole
    if (o.banner){ var bz = o.z + .3, gb = cx.globalAlpha; cx.globalAlpha = gb * nearA(bz); if (cx.globalAlpha > .01 && bz > zc + NEAR + .1){
      var Xb2 = X - o.s * .55, b0 = P(X, base - 3.4, bz), b1 = P(Xb2, base - 3.4, bz); seg(b0, b1, C.beam, Math.max(.8, 4 / (bz - zc)));
      var c0 = P(Xb2 + o.s * .06, base - 3.38, bz), c1 = P(Xb2 + o.s * .3, base - 3.38, bz), c2 = P(Xb2 + o.s * .3, base - 2.1, bz), c3 = P(Xb2 + o.s * .06, base - 2.1, bz);
      quad(c0, c1, c2, c3, C.banner);
      var bfs = Math.min(Math.abs(c1[0] - c0[0]) * .7, (c3[1] - c0[1]) / o.banner.length * .75);
      if (bfs > 5){ cx.fillStyle = C.bannerTx; cx.font = bfs.toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        for (var bc = 0; bc < o.banner.length; bc++) cx.fillText(o.banner[bc], (c0[0] + c1[0]) / 2, c0[1] + (c3[1] - c0[1]) * (bc + .55) / o.banner.length); } } cx.globalAlpha = gb; }
    // shopfront: shelves, a rolled-down shutter, a big poster, a fruit stall or a café
    var top = base - 1.75, a0 = Math.max(o.z + .06, zc + NEAR), a1 = o.z1 - .06;
    if (a1 > a0){
      var ty = o.shop, la = Math.max(.4, 1 / (a0 - zc));
      quad(P(X, base, a0), P(X, G(a0) + .05, a0), P(X, G(a1) + .05, a1), P(X, base, a1), C.plinth);
      if (ty === 'shutter'){
        quad(P(X, base, a0), P(X, top, a0), P(X, top, a1), P(X, base, a1), C.shutter);
        if (a0 - zc < 9) for (var sy = top + .06; sy < base; sy += .07) seg(P(X, sy, a0), P(X, sy, a1), C.shutterL, Math.max(.3, .8 / (a0 - zc)));
      } else if (ty === 'poster'){
        var pc3 = C.posters[o.posterHue];
        quad(P(X, base, a0), P(X, top, a0), P(X, top, a1), P(X, base, a1), pc3[0]);
        // a bold product shot and a headline band
        var pz = a0 + (a1 - a0) * .25, pz2 = a0 + (a1 - a0) * .75;
        quad(P(X, base - .35, pz), P(X, base - 1.15, pz), P(X, base - 1.15, pz2), P(X, base - .35, pz2), pc3[1]);
        quad(P(X, top + .08, a0 + .05), P(X, top + .3, a0 + .05), P(X, top + .3, a1 - .05), P(X, top + .08, a1 - .05), 'rgba(255,255,255,.85)');
        if (a0 - zc < 6){ var hm = P(X, top + .19, (a0 + a1) / 2), hfs = .16 * F / ((a0 + a1) / 2 - zc);
          if (hfs > 6){ cx.fillStyle = pc3[0]; cx.font = hfs.toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('研磨咖啡', hm[0], hm[1]); } }
      } else {
        quad(P(X, G(a0), a0), P(X, top, a0), P(X, top, a1), P(X, G(a1), a1), C.shop);
        var bays = o.bays, gi = 0;
        for (var bi = 0; bi < bays; bi++){
          var b0 = o.z + .06 + bi * (L - .12) / bays, b1 = b0 + (L - .12) / bays;
          if (b1 < zc + NEAR){ gi += 9; continue; }
          var bb0 = Math.max(b0, zc + NEAR);
          if (b0 >= zc + NEAR) seg(P(X, base, b0), P(X, top, b0), C.lintel, Math.max(.6, 6 / (b0 - zc)));
          var rows = ty === 'stall' ? [base - .5] : ty === 'cafe' ? [base - 1.2] : [base - 1.35, base - .9, base - .45];
          rows.forEach(function(yy){
            seg(P(X, yy, bb0), P(X, yy, b1), C.shelf, Math.max(.5, 3 / (bb0 - zc)));
            for (var g = 0; g < 3; g++, gi++){
              var gz = b0 + (g + .3) * (b1 - b0) / 3.4, gw = (b1 - b0) / 5;
              if (!o.goods[gi] || gz < zc + NEAR) continue;
              if (ty === 'stall'){ var fc2 = P(X - o.s * .05, yy - .1, gz + gw / 2), fr2 = .07 * F / (gz - zc); cx.fillStyle = C.goods[o.goods[gi] - 1]; for (var fk = 0; fk < 3; fk++){ cx.beginPath(); cx.arc(fc2[0] + (fk - 1) * fr2 * 1.1, fc2[1], fr2 * .7, 0, 7); cx.fill(); } }
              else quad(P(X, yy, gz), P(X, yy - .22, gz), P(X, yy - .22, gz + gw), P(X, yy, gz + gw), C.goods[o.goods[gi] - 1]);
            }
          });
          gi += 9 - rows.length * 3;
        }
        quad(P(X, base, a0), P(X, base - .4, a0), P(X, base - .4, a1), P(X, base, a1), ty === 'stall' ? C.crate : C.counter);
        if (ty === 'cafe' && a0 - zc < 7){       // a coffee menu chalkboard beside the door
          var mz = a0 + .1; quad(P(X, base - .2, mz), P(X, base - .95, mz), P(X, base - .95, mz + .28), P(X, base - .2, mz + .28), '#2A2E2A');
          for (var ml = 0; ml < 4; ml++) seg(P(X, base - .85 + ml * .16, mz + .04), P(X, base - .85 + ml * .16, mz + .22), 'rgba(240,235,220,.6)', Math.max(.4, 1 / (mz - zc))); }
      }
      // a fluorescent strip under the awning, lit at night
      if (C.fluo && o.strip) seg(P(X - o.s * .02, top + .02, a0), P(X - o.s * .02, top + .02, a1), C.fluo, Math.max(.8, 4 / (a0 - zc)));
    }
    quad(P(X, top, z0), P(X, top + .45, z0), P(X, top + .45, z1), P(X, top, z1), C.lit ? 'rgba(0,0,0,.12)' : 'rgba(20,25,30,.16)');
    quad(P(X, roof, z0), P(X, roof + .5, z0), P(X, roof + .5, z1), P(X, roof, z1), 'rgba(0,0,0,.16)');
    quad(P(X, top, z0), P(X, top - .18, z0), P(X, top - .18, z1), P(X, top, z1), C.lintel);
    quad(P(X, top - .13, z0), P(X - o.s * .52, top + .13, z0), P(X - o.s * .52, top + .13, z1), P(X, top - .13, z1), C.awn);
    if (o.awn === 'stripe'){ var sc = C.stripes[o.stripeA], si2 = 0;
      for (var sz2 = o.z; sz2 < o.z1; sz2 += .14, si2++){ var s0 = Math.max(sz2, zc + NEAR), s1 = Math.min(o.z1, sz2 + .14); if (s1 <= s0) continue;
        quad(P(X, top - .13, s0), P(X - o.s * .52, top + .13, s0), P(X - o.s * .52, top + .13, s1), P(X, top - .13, s1), sc[si2 % 2]); }
      // scalloped valance
      quad(P(X - o.s * .52, top + .13, z0), P(X - o.s * .52, top + .26, z0), P(X - o.s * .52, top + .26, z1), P(X - o.s * .52, top + .13, z1), sc[0]); }
    else if (o.awn === 'corr' && d0 < 9) for (var cz = Math.max(o.z, zc + NEAR); cz < o.z1; cz += .08) seg(P(X, top - .13, cz), P(X - o.s * .52, top + .13, cz), C.corr, Math.max(.4, 1 / (cz - zc)));
    seg(P(X - o.s * .52, top + .13, z0), P(X - o.s * .52, top + .13, z1), 'rgba(0,0,0,.35)', lw(2.4));
    // a lit vertical sign, black with yellow characters
    if (o.neon){ var nz = o.z + .15, gn = cx.globalAlpha; cx.globalAlpha = gn * nearA(nz);
      if (cx.globalAlpha > .01 && nz > zc + NEAR){ var Xn = X - o.s * .05, n0 = P(Xn, base - 3.6, nz), n1 = P(Xn, base - 1.95, nz), n2 = P(Xn - o.s * .36, base - 1.95, nz), n3 = P(Xn - o.s * .36, base - 3.6, nz);
        if (C.fluo){ var ng = cx.createRadialGradient((n0[0] + n2[0]) / 2, (n0[1] + n1[1]) / 2, 0, (n0[0] + n2[0]) / 2, (n0[1] + n1[1]) / 2, Math.abs(n1[1] - n0[1]) * .8); ng.addColorStop(0, 'rgba(255,220,80,.25)'); ng.addColorStop(1, 'rgba(255,220,80,0)'); cx.fillStyle = ng; cx.fillRect(Math.min(n0[0], n2[0]) - 200, n0[1] - 100, Math.abs(n2[0] - n0[0]) + 400, Math.abs(n1[1] - n0[1]) + 200); }
        quad(n0, n1, n2, n3, C.neonBg);
        var nfs = Math.min(Math.abs(n2[0] - n0[0]) * .72, (n1[1] - n0[1]) / o.neon.length * .78);
        if (nfs > 5){ cx.fillStyle = C.neonTx; cx.font = nfs.toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle';
          for (var nc = 0; nc < o.neon.length; nc++) cx.fillText(o.neon[nc], (n0[0] + n2[0]) / 2, n0[1] + (n1[1] - n0[1]) * (nc + .55) / o.neon.length); } }
      cx.globalAlpha = gn; }
    if (o.pot && o.z + .2 > zc + NEAR){ var pc = P(X - o.s * .18, base, o.z + .2), pr2 = .2 * F / (o.z + .2 - zc) / 2;
      cx.fillStyle = C.pot; cx.fillRect(pc[0] - pr2 * .6, pc[1] - pr2 * 1.1, pr2 * 1.2, pr2 * 1.1); cx.fillStyle = C.plant; cx.beginPath(); cx.ellipse(pc[0], pc[1] - pr2 * 1.6, pr2 * 1.1, pr2 * .9, 0, 0, 7); cx.fill(); }
    // vertical signboard
    if (o.sign && L > .9){
      var m2 = (o.z + o.z1) / 2, gs = cx.globalAlpha; cx.globalAlpha = gs * nearA(m2); if (cx.globalAlpha > .01 && m2 - .17 > zc + NEAR){
        var Xs = X - o.s * .04, q0 = P(Xs, base - 3.3, m2 - .17), q1 = P(Xs, base - 1.95, m2 - .17), q2 = P(Xs, base - 1.95, m2 + .17), q3 = P(Xs, base - 3.3, m2 + .17);
        quad(q0, q1, q2, q3, C.sign);
        var hh = q1[1] - q0[1], fs = Math.min(Math.abs(q2[0] - q0[0]) * .8, hh / o.sign.length * .8);
        if (fs > 5){ cx.fillStyle = C.signTx; cx.font = fs.toFixed(1) + 'px ' + TC; cx.textAlign = 'center'; cx.textBaseline = 'middle';
          for (var ci = 0; ci < o.sign.length; ci++) cx.fillText(o.sign[ci], (q0[0] + q2[0]) / 2, q0[1] + hh * (ci + .55) / o.sign.length); }
      }
      cx.globalAlpha = gs;
    }
  }

  function step(o){
    var a = Math.max(o.z, zc + NEAR), b = o.z1; if (b <= a) return;
    var y = G(o.z), d = a - zc, far = d > 10;
    quad(P(-HALF, y, a), P(HALF, y, a), P(HALF, y, b), P(-HALF, y, b), C.step);
    // stone curbs and a gutter along each wall
    quad(P(-HALF, y, a), P(-HALF + .16, y, a), P(-HALF + .16, y, b), P(-HALF, y, b), C.curb);
    quad(P(HALF - .16, y, a), P(HALF, y, a), P(HALF, y, b), P(HALF - .16, y, b), C.curb);
    quad(P(-HALF + .16, y, a), P(-HALF + .24, y, a), P(-HALF + .24, y, b), P(-HALF + .16, y, b), C.gutter);
    quad(P(HALF - .24, y, a), P(HALF - .16, y, a), P(HALF - .16, y, b), P(HALF - .24, y, b), C.gutter);
    quad(P(-.42, y, a), P(.42, y, a), P(.42, y, b), P(-.42, y, b), C.path);
    // shading: each tread darkens toward its back edge, the stone darkens into the corners by the walls,
    // the left side sits in the buildings' shade by day, shop light pools on the stone at night
    quad(P(-HALF, y, a + (b - a) * .45), P(HALF, y, a + (b - a) * .45), P(HALF, y, b), P(-HALF, y, b), C.lit ? 'rgba(0,0,0,.14)' : 'rgba(40,36,32,.09)');
    [[-HALF, -HALF + .32], [HALF - .32, HALF]].forEach(function(e){ quad(P(e[0], y, a), P(e[1], y, a), P(e[1], y, b), P(e[0], y, b), 'rgba(0,0,0,.10)'); });
    [[-HALF, -HALF + .14], [HALF - .14, HALF]].forEach(function(e){ quad(P(e[0], y, a), P(e[1], y, a), P(e[1], y, b), P(e[0], y, b), 'rgba(0,0,0,.12)'); });
    if (!C.lit) quad(P(-HALF, y, a), P(-.15, y, a), P(-.15, y, b), P(-HALF, y, b), 'rgba(40,50,60,.08)');
    else { quad(P(-HALF + .14, y, a), P(-HALF + .7, y, a), P(-HALF + .7, y, b), P(-HALF + .14, y, b), 'rgba(255,170,80,.10)');
      quad(P(HALF - .7, y, a), P(HALF - .14, y, a), P(HALF - .14, y, b), P(HALF - .7, y, b), 'rgba(255,170,80,.10)'); }
    if (!far){
      // worn patches where people tread
      o.stains.forEach(function(s){ var zz = o.z + .04 + s[1] * (STEP - .1); if (zz < zc + NEAR) return; var c = P(s[0], y, zz + .06), rx = s[2] * F / (zz - zc) / 2, ry = rx * .28;
        cx.fillStyle = C.stain; cx.beginPath(); cx.ellipse(c[0], c[1], rx, ry, 0, 0, 7); cx.fill(); });
      // slab joints, staggered from step to step
      o.joints.forEach(function(xj){ seg(P(xj, y, a), P(xj, y, b), C.joint, Math.max(.4, 1.3 / d)); });
      // a drain grate now and then
      if (o.grate && o.z + .05 > zc + NEAR){ var g0 = P(-.3, y, o.z + .06), g1 = P(.3, y, o.z + .06), g2 = P(.3, y, o.z + .26), g3 = P(-.3, y, o.z + .26);
        quad(g0, g1, g2, g3, C.grate); for (var gx = -.24; gx < .3; gx += .08) seg(P(gx, y, o.z + .08), P(gx, y, o.z + .24), C.step, Math.max(.4, 1.2 / d)); }
      // moss at the foot of the walls
      cx.fillStyle = C.moss;
      [[o.mossL, -HALF + .2], [o.mossR, HALF - .2]].forEach(function(m){ if (!m[0]) return; var c = P(m[1], y, a + .08), r = .08 * F / d; cx.beginPath(); cx.ellipse(c[0], c[1], r * 1.6, r * .45, 0, 0, 7); cx.fill(); });
      // ferns growing out of the curb
      if (o.fern && a + .1 > zc + NEAR){ var fc = P(o.fern * (HALF - .12), y, a + .1), fr = .16 * F / d; cx.strokeStyle = C.vine2; cx.lineWidth = Math.max(.6, fr * .12);
        for (var fl = -2; fl <= 2; fl++){ cx.beginPath(); cx.moveTo(fc[0], fc[1]); cx.quadraticCurveTo(fc[0] + fl * fr * .3, fc[1] - fr, fc[0] + fl * fr * .55 - o.fern * fr * .3, fc[1] - fr * .5); cx.stroke(); } }
    }
    if (o.z >= zc + NEAR){
      // the shadowed drop just beyond the nose, then the lit nose itself
      quad(P(-HALF, y, a), P(HALF, y, a), P(HALF, y, a + .035), P(-HALF, y, a + .035), C.riser);
      seg(P(-HALF, y, a), P(HALF, y, a), C.nose, Math.max(.6, 2.6 / d));
    }
    // hand rail down the left side
    if (o.z >= zc + NEAR && Math.round(o.z / STEP) % 3 === 0) seg(P(-1.22, y, o.z), P(-1.22, y - .8, o.z), C.rail, Math.max(.6, 3 / d));
    seg(P(-1.22, y - .8, a), P(-1.22, G(b) - .8, b), C.rail, Math.max(.8, 3 / d));
  }
  function wire(o){
    if (o.z < zc + NEAR) return;
    var a = P(-HALF, G(o.z) + o.h, o.z), b = P(HALF, G(o.z) + o.h, o.z1);
    cx.strokeStyle = C.str; cx.lineWidth = Math.max(.6, 2 / (o.z - zc)); cx.beginPath(); cx.moveTo(a[0], a[1]);
    cx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40 / (o.z - zc), b[0], b[1]); cx.stroke();
  }
  function person(o){
    var d = o.z - zc; if (d < 3) return;                              // step aside before they block the view
    var f = P(o.X, G(o.z), o.z), s = F / d, h = o.h * s, w = .42 * s;
    cx.globalAlpha = Math.min(1, (d - 3) / 1.5) * fog(d);
    cx.fillStyle = o.alt ? C.ppl2 : C.ppl;
    cx.beginPath(); cx.ellipse(f[0], f[1] - h + w * .42, w * .33, w * .38, 0, 0, 7); cx.fill();
    cx.beginPath(); cx.roundRect ? cx.roundRect(f[0] - w / 2, f[1] - h + w * .8, w, h * .45, w * .3) : cx.rect(f[0] - w / 2, f[1] - h + w * .8, w, h * .45); cx.fill();
    cx.fillRect(f[0] - w * .4, f[1] - h * .48, w * .3, h * .48); cx.fillRect(f[0] + w * .1, f[1] - h * .48, w * .3, h * .48);
  }
  function prop(o){
    var d = o.z - zc; if (d < NEAR + .15) return;
    var f = P(o.X, G(o.z), o.z), u = F / d;                 // u = pixels per world unit at this depth
    var x = f[0], y = f[1], s = o.s;
    function rr(px, py, w, h, r, col){ cx.fillStyle = col; cx.beginPath(); if (cx.roundRect) cx.roundRect(px, py, w, h, r); else cx.rect(px, py, w, h); cx.fill(); }
    function circ(px, py, r, col, line){ cx.beginPath(); cx.arc(px, py, Math.max(.5, r), 0, 7); if (line){ cx.strokeStyle = col; cx.lineWidth = line; cx.stroke(); } else { cx.fillStyle = col; cx.fill(); } }
    if (o.k === 'moped'){
      // a scooter parked side-on against the wall, nose toward the stairs
      var w = .95 * u, h = .62 * u, dir = -s, body = C.moped[o.c];
      circ(x - dir * w * .34, y - h * .16, h * .16, C.tyre); circ(x + dir * w * .36, y - h * .16, h * .16, C.tyre);
      circ(x - dir * w * .34, y - h * .16, h * .07, C.chrome); circ(x + dir * w * .36, y - h * .16, h * .07, C.chrome);
      cx.fillStyle = body; cx.beginPath();
      cx.moveTo(x - dir * w * .5, y - h * .32); cx.quadraticCurveTo(x - dir * w * .5, y - h * .62, x - dir * w * .2, y - h * .62);
      cx.lineTo(x + dir * w * .05, y - h * .58); cx.lineTo(x + dir * w * .12, y - h * .3); cx.lineTo(x + dir * w * .3, y - h * .3);
      cx.lineTo(x + dir * w * .36, y - h * .95); cx.lineTo(x + dir * w * .46, y - h * .95); cx.lineTo(x + dir * w * .46, y - h * .3); cx.lineTo(x + dir * w * .5, y - h * .26);
      cx.lineTo(x - dir * w * .5, y - h * .24); cx.closePath(); cx.fill();
      rr(Math.min(x - dir * w * .44, x - dir * w * .05), y - h * .72, w * .39, h * .1, h * .04, '#1E1A18');              // seat
      seg([x + dir * w * .36, y - h * 1.0], [x + dir * w * .54, y - h * 1.02], C.chrome, Math.max(.6, u * .025));         // handlebar
      circ(x + dir * w * .5, y - h * .82, h * .05, C.fluo ? '#FFF2C8' : '#F4F4EC');                                       // headlamp
    } else if (o.k === 'bike'){
      var bw2 = .9 * u, bh2 = .55 * u, r2 = bh2 * .3, l2 = Math.max(.6, u * .02), dir2 = -s;
      var wa = [x - dir2 * bw2 * .32, y - r2], wb = [x + dir2 * bw2 * .32, y - r2];
      circ(wa[0], wa[1], r2, C.bike, l2 * 1.4); circ(wb[0], wb[1], r2, C.bike, l2 * 1.4);
      var pd = [x - dir2 * bw2 * .02, y - r2], st2 = [x - dir2 * bw2 * .1, y - bh2 * .82], hd = [x + dir2 * bw2 * .22, y - bh2 * .86];
      cx.strokeStyle = C.umbrella; cx.lineWidth = l2 * 1.6; cx.beginPath(); cx.moveTo(wa[0], wa[1]); cx.lineTo(pd[0], pd[1]); cx.lineTo(st2[0], st2[1]); cx.lineTo(wa[0], wa[1]);
      cx.moveTo(pd[0], pd[1]); cx.lineTo(hd[0], hd[1]); cx.lineTo(wb[0], wb[1]); cx.moveTo(st2[0], st2[1]); cx.lineTo(hd[0], hd[1]); cx.stroke();
      seg([st2[0] - bw2 * .06, st2[1] - bh2 * .05], [st2[0] + bw2 * .06, st2[1] - bh2 * .05], C.bike, l2 * 2.5);
      seg([hd[0], hd[1]], [hd[0] + dir2 * bw2 * .02, hd[1] - bh2 * .12], C.bike, l2); seg([hd[0] - bw2 * .06, hd[1] - bh2 * .12], [hd[0] + bw2 * .08, hd[1] - bh2 * .12], C.bike, l2 * 1.4);
      // a basket of flowers on the front
      rr(hd[0] + (dir2 > 0 ? 0 : -bw2 * .16), hd[1] - bh2 * .02, bw2 * .16, bh2 * .14, 2, C.crate); circ(hd[0] + dir2 * bw2 * .08, hd[1] - bh2 * .04, bh2 * .06, C.umbrella);
    } else if (o.k === 'bench'){
      var nw = 1.0 * u, nh = .48 * u;
      rr(x - nw / 2, y - nh * .55, nw, nh * .12, 2, C.bench); rr(x - nw / 2, y - nh * .38, nw, nh * .1, 2, C.bench);
      for (var bk = 0; bk < 5; bk++) rr(x - nw / 2 + bk * nw / 5 + nw * .02, y - nh, nw / 5 - nw * .04, nh * .42, 2, C.bench);
      cx.fillStyle = C.benchL; cx.fillRect(x - nw * .44, y - nh * .3, nw * .06, nh * .3); cx.fillRect(x + nw * .38, y - nh * .3, nw * .06, nh * .3);
    } else if (o.k === 'umbrella'){
      // a red paper parasol leaning by a doorway
      var uh = 1.1 * u, ur = .42 * u; seg([x, y], [x + s * ur * .1, y - uh], C.benchL, Math.max(.6, u * .025));
      cx.fillStyle = C.umbrella; cx.beginPath(); cx.moveTo(x + s * ur * .1 - ur, y - uh + ur * .35); cx.quadraticCurveTo(x + s * ur * .1, y - uh - ur * .5, x + s * ur * .1 + ur, y - uh + ur * .35); cx.closePath(); cx.fill();
      cx.strokeStyle = 'rgba(0,0,0,.25)'; cx.lineWidth = Math.max(.4, u * .01); for (var ub = -2; ub <= 2; ub++){ cx.beginPath(); cx.moveTo(x + s * ur * .1, y - uh - ur * .1); cx.lineTo(x + s * ur * .1 + ub * ur * .45, y - uh + ur * .33); cx.stroke(); }
    } else if (o.k === 'plant'){
      var pr3 = .22 * u; rr(x - pr3 * .7, y - pr3 * 1.1, pr3 * 1.4, pr3 * 1.1, pr3 * .2, C.pot);
      cx.fillStyle = C.plant; for (var pl = 0; pl < 5; pl++){ cx.beginPath(); cx.ellipse(x + (pl - 2) * pr3 * .35, y - pr3 * (1.6 + (pl % 2) * .4), pr3 * .45, pr3 * .7, (pl - 2) * .35, 0, 7); cx.fill(); }
    } else if (o.k === 'crate'){
      var cw = .5 * u; rr(x - cw / 2, y - cw * .6, cw, cw * .6, 2, C.crate);
      seg([x - cw / 2, y - cw * .3], [x + cw / 2, y - cw * .3], 'rgba(0,0,0,.25)', Math.max(.4, u * .01));
      for (var fr4 = 0; fr4 < 4; fr4++) circ(x - cw * .36 + fr4 * cw * .24, y - cw * .66, cw * .12, C.fruit);
    } else if (o.k === 'menu'){
      var mw = .42 * u, mh = .7 * u; cx.fillStyle = C.menu; cx.beginPath(); cx.moveTo(x - mw / 2, y); cx.lineTo(x - mw * .4, y - mh); cx.lineTo(x + mw * .4, y - mh); cx.lineTo(x + mw / 2, y); cx.closePath(); cx.fill();
      for (var mk = 0; mk < 5; mk++) seg([x - mw * .3, y - mh * .82 + mk * mh * .15], [x + mw * .3, y - mh * .82 + mk * mh * .15], C.menuL, Math.max(.4, u * .012));
    } else if (o.k === 'ext'){
      var ew = .13 * u, eh = .5 * u; rr(x - ew / 2, y - eh, ew, eh, ew * .4, C.ext); rr(x - ew * .3, y - eh * 1.12, ew * .6, eh * .14, 2, '#222');
    }
  }
  function panel(o, mediaOnly){
    var d = o.z - zc; if (d < NEAR) return null;
    var a = Math.max(0, Math.min(1, (d - .35) / .45));               // fades as you walk under it
    if (a <= 0) return null;
    var yC = Gs(o.z - dv[o.i]) - EYE;                               // eye level at its landing
    var tl = P(-o.w / 2, yC - o.h / 2, o.z), br = P(o.w / 2, yC + o.h / 2, o.z);
    var x = tl[0], y = tl[1], w = br[0] - tl[0], h = br[1] - tl[1];
    cx.globalAlpha = a * fog(d) * panelIn;
    if (!mediaOnly){
    // wires up to the walls, a cap beam and two lanterns on it
    var wl = P(-HALF, yC - o.h / 2 - .9, o.z), wr = P(HALF, yC - o.h / 2 - .9, o.z);
    cx.strokeStyle = C.str; cx.lineWidth = Math.max(.6, 2 / d);
    cx.beginPath(); cx.moveTo(x + w * .08, y); cx.lineTo(wl[0], wl[1]); cx.moveTo(x + w * .92, y); cx.lineTo(wr[0], wr[1]); cx.stroke();
    var fr = Math.max(2, w * .012);
    // a soft cast shadow instead of a glow, and two pools of lantern light on the top edge at night
    cx.save(); cx.shadowColor = C.lit ? 'rgba(0,0,0,.55)' : 'rgba(28,20,17,.28)'; cx.shadowBlur = Math.max(6, w * .05); cx.shadowOffsetY = Math.max(4, h * .04);
    cx.fillStyle = C.frame; cx.fillRect(x - fr, y - fr, w + fr * 2, h + fr * 2); cx.restore();
    var ext = w * .07; cx.fillRect(x - ext, y - fr * 4, w + ext * 2, fr * 3);   // the beam runs past the frame so its lanterns hang clear of the design
    }
    var src = (o.vid && o.vid.readyState >= 2 && o.vid.videoWidth) ? o.vid : (o.img.complete && o.img.naturalWidth ? o.img : null);
    if (o.slides.length){
      var T = performance.now() / 2600, k = Math.floor(T) % o.slides.length, f = Math.min(1, (T % 1) / .18), prv = o.slides[(k + o.slides.length - 1) % o.slides.length], cur2 = o.slides[k], ga2 = cx.globalAlpha;
      var still = o.img.complete && o.img.naturalWidth ? o.img : null;
      if (prv.complete && prv.naturalWidth) cx.drawImage(prv, x, y, w, h); else if (src || still) cx.drawImage(src || still, x, y, w, h);
      if (cur2.complete && cur2.naturalWidth){ cx.globalAlpha = ga2 * f; cx.drawImage(cur2, x, y, w, h); cx.globalAlpha = ga2; }
      // little dots for which screen is showing
      for (var sd = 0; sd < o.slides.length; sd++){ cx.fillStyle = sd === k ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.4)'; cx.beginPath(); cx.arc(x + w / 2 + (sd - (o.slides.length - 1) / 2) * Math.max(8, w * .02), y + h - Math.max(8, h * .04), Math.max(2, w * .004), 0, 7); cx.fill(); }
    }
    else {
      // the still always goes down first, so a sign is never empty even if a video frame draws nothing
      if (o.img.complete && o.img.naturalWidth) cx.drawImage(o.img, x, y, w, h);
      else { cx.fillStyle = C.lit ? '#2A1E18' : '#E6DED2'; cx.fillRect(x, y, w, h); }
      if (src && src !== o.img){ try { cx.drawImage(src, x, y, w, h); } catch(e){} }
    }
    if (C.lit){ [x + w * .06, x + w * .94].forEach(function(lx){ var lg2 = cx.createRadialGradient(lx, y, 0, lx, y, w * .22); lg2.addColorStop(0, 'rgba(255,190,110,.28)'); lg2.addColorStop(1, 'rgba(255,190,110,0)'); cx.fillStyle = lg2; cx.fillRect(lx - w * .22, y, w * .44, w * .22); }); }
    cx.globalAlpha = 1;
    if (!mediaOnly) lantern({ X:-o.w / 2 - o.w * .045, Y:yC - o.h / 2 - .05 - G(o.z), base:o.z, z:o.z, r:.09, ph:o.i }, d);
    if (!mediaOnly) lantern({ X:o.w / 2 + o.w * .045, Y:yC - o.h / 2 - .05 - G(o.z), base:o.z, z:o.z, r:.09, ph:o.i + 2 }, d);
    return { x:x, y:y, w:w, h:h, i:o.i, d:d, a:a };
  }
  function fog(d){ return d > FAR - 5 ? Math.max(0, (FAR - d) / 5) : 1; }

  function draw(scene){
    var later = [];
    if (scene || !sceneOk){
      if (bg.width !== cv.width || bg.height !== cv.height){ bg.width = cv.width; bg.height = cv.height; }
      cx = bgCx; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      sky();
      for (var i = 0; i < objs.length; i++){
        var o = objs[i], d = (o.z1 || o.z) - zc;
        if (o.z - zc > FAR || d < NEAR) continue;
        cx.globalAlpha = fog(o.z - zc);
        if (o.t === 'step') step(o);
        else if (o.t === 'bld') building(o);
        else if (o.t === 'lan'){ if (o.z - zc > NEAR) lantern(o, o.z - zc); }
        else if (o.t === 'wire') wire(o);
        else if (o.t === 'prop') prop(o);
      }
      cx.globalAlpha = 1; cx = mainCx; sceneOk = true;
    }
    // a video or slideshow frame on a settled street: repaint just the picture inside the sign
    if (!scene && lastRect && lastRect.a >= 1 && panelIn >= 1){
      var o2 = panels[lastRect.i]; cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.save(); cx.beginPath(); cx.rect(lastRect.x, lastRect.y, lastRect.w, lastRect.h); cx.clip();
      var r2 = panel(o2, true); cx.restore(); cx.globalAlpha = 1; return r2 ? [r2] : [];
    }
    var redrawAll = scene || !lastBox;
    cx.save();
    if (!redrawAll){ cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.beginPath(); cx.rect(lastBox[0], lastBox[1], lastBox[2], lastBox[3]); cx.clip(); }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.drawImage(bg, 0, 0);
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var rects = [];
    // only one design at a time: the next one shows up once the current one has passed
    var near = null; panels.forEach(function(o){ var dd = o.z - zc; if (dd > .35 && dd < FAR && (!near || dd < near.z - zc)) near = o; });
    if (near && near.i !== lastNear){ lastNear = near.i; nearSince = performance.now(); }
    panelIn = near ? Math.min(1, (performance.now() - nearSince) / 450) : 1;
    if (near){ var r = panel(near); if (r) rects.push(r); }
    cx.restore(); cx.globalAlpha = 1;
    // the area a video or slideshow frame touches: the sign, its lanterns above and its shadow below
    var rr = rects[0]; lastRect = rr || null; lastBox = rr ? [rr.x - rr.w * .1, rr.y - rr.h * .5 - 20, rr.w * 1.2, rr.h * 1.75 + 40] : null;
    return rects;
  }

  // ---------- scroll, caption, progress ----------
  prog.innerHTML = items.map(function(it, i){ return '<a href="#' + it.k + '" data-i="' + i + '" aria-label="' + it.title + '"><span>' + it.title + '</span></a>'; }).join('');
  var dots = [].slice.call(prog.querySelectorAll('a'));
  function scrollFor(i){ var top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - stage.offsetHeight; return top + span * ((i + .55) / (N + .4)); }
  dots.forEach(function(a, i){ a.addEventListener('click', function(e){ e.preventDefault(); scrollTo({ top:scrollFor(i), behavior: reduce ? 'auto' : 'smooth' }); }); });
  function progress(){
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - stage.offsetHeight;
    return Math.max(0, Math.min(1, -r.top / Math.max(1, span))) * (N + .4);
  }
  var curI = -1, rects = [];
  function frame(){
    var p = progress();
    var target = walk(p);
    if (reduce || Math.abs(target - zc) < .0008) zc = target; else zc += (target - zc) * .18;
    yc = Gs(zc) - EYE + Math.sin(zc / STEP * Math.PI) * .012;        // a small bob with each step
    var vel = p - lastP; lastP = p;
    swayV += (vel * 6 - sway) * .08; swayV *= .88; sway += swayV; sway = Math.max(-.35, Math.min(.35, sway)); if (Math.abs(sway) < .006 && Math.abs(swayV) < .002 && Math.abs(vel) < 1e-6){ sway = 0; swayV = 0; }
    // which design is at its landing
    var near = -1, best = 1e9;
    panels.forEach(function(o){ var dd = Math.abs(o.z - zc - dv[o.i]); if (o.z - zc > .5 && dd < best){ best = dd; near = o.i; } });
    var showCap = near >= 0 && best < 1.1;
    if (near !== curI && showCap){ curI = near; var it = items[near];
      capN.textContent = String(near + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0'); capT.textContent = it.title; capK.innerHTML = it.kind; }
    cap.classList.toggle('on', showCap);
    var fade = Math.max(0, 1 - p / .3);
    copy.style.opacity = fade.toFixed(3); copy.style.transform = 'translateY(' + (-(1 - fade) * 32).toFixed(1) + 'px)';
    hint.style.opacity = Math.max(0, 1 - p / .15).toFixed(3);
    dots.forEach(function(a, i){ a.classList.toggle('cur', showCap && i === curI); a.classList.toggle('past', i < (showCap ? curI : Math.floor(p - .1))); });
    // play only the video you can see
    panels.forEach(function(o){ if (!o.vid) return; var dd = o.z - zc, on = dd > .4 && dd < dv[o.i] + 1.6 && !reduce && !dlg.open;   // only near its landing
      if (on && o.vid.paused){ var pp = o.vid.play(); if (pp && pp.catch) pp.catch(function(){}); } else if (!on && !o.vid.paused) o.vid.pause(); });
    // draw only when something on screen changed; otherwise let the loop sleep
    var now = performance.now();
    var moving = Math.abs(target - zc) > .0008 || sway !== 0 || panelIn < 1;
    var vidOn = panels.some(function(o){ return o.vid && !o.vid.paused && o.z - zc < 9; });
    var slideOn = panels.some(function(o){ return o.slides.length && o.z - zc > .35 && o.z - zc < 9; });
    var slideFade = slideOn && ((now / 2600) % 1) < .2;
    var due = dirty || moving || (slideFade && now - lastDraw > 33) || (vidOn && now - lastDraw > 66);   // videos redraw at ~15fps
    var sceneMoved = dirty || Math.abs(zc - drawnZ) > .00005 || Math.abs(sway - drawnSway) > .0005;
    if (visible && due){ rects = draw(sceneMoved); lastDraw = now; dirty = false; if (sceneMoved){ drawnZ = zc; drawnSway = sway; } }
    if (visible && (moving || vidOn || slideFade || dirty)) requestAnimationFrame(frame);
    else {
      running = false;
      // a slideshow on screen wakes the loop for its next crossfade
      if (visible && slideOn){ clearTimeout(slideT); slideT = setTimeout(wake, 2600 - (now % 2600) + 5); }
    }
  }
  var running = false, lastDraw = 0, slideT = 0, drawnZ = -1, drawnSway = 0;
  function wake(){ if (!running){ running = true; requestAnimationFrame(frame); } }
  var visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible){ dirty = true; wake(); } }).observe(stage);
  addEventListener('scroll', wake, { passive:true });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden){ dirty = true; wake(); } });
  new MutationObserver(theme).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  addEventListener('resize', function(){ size(); wake(); });
  theme(); size(); zc = walk(progress()); wake();

  // click a design to open it
  function at(e){ var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    for (var i = rects.length - 1; i >= 0; i--){ var r = rects[i]; if (r.a > .6 && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.i; } return -1; }
  cv.addEventListener('click', function(e){ var i = at(e); if (i >= 0) open(i); });
  cv.addEventListener('mousemove', function(e){ cv.classList.toggle('over', at(e) >= 0); });
  capBtn.addEventListener('click', function(){ if (curI >= 0) open(curI); });

  // ---------- the panel ----------
  var dlg = document.querySelector('.lp'), body = dlg.querySelector('.lp-body');
  var seal = dlg.querySelector('.lp-seal'), kind = dlg.querySelector('.lp-k'), title = dlg.querySelector('#lp-t');
  var prev = dlg.querySelector('.lp-prev'), next = dlg.querySelector('.lp-next'), cur = -1;
  function fill(i, swap){
    var it = items[i]; cur = i;
    seal.textContent = it.ch; kind.innerHTML = it.kind; title.textContent = it.title;
    body.innerHTML = ''; body.appendChild(it.tpl.content.cloneNode(true)); body.scrollTop = 0;
    var p = items[(i + N - 1) % N], n = items[(i + 1) % N];
    prev.querySelector('span').textContent = p.title; next.querySelector('span').textContent = n.title;
    prev.setAttribute('aria-label', 'Previous: ' + p.title); next.setAttribute('aria-label', 'Next: ' + n.title);
    [].forEach.call(body.querySelectorAll('video'), function(v){ v.muted = true; if (reduce){ v.removeAttribute('autoplay'); v.pause(); } });
    if (swap && !reduce){ body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap'); }
  }
  function open(i){ fill(i); if (!dlg.open){ dlg.classList.remove('closing'); dlg.showModal(); } }
  function close(){ if (!dlg.open) return; var done = function(){ dlg.classList.remove('closing'); dlg.close(); }; if (reduce){ done(); return; } dlg.classList.add('closing'); setTimeout(done, 210); }
  dlg.addEventListener('close', function(){ dirty = true; wake(); [].forEach.call(body.querySelectorAll('video'), function(v){ v.pause(); }); capBtn.focus({ preventScroll:true }); });
  dlg.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) close(); });
  dlg.querySelector('.lp-x').addEventListener('click', close);
  prev.addEventListener('click', function(){ fill((cur + N - 1) % N, true); });
  next.addEventListener('click', function(){ fill((cur + 1) % N, true); });
  dlg.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') next.click(); else if (e.key === 'ArrowLeft') prev.click(); });

  // deep link: play.html#orbit walks you to that design
  var hk = location.hash.slice(1); if (hk){ var hi = items.findIndex(function(x){ return x.k === hk; }); if (hi >= 0) setTimeout(function(){ scrollTo({ top:scrollFor(hi) }); }, 50); }
})();
